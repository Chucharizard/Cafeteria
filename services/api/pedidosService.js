import { supabase, DB_TABLES, PLATAFORMAS, ESTADOS_PEDIDO, ESTADOS_PAGO } from '../../config/supabase';

/**
 * Servicio para gestionar pedidos web y sus detalles en Supabase
 */

// ==================== CREAR PEDIDOS ====================

/**
 * Crear un nuevo pedido web con sus detalles
 * @param {object} pedidoData - Datos del pedido
 * @param {array} items - Items del carrito con productos
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const crearPedidoWeb = async (pedidoData, items) => {
  try {
    // Validar datos
    if (!pedidoData.clienteid || !items || items.length === 0) {
      return { success: false, data: null, error: 'Datos incompletos del pedido' };
    }

    // Calcular total
    const total = items.reduce((sum, item) => {
      return sum + (parseFloat(item.precio) * item.quantity);
    }, 0);

    // Crear pedido principal
    const { data: pedido, error: pedidoError } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .insert([{
        clienteid: pedidoData.clienteid,
        mesaid: pedidoData.mesaid || null,
        fecha: new Date().toISOString(),
        fechapedido: new Date().toISOString(),
        estado: ESTADOS_PEDIDO.PENDIENTE,
        tipo: pedidoData.tipo || 'Pedido',
        metodopago: pedidoData.metodopago,
        total: total,
        notas: pedidoData.notas || null,
        tipopedido: pedidoData.tipopedido, // 'Delivery', 'Para Llevar', etc.
        plataforma: PLATAFORMAS.MOVIL,
        direccionentrega: pedidoData.direccionentrega || null,
        estadopago: pedidoData.metodopago === 'Online' ? ESTADOS_PAGO.PENDIENTE : ESTADOS_PAGO.PENDIENTE,
        deliveryid: null,
      }])
      .select()
      .single();

    if (pedidoError) {
      console.error('Error al crear pedido:', pedidoError);
      return { success: false, data: null, error: 'Error al crear pedido' };
    }

    // Crear detalles del pedido
    const detalles = items.map(item => ({
      pedidowebid: pedido.id,
      productoid: item.id,
      cantidad: item.quantity,
      preciounitario: parseFloat(item.precio),
    }));

    const { error: detallesError } = await supabase
      .from(DB_TABLES.DETALLE_PEDIDO_WEB)
      .insert(detalles);

    if (detallesError) {
      console.error('Error al crear detalles:', detallesError);
      // Intentar eliminar el pedido creado si fallan los detalles
      await supabase.from(DB_TABLES.PEDIDOS_WEB).delete().eq('id', pedido.id);
      return { success: false, data: null, error: 'Error al guardar detalles del pedido' };
    }

    // Si es pago online, crear registro en pagos
    if (pedidoData.metodopago === 'Online') {
      await supabase
        .from(DB_TABLES.PAGOS_ONLINE)
        .insert([{
          pedidowebid: pedido.id,
          fecha: new Date().toISOString(),
          monto: total,
          metodo: 'Tarjeta',
          estado: false, // Pendiente
        }]);
    }

    return { success: true, data: pedido, error: null };
  } catch (error) {
    console.error('Error en crearPedidoWeb:', error);
    return { success: false, data: null, error: 'Error al procesar pedido' };
  }
};

// ==================== CONSULTAR PEDIDOS ====================

/**
 * Obtener un pedido por ID con todos sus detalles
 * @param {number} pedidoId - ID del pedido
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getPedidoById = async (pedidoId) => {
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
        delivery (
          nombre,
          telefono
        ),
        detallepedidoweb (
          *,
          productos (
            nombre,
            precio,
            imagenpath
          )
        )
      `)
      .eq('id', pedidoId)
      .single();

    if (error) {
      return { success: false, data: null, error: 'Pedido no encontrado' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en getPedidoById:', error);
    return { success: false, data: null, error: 'Error al obtener pedido' };
  }
};

/**
 * Obtener pedidos de un cliente
 * @param {number} clienteId - ID del cliente
 * @param {string} estado - Filtrar por estado (opcional)
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getPedidosByCliente = async (clienteId, estado = null) => {
  try {
    let query = supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select(`
        *,
        delivery (
          nombre,
          telefono
        ),
        detallepedidoweb (
          *,
          productos (
            nombre,
            precio,
            imagenpath
          )
        )
      `)
      .eq('clienteid', clienteId)
      .order('fecha', { ascending: false });

    if (estado) {
      query = query.eq('estado', estado);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error al obtener pedidos del cliente:', error);
      return { success: false, data: null, error: 'Error al cargar pedidos' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getPedidosByCliente:', error);
    return { success: false, data: null, error: 'Error al obtener pedidos' };
  }
};

/**
 * Obtener pedidos activos de un cliente (no entregados/cancelados)
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getPedidosActivos = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select(`
        *,
        delivery (
          nombre,
          telefono
        ),
        detallepedidoweb (
          *,
          productos (
            nombre,
            precio,
            imagenpath
          )
        )
      `)
      .eq('clienteid', clienteId)
      .in('estado', [
        ESTADOS_PEDIDO.PENDIENTE,
        ESTADOS_PEDIDO.EN_PREPARACION,
        ESTADOS_PEDIDO.LISTO,
        ESTADOS_PEDIDO.EN_CAMINO
      ])
      .order('fecha', { ascending: false });

    if (error) {
      console.error('Error al obtener pedidos activos:', error);
      return { success: false, data: null, error: 'Error al cargar pedidos' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getPedidosActivos:', error);
    return { success: false, data: null, error: 'Error al obtener pedidos' };
  }
};

// ==================== ACTUALIZAR PEDIDOS ====================

/**
 * Actualizar estado de un pedido
 * @param {number} pedidoId - ID del pedido
 * @param {string} nuevoEstado - Nuevo estado
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const updateEstadoPedido = async (pedidoId, nuevoEstado) => {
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
    console.error('Error en updateEstadoPedido:', error);
    return { success: false, data: null, error: 'Error al actualizar estado' };
  }
};

/**
 * Cancelar un pedido
 * @param {number} pedidoId - ID del pedido
 * @param {number} clienteId - ID del cliente (validación)
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const cancelarPedido = async (pedidoId, clienteId) => {
  try {
    // Verificar que el pedido pertenece al cliente y está en estado cancelable
    const { data: pedido } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select('estado, clienteid')
      .eq('id', pedidoId)
      .single();

    if (!pedido || pedido.clienteid !== clienteId) {
      return { success: false, error: 'Pedido no encontrado' };
    }

    if ([ESTADOS_PEDIDO.ENTREGADO, ESTADOS_PEDIDO.CANCELADO].includes(pedido.estado)) {
      return { success: false, error: 'El pedido no se puede cancelar' };
    }

    // Actualizar a cancelado
    const { error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .update({ estado: ESTADOS_PEDIDO.CANCELADO })
      .eq('id', pedidoId);

    if (error) {
      return { success: false, error: 'Error al cancelar pedido' };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error('Error en cancelarPedido:', error);
    return { success: false, error: 'Error al cancelar pedido' };
  }
};

/**
 * Confirmar pago de un pedido
 * @param {number} pedidoId - ID del pedido
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const confirmarPagoPedido = async (pedidoId) => {
  try {
    const { error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .update({ estadopago: ESTADOS_PAGO.PAGADO })
      .eq('id', pedidoId);

    if (error) {
      return { success: false, error: 'Error al confirmar pago' };
    }

    // Actualizar pago online si existe
    await supabase
      .from(DB_TABLES.PAGOS_ONLINE)
      .update({ estado: true })
      .eq('pedidowebid', pedidoId);

    return { success: true, error: null };
  } catch (error) {
    console.error('Error en confirmarPagoPedido:', error);
    return { success: false, error: 'Error al confirmar pago' };
  }
};

// ==================== ESTADÍSTICAS ====================

/**
 * Obtener resumen de pedidos de un cliente
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getResumenPedidos = async (clienteId) => {
  try {
    const { data: pedidos, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select('estado, total, fecha')
      .eq('clienteid', clienteId);

    if (error) {
      return { success: false, data: null, error: 'Error al obtener resumen' };
    }

    const resumen = {
      totalPedidos: pedidos?.length || 0,
      pedidosActivos: pedidos?.filter(p => 
        ![ESTADOS_PEDIDO.ENTREGADO, ESTADOS_PEDIDO.CANCELADO].includes(p.estado)
      ).length || 0,
      pedidosCompletados: pedidos?.filter(p => p.estado === ESTADOS_PEDIDO.ENTREGADO).length || 0,
      totalGastado: pedidos?.reduce((sum, p) => sum + parseFloat(p.total || 0), 0).toFixed(2) || '0.00',
    };

    return { success: true, data: resumen, error: null };
  } catch (error) {
    console.error('Error en getResumenPedidos:', error);
    return { success: false, data: null, error: 'Error al calcular resumen' };
  }
};

export default {
  crearPedidoWeb,
  getPedidoById,
  getPedidosByCliente,
  getPedidosActivos,
  updateEstadoPedido,
  cancelarPedido,
  confirmarPagoPedido,
  getResumenPedidos,
};
