import { supabase, DB_TABLES, ESTADOS_PEDIDO } from '../../config/supabase';

/**
 * Servicio para gestionar operaciones de repartidores (delivery) en Supabase
 */

// ==================== AUTENTICACIÓN ====================

/**
 * Login de repartidor usando tabla usuarios
 * @param {string} usuario - Usuario (puede ser teléfono, email, username)
 * @param {string} password - Contraseña del repartidor
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const loginDelivery = async (usuario, password) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.USUARIOS)
      .select('*')
      .eq('usuario', usuario)
      .eq('password', password)
      .eq('estado', true)
      .eq('tipousuario', 5) // 5 = Delivery/Repartidor
      .single();

    if (error || !data) {
      return { success: false, data: null, error: 'Credenciales incorrectas' };
    }

    // Registrar login en log de usuario
    await registrarLog(usuario, 'Login exitoso - Delivery', 'Móvil');
    
    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en loginDelivery:', error);
    return { success: false, data: null, error: 'Error al iniciar sesión' };
  }
};

// Función auxiliar para registrar logs
const registrarLog = async (usuarioId, accion, plataforma = 'Móvil') => {
  try {
    await supabase
      .from(DB_TABLES.LOG_USUARIO)
      .insert([{
        usuario: usuarioId,
        fecha: new Date().toISOString(),
        accion,
        plataforma,
      }]);
  } catch (error) {
    console.error('Error al registrar log:', error);
  }
};

/**
 * Registro de nuevo repartidor
 * @param {object} deliveryData - Datos del repartidor
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const registerDelivery = async (deliveryData) => {
  try {
    // Verificar si el teléfono ya existe
    const { data: existing } = await supabase
      .from(DB_TABLES.DELIVERY)
      .select('id')
      .eq('telefono', deliveryData.telefono)
      .single();

    if (existing) {
      return { success: false, data: null, error: 'El teléfono ya está registrado' };
    }

    // Crear nuevo repartidor
    const { data, error } = await supabase
      .from(DB_TABLES.DELIVERY)
      .insert([{
        nombre: deliveryData.nombre,
        telefono: deliveryData.telefono,
        estado: true,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error al registrar delivery:', error);
      return { success: false, data: null, error: 'Error al crear cuenta' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en registerDelivery:', error);
    return { success: false, data: null, error: 'Error al registrar repartidor' };
  }
};

// ==================== PEDIDOS ====================

/**
 * Obtener pedidos disponibles para delivery (sin asignar)
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getAvailableOrders = async () => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select(`
        *,
        clientes (
          nombre,
          telefono,
          direccion
        ),
        detallepedidoweb (
          *,
          productos (
            nombre,
            precio
          )
        )
      `)
      .eq('tipopedido', 'Delivery')
      .is('deliveryid', null)
      .in('estado', ['Pendiente', 'Listo'])
      .order('fecha', { ascending: true });

    if (error) {
      console.error('Error al obtener pedidos disponibles:', error);
      return { success: false, data: null, error: 'Error al cargar pedidos' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getAvailableOrders:', error);
    return { success: false, data: null, error: 'Error al obtener pedidos' };
  }
};

/**
 * Obtener pedidos activos del repartidor
 * @param {number} deliveryId - ID del repartidor
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getActiveDeliveries = async (deliveryId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select(`
        *,
        clientes (
          nombre,
          telefono,
          direccion
        ),
        detallepedidoweb (
          *,
          productos (
            nombre,
            precio
          )
        )
      `)
      .eq('deliveryid', deliveryId)
      .in('estado', ['En Camino', 'Listo'])
      .order('fecha', { ascending: true });

    if (error) {
      console.error('Error al obtener entregas activas:', error);
      return { success: false, data: null, error: 'Error al cargar entregas' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getActiveDeliveries:', error);
    return { success: false, data: null, error: 'Error al obtener entregas' };
  }
};

/**
 * Obtener historial de entregas completadas del repartidor
 * @param {number} deliveryId - ID del repartidor
 * @param {number} limit - Límite de resultados
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getDeliveryHistory = async (deliveryId, limit = 50) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select(`
        *,
        clientes (
          nombre,
          telefono,
          direccion
        ),
        detallepedidoweb (
          *,
          productos (
            nombre,
            precio
          )
        )
      `)
      .eq('deliveryid', deliveryId)
      .eq('estado', 'Entregado')
      .order('fecha', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error al obtener historial:', error);
      return { success: false, data: null, error: 'Error al cargar historial' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getDeliveryHistory:', error);
    return { success: false, data: null, error: 'Error al obtener historial' };
  }
};

/**
 * Aceptar un pedido (asignar repartidor)
 * @param {number} pedidoId - ID del pedido
 * @param {number} deliveryId - ID del repartidor
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const acceptOrder = async (pedidoId, deliveryId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .update({
        deliveryid: deliveryId,
        estado: ESTADOS_PEDIDO.EN_CAMINO,
      })
      .eq('id', pedidoId)
      .is('deliveryid', null) // Solo si no está asignado
      .select()
      .single();

    if (error) {
      console.error('Error al aceptar pedido:', error);
      return { success: false, data: null, error: 'El pedido ya fue asignado' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en acceptOrder:', error);
    return { success: false, data: null, error: 'Error al aceptar pedido' };
  }
};

/**
 * Actualizar estado de un pedido
 * @param {number} pedidoId - ID del pedido
 * @param {string} nuevoEstado - Nuevo estado del pedido
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const updateOrderStatus = async (pedidoId, nuevoEstado) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .update({ estado: nuevoEstado })
      .eq('id', pedidoId)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar estado:', error);
      return { success: false, data: null, error: 'Error al actualizar pedido' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en updateOrderStatus:', error);
    return { success: false, data: null, error: 'Error al actualizar estado' };
  }
};

/**
 * Marcar pedido como entregado
 * @param {number} pedidoId - ID del pedido
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const completeDelivery = async (pedidoId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .update({
        estado: ESTADOS_PEDIDO.ENTREGADO,
      })
      .eq('id', pedidoId)
      .select()
      .single();

    if (error) {
      console.error('Error al completar entrega:', error);
      return { success: false, data: null, error: 'Error al completar entrega' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en completeDelivery:', error);
    return { success: false, data: null, error: 'Error al completar entrega' };
  }
};

// ==================== ESTADÍSTICAS ====================

/**
 * Obtener estadísticas del repartidor
 * @param {number} deliveryId - ID del repartidor
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getDeliveryStats = async (deliveryId) => {
  try {
    // Obtener todas las entregas completadas
    const { data: completedOrders, error: completedError } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select('total, fecha')
      .eq('deliveryid', deliveryId)
      .eq('estado', 'Entregado');

    if (completedError) {
      console.error('Error al obtener estadísticas:', completedError);
      return { success: false, data: null, error: 'Error al cargar estadísticas' };
    }

    // Obtener entregas activas
    const { data: activeOrders } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select('id')
      .eq('deliveryid', deliveryId)
      .in('estado', ['En Camino', 'Listo']);

    // Calcular estadísticas
    const totalEntregas = completedOrders?.length || 0;
    const totalGanancias = completedOrders?.reduce((sum, order) => sum + parseFloat(order.total || 0), 0) || 0;
    const entregasActivas = activeOrders?.length || 0;

    // Entregas de hoy
    const today = new Date().toISOString().split('T')[0];
    const entregasHoy = completedOrders?.filter(order => 
      order.fecha?.startsWith(today)
    ).length || 0;

    const stats = {
      totalEntregas,
      totalGanancias: totalGanancias.toFixed(2),
      entregasActivas,
      entregasHoy,
      promedioEntrega: totalEntregas > 0 ? (totalGanancias / totalEntregas).toFixed(2) : '0.00',
    };

    return { success: true, data: stats, error: null };
  } catch (error) {
    console.error('Error en getDeliveryStats:', error);
    return { success: false, data: null, error: 'Error al obtener estadísticas' };
  }
};

/**
 * Obtener información del perfil del repartidor
 * @param {number} deliveryId - ID del repartidor
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getDeliveryProfile = async (deliveryId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.DELIVERY)
      .select('*')
      .eq('id', deliveryId)
      .single();

    if (error) {
      return { success: false, data: null, error: 'Repartidor no encontrado' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en getDeliveryProfile:', error);
    return { success: false, data: null, error: 'Error al obtener perfil' };
  }
};

/**
 * Actualizar perfil del repartidor
 * @param {number} deliveryId - ID del repartidor
 * @param {object} updates - Datos a actualizar
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const updateDeliveryProfile = async (deliveryId, updates) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.DELIVERY)
      .update(updates)
      .eq('id', deliveryId)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar perfil:', error);
      return { success: false, data: null, error: 'Error al actualizar perfil' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en updateDeliveryProfile:', error);
    return { success: false, data: null, error: 'Error al actualizar perfil' };
  }
};

export default {
  loginDelivery,
  registerDelivery,
  getAvailableOrders,
  getActiveDeliveries,
  getDeliveryHistory,
  acceptOrder,
  updateOrderStatus,
  completeDelivery,
  getDeliveryStats,
  getDeliveryProfile,
  updateDeliveryProfile,
};
