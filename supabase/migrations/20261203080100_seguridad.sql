-- =====================================================================
-- Seguridad: helper rol_actual(), triggers de validación, privilegios y RLS.
-- El schema "private" NO está expuesto en la API.
-- =====================================================================

-- ---------------------------------------------------------------------
-- rol_actual(): rol del usuario autenticado, o NULL si no existe o está inactivo.
-- ---------------------------------------------------------------------
create or replace function private.rol_actual()
returns public.rol_usuario
language sql
stable
security definer
set search_path = ''
as $$
  select p.rol
  from public.profiles p
  where p.id = auth.uid()
    and p.activo
$$;

revoke all on function private.rol_actual() from public;
grant usage on schema private to authenticated;
grant execute on function private.rol_actual() to authenticated;

-- ---------------------------------------------------------------------
-- compra_items: completa proveedor/unidad desde el producto.
-- ---------------------------------------------------------------------
create or replace function private.completar_item()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_proveedor uuid;
  v_unidad    text;
begin
  if new.producto_id is not null
     and (tg_op = 'INSERT' or new.producto_id is distinct from old.producto_id) then
    select p.proveedor_id, p.unidad
      into v_proveedor, v_unidad
      from public.productos p
     where p.id = new.producto_id;

    if tg_op = 'INSERT' then
      new.proveedor_id := coalesce(new.proveedor_id, v_proveedor);
      new.unidad       := coalesce(nullif(btrim(new.unidad), ''), v_unidad);
    else
      -- Cambió el producto: si no se cambió explícitamente, toma los del producto nuevo.
      if new.proveedor_id is not distinct from old.proveedor_id then
        new.proveedor_id := v_proveedor;
      end if;
      if new.unidad is not distinct from old.unidad then
        new.unidad := v_unidad;
      end if;
    end if;
  end if;

  if new.texto_libre is not null then
    new.texto_libre := nullif(btrim(new.texto_libre), '');
  end if;

  return new;
end;
$$;

create trigger compra_items_completar
  before insert or update on public.compra_items
  for each row execute function private.completar_item();

-- ---------------------------------------------------------------------
-- compra_items: reglas finas por rol que RLS no puede expresar por columna.
--  * Solo comprador/admin cambian "comprado".
--  * Un comprador solo puede cambiar "comprado" en items de otros.
-- ---------------------------------------------------------------------
create or replace function private.validar_cambio_item()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_rol public.rol_usuario := private.rol_actual();
begin
  -- service_role / SQL directo: sin restricciones.
  if auth.uid() is null then
    return new;
  end if;

  if new.comprado is distinct from old.comprado
     and v_rol is distinct from 'admin'
     and v_rol is distinct from 'comprador' then
    raise exception 'Solo el comprador o un administrador pueden marcar artículos como comprados'
      using errcode = '42501';
  end if;

  if v_rol = 'comprador'
     and old.registrado_por <> auth.uid()
     and (new.producto_id, new.texto_libre, new.proveedor_id, new.cantidad, new.unidad, new.nota)
         is distinct from
         (old.producto_id, old.texto_libre, old.proveedor_id, old.cantidad, old.unidad, old.nota) then
    raise exception 'Solo puedes editar los artículos que tú registraste'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger compra_items_validar_cambio
  before update on public.compra_items
  for each row execute function private.validar_cambio_item();

-- ---------------------------------------------------------------------
-- Privilegios de tabla (defensa en profundidad; RLS es la barrera principal).
-- ---------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;

-- profiles: solo lectura para clientes (altas/cambios via Edge Function).
revoke insert, update, delete on public.profiles from authenticated;

-- credenciales_pin: nadie desde el cliente.
revoke all on public.credenciales_pin from authenticated;

-- compras: solo lectura; se crean/cierran por RPC.
revoke insert, update, delete on public.compras from authenticated;

-- compra_items: solo ciertas columnas son escribibles.
revoke insert, update on public.compra_items from authenticated;
grant insert (compra_id, producto_id, texto_libre, proveedor_id, cantidad, unidad, nota)
  on public.compra_items to authenticated;
grant update (producto_id, texto_libre, proveedor_id, cantidad, unidad, nota, comprado)
  on public.compra_items to authenticated;

-- ---------------------------------------------------------------------
-- RLS en TODAS las tablas
-- ---------------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.credenciales_pin enable row level security;
alter table public.proveedores      enable row level security;
alter table public.productos        enable row level security;
alter table public.compras          enable row level security;
alter table public.compra_items     enable row level security;

-- credenciales_pin: sin políticas a propósito (solo service_role).

-- profiles ------------------------------------------------------------
create policy "profiles: leer el propio o cualquiera si estoy activo"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.rol_actual()) is not null);

-- proveedores ---------------------------------------------------------
create policy "proveedores: leer si estoy activo"
  on public.proveedores for select to authenticated
  using ((select private.rol_actual()) is not null);

create policy "proveedores: admin inserta"
  on public.proveedores for insert to authenticated
  with check ((select private.rol_actual()) = 'admin');

create policy "proveedores: admin edita"
  on public.proveedores for update to authenticated
  using ((select private.rol_actual()) = 'admin')
  with check ((select private.rol_actual()) = 'admin');

create policy "proveedores: admin borra"
  on public.proveedores for delete to authenticated
  using ((select private.rol_actual()) = 'admin');

-- productos -----------------------------------------------------------
create policy "productos: leer si estoy activo"
  on public.productos for select to authenticated
  using ((select private.rol_actual()) is not null);

create policy "productos: admin inserta"
  on public.productos for insert to authenticated
  with check ((select private.rol_actual()) = 'admin');

create policy "productos: admin edita"
  on public.productos for update to authenticated
  using ((select private.rol_actual()) = 'admin')
  with check ((select private.rol_actual()) = 'admin');

create policy "productos: admin borra"
  on public.productos for delete to authenticated
  using ((select private.rol_actual()) = 'admin');

-- compras -------------------------------------------------------------
-- Todos los activos ven la abierta; comprador/admin también las cerradas
-- (para volver a exportar la última compra).
create policy "compras: leer"
  on public.compras for select to authenticated
  using (
    estado = 'abierta' and (select private.rol_actual()) is not null
    or (select private.rol_actual()) in ('admin', 'comprador')
  );

-- compra_items --------------------------------------------------------
create policy "compra_items: leer"
  on public.compra_items for select to authenticated
  using (
    (select private.rol_actual()) is not null
    and exists (select 1 from public.compras c where c.id = compra_id)
  );

create policy "compra_items: agregar a la compra abierta"
  on public.compra_items for insert to authenticated
  with check (
    (select private.rol_actual()) is not null
    and registrado_por = (select auth.uid())
    and exists (
      select 1 from public.compras c
      where c.id = compra_id and c.estado = 'abierta'
    )
  );

create policy "compra_items: editar mientras la compra esté abierta"
  on public.compra_items for update to authenticated
  using (
    exists (select 1 from public.compras c where c.id = compra_id and c.estado = 'abierta')
    and (
      registrado_por = (select auth.uid()) and (select private.rol_actual()) is not null
      or (select private.rol_actual()) in ('admin', 'comprador')
    )
  )
  with check (
    exists (select 1 from public.compras c where c.id = compra_id and c.estado = 'abierta')
    and (
      registrado_por = (select auth.uid()) and (select private.rol_actual()) is not null
      or (select private.rol_actual()) in ('admin', 'comprador')
    )
  );

create policy "compra_items: borrar los propios (o admin) mientras esté abierta"
  on public.compra_items for delete to authenticated
  using (
    exists (select 1 from public.compras c where c.id = compra_id and c.estado = 'abierta')
    and (
      registrado_por = (select auth.uid()) and (select private.rol_actual()) is not null
      or (select private.rol_actual()) = 'admin'
    )
  );
