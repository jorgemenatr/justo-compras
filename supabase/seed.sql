-- Datos de ejemplo. Los teléfonos son ficticios: cámbialos por los reales.
insert into public.proveedores (nombre, telefono_whatsapp, notas) values
  ('Verduras Don Pepe',   '529990000001', 'Entrega martes y viernes'),
  ('Carnes La Ceiba',     '529990000002', null),
  ('Abarrotes El Centro', '529990000003', 'Pedir antes de las 11 am'),
  ('Lácteos Peninsulares','529990000004', null)
on conflict do nothing;

insert into public.productos (nombre, unidad, categoria, proveedor_id)
select v.nombre, v.unidad, v.categoria, p.id
from (values
  ('Tomate saladet',   'kg',    'Verduras',  'Verduras Don Pepe'),
  ('Cebolla blanca',   'kg',    'Verduras',  'Verduras Don Pepe'),
  ('Chile habanero',   'kg',    'Verduras',  'Verduras Don Pepe'),
  ('Cilantro',         'manojo','Verduras',  'Verduras Don Pepe'),
  ('Limón',            'kg',    'Verduras',  'Verduras Don Pepe'),
  ('Aguacate',         'kg',    'Verduras',  'Verduras Don Pepe'),
  ('Pechuga de pollo', 'kg',    'Carnes',    'Carnes La Ceiba'),
  ('Cochinita (pierna de cerdo)', 'kg', 'Carnes', 'Carnes La Ceiba'),
  ('Bistec de res',    'kg',    'Carnes',    'Carnes La Ceiba'),
  ('Arroz',            'kg',    'Abarrotes', 'Abarrotes El Centro'),
  ('Frijol negro',     'kg',    'Abarrotes', 'Abarrotes El Centro'),
  ('Aceite vegetal',   'litro', 'Abarrotes', 'Abarrotes El Centro'),
  ('Pasta de achiote', 'pz',    'Abarrotes', 'Abarrotes El Centro'),
  ('Servilletas',      'paquete','Desechables','Abarrotes El Centro'),
  ('Queso Oaxaca',     'kg',    'Lácteos',   'Lácteos Peninsulares'),
  ('Crema',            'litro', 'Lácteos',   'Lácteos Peninsulares'),
  ('Huevo',            'caja',  'Lácteos',   'Lácteos Peninsulares')
) as v(nombre, unidad, categoria, proveedor)
join public.proveedores p on p.nombre = v.proveedor
where not exists (select 1 from public.productos x where x.nombre = v.nombre);
