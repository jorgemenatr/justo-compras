-- =====================================================================
-- Modelo del handoff de diseño: pedidos por empleado.
--
-- Antes: una sola "compra abierta" con items sueltos (compras/compra_items).
-- Ahora: cada empleado envía un PEDIDO; el comprador lo revisa, lo edita
-- (cantidad, proveedor, quitar) y lo aprueba; la lista de compra se calcula
-- con los items no quitados de los pedidos aprobados, sumando por
-- proveedor + producto. Los checks de la lista NO se guardan en la base.
--
-- Mapeo de nombres (handoff -> esquema):
--   suppliers  -> proveedores            users  -> profiles (+ credenciales_pin)
--   products   -> productos (+ paso)     orders -> pedidos
--   order_items-> pedido_items           default_supplier_id -> productos.proveedor_id
--
-- compras/compra_items estaban vacías cuando se aplicó esta migración.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Quitar el modelo anterior
-- ---------------------------------------------------------------------
drop function if exists public.cerrar_compra(uuid);
drop function if exists private.cerrar_compra(uuid);
drop function if exists public.obtener_o_crear_compra_abierta();
drop function if exists private.obtener_o_crear_compra_abierta();
-- El login ahora es nombre tecleado + PIN: ya no se publica la lista de nombres.
drop function if exists public.empleados_para_login();
drop function if exists private.empleados_para_login();

drop table if exists public.compra_items;
drop table if exists public.compras;
drop function if exists private.completar_item();
drop function if exists private.validar_cambio_item();
drop type if exists public.estado_compra;

-- anon ya no necesita nada del schema private.
revoke usage on schema private from anon;

-- ---------------------------------------------------------------------
-- 2. profiles: departamento + nombre único (el login es por nombre)
-- ---------------------------------------------------------------------
create type public.departamento as enum ('Cocina', 'Barra', 'Panadería', 'Meseros');

alter table public.profiles add column departamento public.departamento;

-- Minúsculas, sin acentos y con espacios colapsados: "  José  Pech" = "jose pech".
create or replace function private.normalizar_nombre(p_texto text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select regexp_replace(
    translate(lower(btrim(coalesce(p_texto, ''))),
              'áàäâéèëêíìïîóòöôúùüûñ',
              'aaaaeeeeiiiioooouuuun'),
    '\s+', ' ', 'g')
$$;

revoke all on function private.normalizar_nombre(text) from public;
-- Función pura; la usa el índice único al insertar perfiles desde las Edge Functions.
grant execute on function private.normalizar_nombre(text) to service_role;

create unique index profiles_nombre_unico on public.profiles (private.normalizar_nombre(nombre));

-- ---------------------------------------------------------------------
-- 3. productos: paso del − / + (0.5 kg, 1 pieza…)
-- ---------------------------------------------------------------------
alter table public.productos
  add column paso numeric(6, 2) not null default 1 check (paso > 0);

-- ---------------------------------------------------------------------
-- 4. pedidos y pedido_items
-- ---------------------------------------------------------------------
create type public.estado_pedido as enum ('enviado', 'aprobado', 'comprado');

create table public.pedidos (
  id             uuid primary key default gen_random_uuid(),
  creado_por     uuid not null default auth.uid() references public.profiles (id) on delete restrict,
  -- Copia del departamento al enviar (el perfil puede cambiar después).
  departamento   public.departamento,
  estado         public.estado_pedido not null default 'enviado',
  -- true si el comprador cambió algo (badge "Editado" / "Aprobar con cambios").
  editado        boolean not null default false,
  creado_en      timestamptz not null default now(),
  aprobado_en    timestamptz,
  aprobado_por   uuid references public.profiles (id) on delete set null,
  comprado_en    timestamptz,
  actualizado_en timestamptz not null default now(),
  constraint pedidos_estado_coherente check (
    (estado = 'enviado'  and aprobado_en is null     and comprado_en is null)
    or (estado = 'aprobado' and aprobado_en is not null and comprado_en is null)
    or (estado = 'comprado' and aprobado_en is not null and comprado_en is not null)
  )
);

create index pedidos_creado_por_idx   on public.pedidos (creado_por);
create index pedidos_aprobado_por_idx on public.pedidos (aprobado_por);
create index pedidos_activos_idx      on public.pedidos (creado_en) where estado <> 'comprado';

create trigger pedidos_actualizado_en
  before update on public.pedidos
  for each row execute function private.set_actualizado_en();

create table public.pedido_items (
  id           uuid primary key default gen_random_uuid(),
  pedido_id    uuid not null references public.pedidos (id) on delete cascade,
  -- Orden en que el empleado lo agregó.
  posicion     smallint not null check (posicion >= 0),
  producto_id  uuid not null references public.productos (id) on delete restrict,
  -- Se copia de productos.proveedor_id al enviar; el comprador lo puede cambiar.
  proveedor_id uuid references public.proveedores (id) on delete set null,
  cantidad     numeric(10, 2) not null check (cantidad > 0),
  nota         text check (nota is null or length(nota) <= 200),
  quitado      boolean not null default false,
  creado_en    timestamptz not null default now(),
  constraint pedido_items_posicion_unica unique (pedido_id, posicion),
  constraint pedido_items_producto_unico unique (pedido_id, producto_id)
);

create index pedido_items_producto_id_idx  on public.pedido_items (producto_id);
create index pedido_items_proveedor_id_idx on public.pedido_items (proveedor_id);

-- Cualquier cambio del comprador a un item marca el pedido como editado.
create or replace function private.marcar_pedido_editado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.cantidad, new.proveedor_id, new.quitado)
     is distinct from (old.cantidad, old.proveedor_id, old.quitado) then
    update public.pedidos set editado = true where id = new.pedido_id and not editado;
  end if;
  return new;
end;
$$;

revoke all on function private.marcar_pedido_editado() from public;

create trigger pedido_items_marcar_editado
  after update on public.pedido_items
  for each row execute function private.marcar_pedido_editado();

-- ---------------------------------------------------------------------
-- 5. Privilegios y RLS
-- ---------------------------------------------------------------------
revoke all on public.pedidos, public.pedido_items from anon;
revoke truncate, references, trigger on public.pedidos, public.pedido_items from authenticated;

-- pedidos: solo lectura; se crean y cambian de estado por RPC.
revoke insert, update, delete on public.pedidos from authenticated;

-- pedido_items: el comprador solo puede tocar cantidad, proveedor y quitado.
revoke insert, update, delete on public.pedido_items from authenticated;
grant update (cantidad, proveedor_id, quitado) on public.pedido_items to authenticated;

alter table public.pedidos      enable row level security;
alter table public.pedido_items enable row level security;

create policy "pedidos: el propio, o todos si soy comprador/admin"
  on public.pedidos for select to authenticated
  using (
    creado_por = (select auth.uid()) and (select private.rol_actual()) is not null
    or (select private.rol_actual()) in ('admin', 'comprador')
  );

-- La subconsulta pasa por la RLS de pedidos: ves los items de los pedidos que ves.
create policy "pedido_items: los de pedidos visibles"
  on public.pedido_items for select to authenticated
  using (exists (select 1 from public.pedidos p where p.id = pedido_id));

create policy "pedido_items: comprador/admin editan pedidos sin aprobar"
  on public.pedido_items for update to authenticated
  using (
    (select private.rol_actual()) in ('admin', 'comprador')
    and exists (select 1 from public.pedidos p where p.id = pedido_id and p.estado = 'enviado')
  )
  with check (
    (select private.rol_actual()) in ('admin', 'comprador')
    and exists (select 1 from public.pedidos p where p.id = pedido_id and p.estado = 'enviado')
  );

-- ---------------------------------------------------------------------
-- 6. RPCs (lógica SECURITY DEFINER en private; envoltorios INVOKER en public)
-- ---------------------------------------------------------------------

-- enviar_pedido(items): crea el pedido con sus items en una sola transacción.
--   p_items = [{ "producto_id": uuid, "cantidad": number, "nota": text|null }, ...]
-- Devuelve el id del pedido.
create or replace function private.enviar_pedido(p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid    uuid := auth.uid();
  v_depto  public.departamento;
  v_pedido uuid;
  v_n      integer;
begin
  if private.rol_actual() is null then
    raise exception 'Usuario no autorizado' using errcode = '42501';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Pedido inválido' using errcode = '22023';
  end if;

  v_n := jsonb_array_length(p_items);
  if v_n = 0 then
    raise exception 'El pedido está vacío' using errcode = '22023';
  end if;
  if v_n > 200 then
    raise exception 'El pedido tiene demasiados productos' using errcode = '22023';
  end if;

  select p.departamento into v_depto from public.profiles p where p.id = v_uid;

  insert into public.pedidos (creado_por, departamento)
  values (v_uid, v_depto)
  returning id into v_pedido;

  insert into public.pedido_items (pedido_id, posicion, producto_id, proveedor_id, cantidad, nota)
  select v_pedido,
         (e.ord - 1)::smallint,
         pr.id,
         pr.proveedor_id,
         (e.item ->> 'cantidad')::numeric,
         nullif(btrim(e.item ->> 'nota'), '')
    from jsonb_array_elements(p_items) with ordinality as e(item, ord)
    join public.productos pr
      on pr.id = (e.item ->> 'producto_id')::uuid
     and pr.activo;

  get diagnostics v_n = row_count;
  if v_n <> jsonb_array_length(p_items) then
    raise exception 'Algún producto ya no está disponible' using errcode = '22023';
  end if;

  return v_pedido;
end;
$$;

create or replace function private.aprobar_pedido(p_pedido_id uuid)
returns public.pedidos
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos;
begin
  if private.rol_actual() is null or private.rol_actual() not in ('admin', 'comprador') then
    raise exception 'Solo el comprador o un administrador pueden aprobar pedidos' using errcode = '42501';
  end if;

  update public.pedidos
     set estado = 'aprobado', aprobado_en = now(), aprobado_por = auth.uid()
   where id = p_pedido_id and estado = 'enviado'
  returning * into v_pedido;

  if not found then
    raise exception 'El pedido no existe o ya estaba aprobado' using errcode = 'P0001';
  end if;
  return v_pedido;
end;
$$;

create or replace function private.reabrir_pedido(p_pedido_id uuid)
returns public.pedidos
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido public.pedidos;
begin
  if private.rol_actual() is null or private.rol_actual() not in ('admin', 'comprador') then
    raise exception 'Solo el comprador o un administrador pueden reabrir pedidos' using errcode = '42501';
  end if;

  update public.pedidos
     set estado = 'enviado', aprobado_en = null, aprobado_por = null
   where id = p_pedido_id and estado = 'aprobado'
  returning * into v_pedido;

  if not found then
    raise exception 'El pedido no existe o no estaba aprobado' using errcode = 'P0001';
  end if;
  return v_pedido;
end;
$$;

-- Al terminar la compra: los pedidos aprobados pasan a "comprado" y salen
-- de "Pedidos del día". Devuelve cuántos se marcaron.
create or replace function private.marcar_pedidos_comprados(p_pedido_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
begin
  if private.rol_actual() is null or private.rol_actual() not in ('admin', 'comprador') then
    raise exception 'Solo el comprador o un administrador pueden cerrar la compra' using errcode = '42501';
  end if;

  update public.pedidos
     set estado = 'comprado', comprado_en = now()
   where id = any (p_pedido_ids) and estado = 'aprobado';
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

revoke all on function private.enviar_pedido(jsonb)                from public;
revoke all on function private.aprobar_pedido(uuid)                from public;
revoke all on function private.reabrir_pedido(uuid)                from public;
revoke all on function private.marcar_pedidos_comprados(uuid[])    from public;
grant execute on function private.enviar_pedido(jsonb)             to authenticated;
grant execute on function private.aprobar_pedido(uuid)             to authenticated;
grant execute on function private.reabrir_pedido(uuid)             to authenticated;
grant execute on function private.marcar_pedidos_comprados(uuid[]) to authenticated;

create or replace function public.enviar_pedido(p_items jsonb)
returns uuid language sql volatile security invoker set search_path = ''
as $$ select private.enviar_pedido(p_items) $$;

create or replace function public.aprobar_pedido(p_pedido_id uuid)
returns public.pedidos language sql volatile security invoker set search_path = ''
as $$ select * from private.aprobar_pedido(p_pedido_id) $$;

create or replace function public.reabrir_pedido(p_pedido_id uuid)
returns public.pedidos language sql volatile security invoker set search_path = ''
as $$ select * from private.reabrir_pedido(p_pedido_id) $$;

create or replace function public.marcar_pedidos_comprados(p_pedido_ids uuid[])
returns integer language sql volatile security invoker set search_path = ''
as $$ select private.marcar_pedidos_comprados(p_pedido_ids) $$;

revoke all on function public.enviar_pedido(jsonb)                from public, anon;
revoke all on function public.aprobar_pedido(uuid)                from public, anon;
revoke all on function public.reabrir_pedido(uuid)                from public, anon;
revoke all on function public.marcar_pedidos_comprados(uuid[])    from public, anon;
grant execute on function public.enviar_pedido(jsonb)             to authenticated;
grant execute on function public.aprobar_pedido(uuid)             to authenticated;
grant execute on function public.reabrir_pedido(uuid)             to authenticated;
grant execute on function public.marcar_pedidos_comprados(uuid[]) to authenticated;

-- ---------------------------------------------------------------------
-- 7. PIN: exactamente 6 dígitos y login por nombre
-- ---------------------------------------------------------------------
create or replace function public.establecer_pin(p_user_id uuid, p_pin text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_pin is null or p_pin !~ '^[0-9]{6}$' then
    raise exception 'El PIN debe tener 6 dígitos' using errcode = '22023';
  end if;

  insert into public.credenciales_pin (user_id, pin_hash, intentos_fallidos, bloqueado_hasta)
  values (p_user_id, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)), 0, null)
  on conflict (user_id) do update
    set pin_hash = excluded.pin_hash,
        intentos_fallidos = 0,
        bloqueado_hasta = null;
end;
$$;

-- Resuelve el nombre tecleado a un usuario activo: primero nombre completo,
-- luego primer nombre si solo hay una persona con él ("Ana" -> "Ana López").
-- Después delega en verificar_pin (bloqueo de 5 intentos / 15 min).
-- Devuelve lo mismo que verificar_pin y, si ok, también "user_id".
create or replace function public.verificar_pin_nombre(p_nombre text, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nombre text := private.normalizar_nombre(p_nombre);
  v_ids    uuid[];
  v_res    jsonb;
begin
  if v_nombre = '' then
    return jsonb_build_object('ok', false, 'motivo', 'credenciales');
  end if;

  select array_agg(p.id) into v_ids
    from public.profiles p
   where p.activo and private.normalizar_nombre(p.nombre) = v_nombre;

  if v_ids is null then
    select array_agg(p.id) into v_ids
      from public.profiles p
     where p.activo and split_part(private.normalizar_nombre(p.nombre), ' ', 1) = v_nombre;
  end if;

  if v_ids is null or array_length(v_ids, 1) <> 1 then
    -- Mismo costo aproximado que un PIN real, para no delatar nombres por tiempo.
    perform extensions.crypt(coalesce(p_pin, ''), extensions.gen_salt('bf', 10));
    return jsonb_build_object('ok', false, 'motivo', 'credenciales');
  end if;

  v_res := public.verificar_pin(v_ids[1], p_pin);
  if (v_res ->> 'ok')::boolean then
    v_res := v_res || jsonb_build_object('user_id', v_ids[1]);
  end if;
  return v_res;
end;
$$;

revoke all on function public.verificar_pin_nombre(text, text) from public, anon, authenticated;
grant execute on function public.verificar_pin_nombre(text, text) to service_role;
