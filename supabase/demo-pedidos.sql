-- Pedidos de ejemplo del prototipo comprador.dc.html, con fecha de hoy (hora de Mérida).
-- BORRA todos los pedidos existentes y vuelve a crear los 4 de la demo.
-- Requiere los usuarios demo (Ana López, Luis Pech, Marco Chan, Sofía Canul) y el seed de productos.
delete from public.pedidos;

do $$
declare
  r record; v_ped uuid; v_user uuid; v_depto public.departamento;
begin
  for r in select * from (values
    ('Ana López',   '09:12', '[["Tomate",2,"Bien rojos, para salsa"],["Cilantro",3,null],["Cebolla morada",1.5,null],["Aguacate",2,null],["Jamón de pavo",1.5,"Rebanado delgado"],["Queso brie",1,null]]'),
    ('Luis Pech',   '08:40', '[["Harina",10,null],["Sal de mar",2,null],["Aceite de oliva",2,null]]'),
    ('Marco Chan',  '10:05', '[["Limón",3,null],["Café en grano",2,"Tueste medio"],["Leche entera",12,null]]'),
    ('Sofía Canul', '10:30', '[["Servilletas",4,null],["Limón",1,null]]')
  ) as t(nombre, hora, items)
  loop
    select id, departamento into v_user, v_depto from public.profiles where nombre = r.nombre;
    if v_user is null then continue; end if;
    insert into public.pedidos (creado_por, departamento, creado_en)
    values (v_user, v_depto, ((now() at time zone 'America/Merida')::date + r.hora::time) at time zone 'America/Merida')
    returning id into v_ped;
    insert into public.pedido_items (pedido_id, posicion, producto_id, proveedor_id, cantidad, nota)
    select v_ped, (e.ord - 1)::smallint, p.id, p.proveedor_id, (e.it->>1)::numeric, e.it->>2
    from jsonb_array_elements(r.items::jsonb) with ordinality e(it, ord)
    join public.productos p on p.nombre = e.it->>0;
  end loop;
end $$;
