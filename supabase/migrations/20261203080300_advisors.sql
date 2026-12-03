-- =====================================================================
-- Correcciones de los security advisors:
--  * La lógica SECURITY DEFINER vive en el schema "private" (no expuesto);
--    en "public" quedan envoltorios SECURITY INVOKER.
--  * credenciales_pin: política restrictiva explícita "nadie desde el cliente".
-- =====================================================================

grant usage on schema private to anon;
alter default privileges in schema private revoke execute on functions from public, anon, authenticated;

-- empleados_para_login ---------------------------------------------------
create or replace function private.empleados_para_login()
returns table (id uuid, nombre text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nombre
  from public.profiles p
  where p.activo
  order by p.nombre
$$;
revoke all on function private.empleados_para_login() from public;
grant execute on function private.empleados_para_login() to anon, authenticated;

create or replace function public.empleados_para_login()
returns table (id uuid, nombre text)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.empleados_para_login()
$$;

-- obtener_o_crear_compra_abierta -----------------------------------------
create or replace function private.obtener_o_crear_compra_abierta()
returns public.compras
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_compra public.compras;
begin
  if private.rol_actual() is null then
    raise exception 'Usuario no autorizado' using errcode = '42501';
  end if;

  insert into public.compras (estado)
  values ('abierta')
  on conflict (estado) where estado = 'abierta' do nothing;

  select * into v_compra
  from public.compras
  where estado = 'abierta';

  return v_compra;
end;
$$;
revoke all on function private.obtener_o_crear_compra_abierta() from public;
grant execute on function private.obtener_o_crear_compra_abierta() to authenticated;

create or replace function public.obtener_o_crear_compra_abierta()
returns public.compras
language sql
volatile
security invoker
set search_path = ''
as $$
  select * from private.obtener_o_crear_compra_abierta()
$$;

-- cerrar_compra ------------------------------------------------------------
create or replace function private.cerrar_compra(p_compra_id uuid)
returns public.compras
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rol    public.rol_usuario := private.rol_actual();
  v_compra public.compras;
begin
  if v_rol is null or v_rol not in ('admin', 'comprador') then
    raise exception 'Solo el comprador o un administrador pueden cerrar la compra'
      using errcode = '42501';
  end if;

  -- Bloquea la fila para evitar dos cierres simultáneos.
  select * into v_compra
  from public.compras
  where id = p_compra_id
  for update;

  if not found then
    raise exception 'La compra no existe' using errcode = 'P0002';
  end if;

  if v_compra.estado <> 'abierta' then
    raise exception 'La compra ya estaba cerrada' using errcode = 'P0001';
  end if;

  if not exists (select 1 from public.compra_items i where i.compra_id = p_compra_id) then
    raise exception 'La compra no tiene artículos' using errcode = 'P0001';
  end if;

  update public.compras
     set estado = 'cerrada',
         cerrada_en = now(),
         cerrada_por = auth.uid()
   where id = p_compra_id
  returning * into v_compra;

  insert into public.compras (estado) values ('abierta');

  return v_compra;
end;
$$;
revoke all on function private.cerrar_compra(uuid) from public;
grant execute on function private.cerrar_compra(uuid) to authenticated;

create or replace function public.cerrar_compra(p_compra_id uuid)
returns public.compras
language sql
volatile
security invoker
set search_path = ''
as $$
  select * from private.cerrar_compra(p_compra_id)
$$;

-- credenciales_pin: denegación explícita --------------------------------------
create policy "credenciales_pin: sin acceso desde el cliente"
  on public.credenciales_pin
  as restrictive
  for all
  to anon, authenticated
  using (false)
  with check (false);
