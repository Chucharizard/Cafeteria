import { createClient } from '@supabase/supabase-js';

// ⚠️ IMPORTANTE: Reemplaza estas credenciales con las de tu proyecto Supabase
// Las puedes encontrar en: https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api

const SUPABASE_URL = 'https://sfaxxlcpaggbdzejukaz.supabase.co'; // Ejemplo: https://xxxxxxxxxxxxx.supabase.co
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmYXh4bGNwYWdnYmR6ZWp1a2F6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4NDcxNDMsImV4cCI6MjA3ODQyMzE0M30.a96273lW-RfBQAjvhDtmAEjf-ECUq0bH3vxx2U38M2Q'; // Tu clave pública (anon key)

// Validación de credenciales
if (!SUPABASE_URL || SUPABASE_URL === 'TU_SUPABASE_URL_AQUI') {
  console.warn('⚠️ ADVERTENCIA: Configura SUPABASE_URL en config/supabase.js');
}

if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY === 'TU_SUPABASE_ANON_KEY_AQUI') {
  console.warn('⚠️ ADVERTENCIA: Configura SUPABASE_ANON_KEY en config/supabase.js');
}

// Crear cliente de Supabase
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Configuración de la base de datos
export const DB_TABLES = {
  // Tablas principales
  CLIENTES: 'clientes',
  DELIVERY: 'delivery',
  PRODUCTOS: 'productos',
  CATEGORIAS: 'categorias',
  MESAS: 'mesas',
  MESEROS: 'meseros',
  COCINEROS: 'cocineros',
  
  // Tablas de pedidos y ventas
  PEDIDOS_WEB: 'pedidosweb',
  DETALLE_PEDIDO_WEB: 'detallepedidoweb',
  PEDIDOS_MESA: 'pedidosmesa',
  VENTAS: 'ventas',
  DETALLE_VENTAS: 'detalleventas',
  
  // Tablas de promociones
  PROMOCIONES: 'promociones',
  PROMOCION_PRODUCTO: 'promocionproducto',
  
  // Tablas de reservas
  RESERVAS: 'reservas',
  
  // Tablas de pagos
  PAGOS_ONLINE: 'pagosonline',
  
  // Tablas de sistema
  USUARIOS: 'usuarios',
  LOG_USUARIO: 'logusuario',
  NOTIFICACIONES: 'notificaciones',
  TURNOS_MESERO: 'turnosmesero',
};

// Estados de pedidos
export const ESTADOS_PEDIDO = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En Preparación',
  LISTO: 'Listo',
  EN_CAMINO: 'En Camino',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

// Tipos de pedido
export const TIPOS_PEDIDO = {
  DELIVERY: 'Delivery',
  LLEVAR: 'Para Llevar',
  MESA: 'En Mesa',
  RESERVA: 'Reserva',
};

// Métodos de pago
export const METODOS_PAGO = {
  EFECTIVO: 'Efectivo',
  TARJETA: 'Tarjeta',
  ONLINE: 'Online',
  TRANSFERENCIA: 'Transferencia',
};

// Estados de pago
export const ESTADOS_PAGO = {
  PENDIENTE: 'Pendiente',
  PAGADO: 'Pagado',
  FALLIDO: 'Fallido',
  REEMBOLSADO: 'Reembolsado',
};

// Plataformas
export const PLATAFORMAS = {
  MOVIL: 'Móvil',
  WEB: 'Web',
  PRESENCIAL: 'Presencial',
};

export default supabase;
