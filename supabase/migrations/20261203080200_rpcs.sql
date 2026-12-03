-- =====================================================================
-- RPCs (funciones expuestas por PostgREST en /rest/v1/rpc/...)
-- =====================================================================

-- Quitar el EXECUTE por defecto a public/anon/authenticated en funciones nuevas.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- empleados_para_login(): lista pública (anon) solo con id y nombre.
-- ---------------------------------------------------------------------
create or replace function public.empleados_para_login()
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

revoke all on function public.empleados_para_login() from public;
grant execute on function public.empleados_para_login() to anon, authenticated;

-- ---------------------------------------------------------------------
-- obtener_o_crear_compra_abierta()
-- ---------------------------------------------------------------------
create or replace function public.obtener_o_crear_compra_abierta()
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

revoke all on function public.obtener_o_crear_compra_abierta() from public;
grant execute on function public.obtener_o_crear_compra_abierta() to authenticated;

-- ---------------------------------------------------------------------
-- cerrar_compra(compra_id): cierra la compra y deja abierta la siguiente.
-- Devuelve la compra CERRADA (con cerrada_en) para exportarla.
-- ---------------------------------------------------------------------
create or replace function public.cerrar_compra(p_compra_id uuid)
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

revoke all on function public.cerrar_compra(uuid) from public;
grant execute on function public.cerrar_compra(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- ping(): consulta trivial para el keep-alive (GitHub Action con anon key).
-- ---------------------------------------------------------------------
create or replace function public.ping()
returns timestamptz
language sql
stable
security invoker
set search_path = ''
as $$
  select now()
$$;

revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

-- ---------------------------------------------------------------------
-- PIN: funciones SOLO para service_role (Edge Functions).
-- ---------------------------------------------------------------------
create or replace function public.establecer_pin(p_user_id uuid, p_pin text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_pin is null or p_pin !~ '^[0-9]{4,6}$' then
    raise exception 'El PIN debe tener de 4 a 6 dígitos' using errcode = '22023';
  end if;

  insert into public.credenciales_pin (user_id, pin_hash, intentos_fallidos, bloqueado_hasta)
  values (p_user_id, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)), 0, null)
  on conflict (user_id) do update
    set pin_hash = excluded.pin_hash,
        intentos_fallidos = 0,
        bloqueado_hasta = null;
end;
$$;

revoke all on function public.establecer_pin(uuid, text) from public, anon, authenticated;
grant execute on function public.establecer_pin(uuid, text) to service_role;

-- Verifica el PIN con bloqueo: 5 intentos fallidos => 15 minutos bloqueado.
-- Devuelve: { ok: bool, motivo?: 'credenciales'|'bloqueado', bloqueado_hasta?, intentos_restantes? }
create or replace function public.verificar_pin(p_user_id uuid, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_max_intentos constant integer := 5;
  c_bloqueo      constant interval := interval '15 minutes';
  v_cred     public.credenciales_pin;
  v_intentos integer;
begin
  if not exists (select 1 from public.profiles p where p.id = p_user_id and p.activo) then
    return jsonb_build_object('ok', false, 'motivo', 'credenciales');
  end if;

  select * into v_cred
  from public.credenciales_pin
  where user_id = p_user_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'motivo', 'credenciales');
  end if;

  if v_cred.bloqueado_hasta is not null and v_cred.bloqueado_hasta > now() then
    return jsonb_build_object('ok', false, 'motivo', 'bloqueado',
                              'bloqueado_hasta', v_cred.bloqueado_hasta);
  end if;

  if p_pin ~ '^[0-9]{4,6}$' and v_cred.pin_hash = extensions.crypt(p_pin, v_cred.pin_hash) then
    update public.credenciales_pin
       set intentos_fallidos = 0, bloqueado_hasta = null
     where user_id = p_user_id;
    return jsonb_build_object('ok', true);
  end if;

  -- Si había un bloqueo ya vencido, el conteo empieza de nuevo.
  v_intentos := case when v_cred.bloqueado_hasta is not null then 0 else v_cred.intentos_fallidos end + 1;

  if v_intentos >= c_max_intentos then
    update public.credenciales_pin
       set intentos_fallidos = 0, bloqueado_hasta = now() + c_bloqueo
     where user_id = p_user_id;
    return jsonb_build_object('ok', false, 'motivo', 'bloqueado',
                              'bloqueado_hasta', now() + c_bloqueo);
  end if;

  update public.credenciales_pin
     set intentos_fallidos = v_intentos, bloqueado_hasta = null
   where user_id = p_user_id;

  return jsonb_build_object('ok', false, 'motivo', 'credenciales',
                            'intentos_restantes', c_max_intentos - v_intentos);
end;
$$;

revoke all on function public.verificar_pin(uuid, text) from public, anon, authenticated;
grant execute on function public.verificar_pin(uuid, text) to service_role;
