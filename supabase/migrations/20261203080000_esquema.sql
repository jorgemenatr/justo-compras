-- =====================================================================
-- Esquema base: tablas, tipos, índices y triggers.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.rol_usuario as enum ('admin', 'empleado', 'comprador');
create type public.estado_compra as enum ('abierta', 'cerrada');

-- ---------------------------------------------------------------------
-- Trigger genérico para actualizado_en
-- ---------------------------------------------------------------------
create or replace function private.set_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create table public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  nombre         text not null check (length(btrim(nombre)) > 0),
  rol            public.rol_usuario not null default 'empleado',
  activo         boolean not null default true,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create trigger profiles_actualizado_en
  before update on public.profiles
  for each row execute function private.set_actualizado_en();

-- ---------------------------------------------------------------------
-- credenciales_pin (solo service_role)
-- ---------------------------------------------------------------------
create table public.credenciales_pin (
  user_id           uuid primary key references public.profiles (id) on delete cascade,
  pin_hash          text not null,
  intentos_fallidos integer not null default 0 check (intentos_fallidos >= 0),
  bloqueado_hasta   timestamptz,
  actualizado_en    timestamptz not null default now()
);

create trigger credenciales_pin_actualizado_en
  before update on public.credenciales_pin
  for each row execute function private.set_actualizado_en();

-- ---------------------------------------------------------------------
-- proveedores
-- ---------------------------------------------------------------------
create table public.proveedores (
  id                uuid primary key default gen_random_uuid(),
  nombre            text not null check (length(btrim(nombre)) > 0),
  -- Solo dígitos, con lada de país (ej. 529991234567). Opcional.
  telefono_whatsapp text check (telefono_whatsapp ~ '^[0-9]{10,15}$'),
  activo            boolean not null default true,
  notas             text,
  creado_en         timestamptz not null default now(),
  actualizado_en    timestamptz not null default now()
);

create unique index proveedores_nombre_unico on public.proveedores (lower(nombre));

create trigger proveedores_actualizado_en
  before update on public.proveedores
  for each row execute function private.set_actualizado_en();

-- ---------------------------------------------------------------------
-- productos
-- ---------------------------------------------------------------------
create table public.productos (
  id             uuid primary key default gen_random_uuid(),
  nombre         text not null check (length(btrim(nombre)) > 0),
  unidad         text not null check (length(btrim(unidad)) > 0),
  proveedor_id   uuid references public.proveedores (id) on delete set null,
  categoria      text,
  activo         boolean not null default true,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index productos_proveedor_id_idx on public.productos (proveedor_id);

create trigger productos_actualizado_en
  before update on public.productos
  for each row execute function private.set_actualizado_en();

-- ---------------------------------------------------------------------
-- compras
-- ---------------------------------------------------------------------
create table public.compras (
  id          uuid primary key default gen_random_uuid(),
  estado      public.estado_compra not null default 'abierta',
  creada_en   timestamptz not null default now(),
  cerrada_en  timestamptz,
  cerrada_por uuid references public.profiles (id) on delete set null,
  constraint compras_estado_coherente check (
    (estado = 'abierta' and cerrada_en is null)
    or (estado = 'cerrada' and cerrada_en is not null)
  )
);

-- Solo puede existir UNA compra abierta.
create unique index compras_una_abierta on public.compras (estado) where estado = 'abierta';
create index compras_cerrada_por_idx on public.compras (cerrada_por);
create index compras_cerrada_en_idx on public.compras (cerrada_en desc) where estado = 'cerrada';

-- ---------------------------------------------------------------------
-- compra_items
-- ---------------------------------------------------------------------
create table public.compra_items (
  id             uuid primary key default gen_random_uuid(),
  compra_id      uuid not null references public.compras (id) on delete cascade,
  -- Los productos se desactivan, no se borran; restrict evita romper el CHECK.
  producto_id    uuid references public.productos (id) on delete restrict,
  texto_libre    text,
  proveedor_id   uuid references public.proveedores (id) on delete set null,
  cantidad       numeric(10, 2) not null check (cantidad > 0),
  unidad         text,
  nota           text,
  registrado_por uuid not null default auth.uid() references public.profiles (id) on delete restrict,
  comprado       boolean not null default false,
  creado_en      timestamptz not null default now(),
  constraint compra_items_producto_o_texto check (
    producto_id is not null or length(btrim(coalesce(texto_libre, ''))) > 0
  )
);

create index compra_items_compra_id_idx on public.compra_items (compra_id);
create index compra_items_producto_id_idx on public.compra_items (producto_id);
create index compra_items_proveedor_id_idx on public.compra_items (proveedor_id);
create index compra_items_registrado_por_idx on public.compra_items (registrado_por);
