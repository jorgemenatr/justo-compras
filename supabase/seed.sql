-- Datos de ejemplo tomados de los prototipos del handoff de diseño
-- (empleado-pedido.dc.html y comprador.dc.html). Reemplázalos por los reales.
-- Los proveedores van sin teléfono: captúralo en Catálogo para poder mandar WhatsApp.
-- Los usuarios de ejemplo se crean con scripts/crear-usuarios-demo.mjs (necesita la service_role key).
insert into public.proveedores (nombre) values
  ('Mercado Lucas de Gálvez'),
  ('Panadería La Espiga'),
  ('Abarrotes Ruiz'),
  ('Carnes Selectas'),
  ('Costco')
on conflict do nothing;

insert into public.productos (nombre, unidad, categoria, paso, proveedor_id)
select v.nombre, v.unidad, v.categoria, v.paso, p.id
from (values
  ('Tomate',          'kg',     'Verdura',      0.5, 'Mercado Lucas de Gálvez'),
  ('Cilantro',        'manojo', 'Hierba',       1,   'Mercado Lucas de Gálvez'),
  ('Cebolla morada',  'kg',     'Verdura',      0.5, 'Mercado Lucas de Gálvez'),
  ('Aguacate',        'kg',     'Fruta',        0.5, 'Mercado Lucas de Gálvez'),
  ('Lechuga',         'pza',    'Verdura',      1,   'Mercado Lucas de Gálvez'),
  ('Limón',           'kg',     'Fruta',        0.5, 'Mercado Lucas de Gálvez'),
  ('Pan baguette',    'pza',    'Panadería',    1,   'Panadería La Espiga'),
  ('Harina',          'kg',     'Abarrotes',    1,   'Abarrotes Ruiz'),
  ('Sal de mar',      'kg',     'Abarrotes',    1,   'Abarrotes Ruiz'),
  ('Aceite de oliva', 'L',      'Abarrotes',    1,   'Abarrotes Ruiz'),
  ('Mostaza Dijon',   'frasco', 'Abarrotes',    1,   'Abarrotes Ruiz'),
  ('Jamón de pavo',   'kg',     'Carnes frías', 0.5, 'Carnes Selectas'),
  ('Queso brie',      'kg',     'Lácteos',      0.5, 'Carnes Selectas'),
  ('Café en grano',   'kg',     'Abarrotes',    1,   'Costco'),
  ('Leche entera',    'L',      'Lácteos',      1,   'Costco'),
  ('Servilletas',     'paq',    'Desechables',  1,   'Costco')
) as v(nombre, unidad, categoria, paso, proveedor)
join public.proveedores p on p.nombre = v.proveedor
where not exists (select 1 from public.productos x where x.nombre = v.nombre);
