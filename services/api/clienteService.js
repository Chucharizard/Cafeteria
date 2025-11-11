import { supabase, DB_TABLES } from '../../config/supabase';

/**
 * Servicio para gestionar operaciones de clientes en Supabase
 */

// ==================== AUTENTICACIÓN ====================

/**
 * Login de cliente
 * @param {string} telefono - Teléfono del cliente
 * @param {string} contrasena - Contraseña del cliente
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const loginCliente = async (telefono, contrasena) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.CLIENTES)
      .select('*')
      .eq('telefono', telefono)
      .eq('contrasena', contrasena)
      .eq('estado', true)
      .single();

    if (error) {
      return { success: false, data: null, error: 'Credenciales incorrectas' };
    }

    if (!data) {
      return { success: false, data: null, error: 'Cliente no encontrado' };
    }

    // Registrar login en log de usuario
    await registrarLog(data.id.toString(), 'Login exitoso', 'Móvil');

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en loginCliente:', error);
    return { success: false, data: null, error: 'Error al iniciar sesión' };
  }
};

/**
 * Registro de nuevo cliente
 * @param {object} clienteData - Datos del cliente
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const registerCliente = async (clienteData) => {
  try {
    // Verificar si el teléfono ya existe
    const { data: existingCliente } = await supabase
      .from(DB_TABLES.CLIENTES)
      .select('id')
      .eq('telefono', clienteData.telefono)
      .single();

    if (existingCliente) {
      return { success: false, data: null, error: 'El teléfono ya está registrado' };
    }

    // Crear nuevo cliente
    const { data, error } = await supabase
      .from(DB_TABLES.CLIENTES)
      .insert([{
        nombre: clienteData.nombre,
        telefono: clienteData.telefono,
        contrasena: clienteData.contrasena,
        direccion: clienteData.direccion || null,
        preferenciacontacto: clienteData.preferenciacontacto || 'WhatsApp',
        estado: true,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error al registrar cliente:', error);
      return { success: false, data: null, error: 'Error al crear cuenta' };
    }

    // Registrar en log
    await registrarLog(data.id.toString(), 'Registro exitoso', 'Móvil');

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en registerCliente:', error);
    return { success: false, data: null, error: 'Error al registrar cliente' };
  }
};

// ==================== PERFIL ====================

/**
 * Obtener perfil completo del cliente
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getClienteProfile = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.CLIENTES)
      .select('*')
      .eq('id', clienteId)
      .single();

    if (error) {
      return { success: false, data: null, error: 'Cliente no encontrado' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en getClienteProfile:', error);
    return { success: false, data: null, error: 'Error al obtener perfil' };
  }
};

/**
 * Actualizar perfil del cliente
 * @param {number} clienteId - ID del cliente
 * @param {object} updates - Datos a actualizar
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const updateClienteProfile = async (clienteId, updates) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.CLIENTES)
      .update(updates)
      .eq('id', clienteId)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar perfil:', error);
      return { success: false, data: null, error: 'Error al actualizar perfil' };
    }

    await registrarLog(clienteId.toString(), 'Perfil actualizado', 'Móvil');

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en updateClienteProfile:', error);
    return { success: false, data: null, error: 'Error al actualizar perfil' };
  }
};

/**
 * Cambiar contraseña del cliente
 * @param {number} clienteId - ID del cliente
 * @param {string} oldPassword - Contraseña actual
 * @param {string} newPassword - Nueva contraseña
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const changeClientePassword = async (clienteId, oldPassword, newPassword) => {
  try {
    // Verificar contraseña actual
    const { data: cliente } = await supabase
      .from(DB_TABLES.CLIENTES)
      .select('contrasena')
      .eq('id', clienteId)
      .single();

    if (!cliente || cliente.contrasena !== oldPassword) {
      return { success: false, error: 'Contraseña actual incorrecta' };
    }

    // Actualizar contraseña
    const { error } = await supabase
      .from(DB_TABLES.CLIENTES)
      .update({ contrasena: newPassword })
      .eq('id', clienteId);

    if (error) {
      return { success: false, error: 'Error al cambiar contraseña' };
    }

    await registrarLog(clienteId.toString(), 'Contraseña cambiada', 'Móvil');

    return { success: true, error: null };
  } catch (error) {
    console.error('Error en changeClientePassword:', error);
    return { success: false, error: 'Error al cambiar contraseña' };
  }
};

// ==================== HISTORIAL Y ESTADÍSTICAS ====================

/**
 * Obtener historial de pedidos del cliente
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getClienteOrders = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PEDIDOS_WEB)
      .select(`
        *,
        detallepedidoweb (
          *,
          productos (*)
        )
      `)
      .eq('clienteid', clienteId)
      .order('fecha', { ascending: false });

    if (error) {
      console.error('Error al obtener pedidos:', error);
      return { success: false, data: null, error: 'Error al cargar pedidos' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getClienteOrders:', error);
    return { success: false, data: null, error: 'Error al obtener historial' };
  }
};

/**
 * Obtener reservas del cliente
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getClienteReservations = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select(`
        *,
        mesas (*)
      `)
      .eq('clienteid', clienteId)
      .order('fecha', { ascending: false });

    if (error) {
      console.error('Error al obtener reservas:', error);
      return { success: false, data: null, error: 'Error al cargar reservas' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getClienteReservations:', error);
    return { success: false, data: null, error: 'Error al obtener reservas' };
  }
};

/**
 * Obtener notificaciones del cliente
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getClienteNotifications = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.NOTIFICACIONES)
      .select('*')
      .eq('usuarioid', clienteId.toString())
      .order('fecha', { ascending: false })
      .limit(50);

    if (error) {
      return { success: false, data: null, error: 'Error al cargar notificaciones' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getClienteNotifications:', error);
    return { success: false, data: null, error: 'Error al obtener notificaciones' };
  }
};

/**
 * Marcar notificación como leída
 * @param {number} notificationId - ID de la notificación
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const markNotificationAsRead = async (notificationId) => {
  try {
    const { error } = await supabase
      .from(DB_TABLES.NOTIFICACIONES)
      .update({ estado: false })
      .eq('id', notificationId);

    if (error) {
      return { success: false, error: 'Error al marcar notificación' };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error('Error en markNotificationAsRead:', error);
    return { success: false, error: 'Error al actualizar notificación' };
  }
};

// ==================== UTILIDADES ====================

/**
 * Registrar actividad en el log de usuario
 * @param {string} usuarioId - ID del usuario
 * @param {string} accion - Descripción de la acción
 * @param {string} plataforma - Plataforma (Móvil, Web, etc.)
 */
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
 * Verificar disponibilidad de teléfono
 * @param {string} telefono - Teléfono a verificar
 * @returns {Promise<{available: boolean}>}
 */
export const checkTelefonoAvailability = async (telefono) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.CLIENTES)
      .select('id')
      .eq('telefono', telefono)
      .single();

    return { available: !data };
  } catch (error) {
    return { available: true };
  }
};

export default {
  loginCliente,
  registerCliente,
  getClienteProfile,
  updateClienteProfile,
  changeClientePassword,
  getClienteOrders,
  getClienteReservations,
  getClienteNotifications,
  markNotificationAsRead,
  checkTelefonoAvailability,
};
