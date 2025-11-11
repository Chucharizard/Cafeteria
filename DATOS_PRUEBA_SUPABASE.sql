-- ============================================
-- DATOS DE PRUEBA PARA SUPABASE
-- ============================================
-- Ejecuta estos comandos en: Supabase Dashboard → SQL Editor
-- O en: Database → SQL Editor

-- ============================================
-- 1. CATEGORÍAS
-- ============================================
INSERT INTO categorias (nombre, estado) VALUES
('Bebidas Calientes', true),
('Bebidas Frías', true),
('Panadería', true),
('Postres', true),
('Desayunos', true);

-- ============================================
-- 2. PRODUCTOS
-- ============================================
INSERT INTO productos (nombre, precio, categoriaid, estado, descripcion, stock) VALUES
-- Bebidas Calientes (categoria 1)
('Cappuccino', 15.50, 1, true, 'Café espresso con leche vaporizada y espuma', 100),
('Americano', 12.00, 1, true, 'Café negro americano', 100),
('Latte', 16.00, 1, true, 'Café con leche y espuma suave', 100),
('Espresso', 10.00, 1, true, 'Café espresso doble', 100),

-- Bebidas Frías (categoria 2)
('Frappuccino', 18.00, 2, true, 'Bebida helada de café con crema', 100),
('Té Helado', 12.00, 2, true, 'Té frío con limón', 100),
('Limonada', 10.00, 2, true, 'Limonada natural', 100),

-- Panadería (categoria 3)
('Croissant', 8.00, 3, true, 'Croissant francés recién horneado', 50),
('Muffin', 9.00, 3, true, 'Muffin de arándanos', 50),
('Pan de Chocolate', 10.00, 3, true, 'Pan dulce con chocolate', 50),

-- Postres (categoria 4)
('Cheesecake', 22.00, 4, true, 'Tarta de queso con frutos rojos', 30),
('Brownie', 15.00, 4, true, 'Brownie de chocolate con nueces', 40),
('Tiramisu', 24.00, 4, true, 'Postre italiano de café', 25);

-- ============================================
-- 3. CLIENTES DE PRUEBA
-- ============================================
-- Cliente 1: Usuario demo
INSERT INTO clientes (nombre, telefono, contrasena, direccion, preferenciacontacto, estado) VALUES
('Juan Pérez', '71234567', 'demo123', 'Av. Principal 123, Centro', 'WhatsApp', true);

-- Cliente 2: María García
INSERT INTO clientes (nombre, telefono, contrasena, direccion, preferenciacontacto, estado) VALUES
('María García', '72345678', 'maria123', 'Calle Secundaria 456, Norte', 'WhatsApp', true);

-- Cliente 3: Test User
INSERT INTO clientes (nombre, telefono, contrasena, direccion, preferenciacontacto, estado) VALUES
('Test User', '73456789', 'test123', 'Zona Sur 789', 'Llamada', true);

-- ============================================
-- 4. REPARTIDORES DE PRUEBA
-- ============================================
-- Delivery 1: Carlos Delivery
INSERT INTO delivery (nombre, telefono, estado) VALUES
('Carlos Delivery', '76123456', true);

-- Delivery 2: Ana Repartidora
INSERT INTO delivery (nombre, telefono, estado) VALUES
('Ana Repartidora', '77234567', true);

-- Delivery 3: Test Delivery
INSERT INTO delivery (nombre, telefono, estado) VALUES
('Test Delivery', '78345678', true);

-- ============================================
-- 5. MESAS
-- ============================================
INSERT INTO mesas (nombre, capacidad, ocupada, estado) VALUES
('Mesa 1', 2, false, true),
('Mesa 2', 4, false, true),
('Mesa 3', 4, false, true),
('Mesa 4', 6, false, true),
('Mesa 5', 2, false, true),
('Mesa 6', 8, false, true);

-- ============================================
-- 6. PROMOCIONES (Opcional)
-- ============================================
-- Promoción vigente hasta fin de año
INSERT INTO promociones (nombre, descripcion, fechainicio, fechafin, descuentoporcentaje, estado) VALUES
('Black Friday 2025', 'Descuento especial en bebidas', '2025-11-01', '2025-12-31', 15, true);

-- Asociar promoción con productos (bebidas calientes)
INSERT INTO promocionproducto (promocionid, productoid) VALUES
(1, 1), -- Cappuccino
(1, 2), -- Americano
(1, 3); -- Latte

-- ============================================
-- 7. PEDIDO DE PRUEBA
-- ============================================
-- Pedido del cliente Juan Pérez
INSERT INTO pedidosweb (
  clienteid, 
  fecha, 
  fechapedido,
  estado, 
  tipo, 
  metodopago, 
  total, 
  tipopedido, 
  plataforma,
  direccionentrega,
  estadopago
) VALUES (
  1, 
  NOW(), 
  NOW(),
  'Pendiente', 
  'Pedido', 
  'Efectivo', 
  47.50, 
  'Delivery', 
  'Móvil',
  'Av. Principal 123, Centro',
  'Pendiente'
);

-- Detalles del pedido
INSERT INTO detallepedidoweb (pedidowebid, productoid, cantidad, preciounitario) VALUES
(1, 1, 2, 15.50), -- 2 Cappuccinos
(1, 8, 2, 8.00);  -- 2 Croissants

-- ============================================
-- 8. RESERVA DE PRUEBA
-- ============================================
INSERT INTO reservas (
  mesaid, 
  fecha, 
  horainicio, 
  horafin, 
  nombrecliente, 
  telefonocliente, 
  clienteid,
  estado
) VALUES (
  2, 
  '2025-11-15', 
  '19:00', 
  '21:00', 
  'Juan Pérez', 
  '71234567',
  1,
  true
);

-- ============================================
-- CONSULTAS DE VERIFICACIÓN
-- ============================================

-- Ver todas las categorías
-- SELECT * FROM categorias;

-- Ver todos los productos
-- SELECT * FROM productos;

-- Ver todos los clientes
-- SELECT * FROM clientes;

-- Ver todos los repartidores
-- SELECT * FROM delivery;

-- Ver productos con categorías
-- SELECT p.*, c.nombre as categoria 
-- FROM productos p 
-- JOIN categorias c ON p.categoriaid = c.id;

-- Ver promociones activas con productos
-- SELECT pr.nombre as promocion, pr.descuentoporcentaje, p.nombre as producto
-- FROM promociones pr
-- JOIN promocionproducto pp ON pr.id = pp.promocionid
-- JOIN productos p ON pp.productoid = p.id
-- WHERE pr.estado = true;

-- ============================================
-- CREDENCIALES DE PRUEBA
-- ============================================

-- CLIENTES:
-- Usuario: 71234567 | Password: demo123 (Juan Pérez)
-- Usuario: 72345678 | Password: maria123 (María García)
-- Usuario: 73456789 | Password: test123 (Test User)

-- DELIVERY:
-- Usuario: 76123456 (Carlos Delivery)
-- Usuario: 77234567 (Ana Repartidora)
-- Usuario: 78345678 (Test Delivery)

-- ============================================
-- NOTAS IMPORTANTES
-- ============================================

-- 1. Asegúrate de que las tablas existan antes de insertar datos
-- 2. Los IDs se generan automáticamente con las secuencias
-- 3. Las contraseñas están en texto plano (mejorar para producción)
-- 4. Ajusta las fechas según necesites
-- 5. Los teléfonos siguen el formato boliviano (7XXXXXXX)

-- Para limpiar datos de prueba (CUIDADO):
-- DELETE FROM detallepedidoweb;
-- DELETE FROM pedidosweb;
-- DELETE FROM reservas;
-- DELETE FROM promocionproducto;
-- DELETE FROM promociones;
-- DELETE FROM productos;
-- DELETE FROM categorias;
-- DELETE FROM clientes;
-- DELETE FROM delivery;
-- DELETE FROM mesas;
