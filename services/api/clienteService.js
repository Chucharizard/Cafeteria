import { supabase, DB_TABLES } from '../../config/supabase';

/**
 * Servicio para gestionar operaciones de clientes en Supabase
 */

// ==================== AUTENTICACIÓN ====================

/**
 * Login de cliente usando tabla usuarios
 * @param {string} usuario - Usuario (puede ser teléfono, email, username)
 * @param {string} password - Contraseña del cliente
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const loginCliente = async (usuario, password) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.USUARIOS)
      .select('*')
      .eq('usuario', usuario)
      .eq('password', password)
      .eq('estado', true)
      .eq('tipousuario', 4) // 4 = Cliente
      .single();

    if (error) {
      return { success: false, data: null, error: 'Credenciales incorrectas' };
    }

    if (!data) {
      return { success: false, data: null, error: 'Usuario no encontrado' };
    }

    // Registrar login en log de usuario
    await registrarLog(data.usuario, 'Login exitoso - Cliente', 'Móvil');

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en loginCliente:', error);
    return { success: false, data: null, error: 'Error al iniciar sesión' };
  }
};

/**
 * Registro de nuevo cliente usando tabla usuarios
 * @param {object} clienteData - Datos del cliente {usuario, password}
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const registerCliente = async (clienteData) => {
  try {
    // Verificar si el usuario ya existe
    const { data: existingUser } = await supabase
      .from(DB_TABLES.USUARIOS)
      .select('usuario')
      .eq('usuario', clienteData.usuario)
      .single();

    if (existingUser) {
      return { success: false, data: null, error: 'El usuario ya está registrado' };
    }

    // Crear nuevo cliente
    const { data, error } = await supabase
      .from(DB_TABLES.USUARIOS)
      .insert([{
        usuario: clienteData.usuario,
        password: clienteData.password,
        estado: true,
        tipousuario: 4, // 4 = Cliente
      }])
      .select()
      .single();

    if (error) {
      console.error('Error al registrar cliente:', error);
      return { success: false, data: null, error: 'Error al crear cuenta' };
    }

    // Registrar en log
    await registrarLog(data.usuario, 'Registro exitoso - Cliente', 'Móvil');

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en registerCliente:', error);
    return { success: false, data: null, error: 'Error al registrar cliente' };
  }
};

// ==================== PERFIL ====================

/**
 * Obtener perfil completo del cliente
 * @param {string} usuario - Usuario del cliente
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getClienteProfile = async (usuario) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.USUARIOS)
      .select('usuario, estado, tipousuario')
      .eq('usuario', usuario)
      .eq('tipousuario', 4)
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
 * @param {string} usuario - Usuario del cliente
 * @param {object} updates - Datos a actualizar (solo campos permitidos: estado)
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const updateClienteProfile = async (usuario, updates) => {
  try {
    // Filtrar solo campos permitidos para actualizar
    const allowedFields = ['estado'];
    const filteredUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    const { data, error } = await supabase
      .from(DB_TABLES.USUARIOS)
      .update(filteredUpdates)
      .eq('usuario', usuario)
      .eq('tipousuario', 4)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar perfil:', error);
      return { success: false, data: null, error: 'Error al actualizar perfil' };
    }

    await registrarLog(usuario, 'Perfil actualizado', 'Móvil');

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
export const changeClientePassword = async (usuario, oldPassword, newPassword) => {
  try {
    // Verificar contraseña actual
    const { data: cliente } = await supabase
      .from(DB_TABLES.USUARIOS)
      .select('password')
      .eq('usuario', usuario)
      .eq('tipousuario', 4)
      .single();

    if (!cliente || cliente.password !== oldPassword) {
      return { success: false, error: 'Contraseña actual incorrecta' };
    }

    // Actualizar contraseña
    const { error } = await supabase
      .from(DB_TABLES.USUARIOS)
      .update({ password: newPassword })
      .eq('usuario', usuario)
      .eq('tipousuario', 4);

    if (error) {
      return { success: false, error: 'Error al cambiar contraseña' };
    }

    await registrarLog(usuario, 'Contraseña cambiada', 'Móvil');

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
