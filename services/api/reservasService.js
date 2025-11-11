import { supabase, DB_TABLES } from '../../config/supabase';

/**
 * Servicio para gestionar reservas y mesas en Supabase
 */

// ==================== MESAS ====================

/**
 * Obtener todas las mesas activas
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getAllMesas = async () => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.MESAS)
      .select('*')
      .eq('estado', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error('Error al obtener mesas:', error);
      return { success: false, data: null, error: 'Error al cargar mesas' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getAllMesas:', error);
    return { success: false, data: null, error: 'Error al obtener mesas' };
  }
};

/**
 * Obtener mesa por ID
 * @param {number} mesaId - ID de la mesa
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getMesaById = async (mesaId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.MESAS)
      .select('*')
      .eq('id', mesaId)
      .single();

    if (error) {
      return { success: false, data: null, error: 'Mesa no encontrada' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en getMesaById:', error);
    return { success: false, data: null, error: 'Error al obtener mesa' };
  }
};

/**
 * Obtener mesas disponibles para una fecha y hora
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @param {string} horaInicio - Hora inicio en formato HH:MM
 * @param {string} horaFin - Hora fin en formato HH:MM
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getMesasDisponibles = async (fecha, horaInicio, horaFin) => {
  try {
    // Obtener todas las mesas activas
    const { data: todasMesas, error: mesasError } = await supabase
      .from(DB_TABLES.MESAS)
      .select('*')
      .eq('estado', true);

    if (mesasError) {
      return { success: false, data: null, error: 'Error al cargar mesas' };
    }

    // Obtener reservas para esa fecha que se superpongan con el horario
    const { data: reservas, error: reservasError } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select('mesaid')
      .eq('fecha', fecha)
      .eq('estado', true)
      .or(`and(horainicio.lte.${horaFin},horafin.gte.${horaInicio})`);

    if (reservasError) {
      console.error('Error al obtener reservas:', reservasError);
      // Si hay error, devolvemos todas las mesas
      return { success: true, data: todasMesas || [], error: null };
    }

    // IDs de mesas reservadas
    const mesasReservadas = reservas?.map(r => r.mesaid) || [];

    // Filtrar mesas disponibles
    const mesasDisponibles = todasMesas?.filter(m => !mesasReservadas.includes(m.id)) || [];

    return { success: true, data: mesasDisponibles, error: null };
  } catch (error) {
    console.error('Error en getMesasDisponibles:', error);
    return { success: false, data: null, error: 'Error al verificar disponibilidad' };
  }
};

// ==================== RESERVAS ====================

/**
 * Crear una nueva reserva
 * @param {object} reservaData - Datos de la reserva
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const crearReserva = async (reservaData) => {
  try {
    // Validar datos requeridos
    if (!reservaData.mesaid || !reservaData.fecha || !reservaData.horainicio || !reservaData.horafin) {
      return { success: false, data: null, error: 'Datos incompletos de la reserva' };
    }

    // Verificar disponibilidad de la mesa
    const { data: disponibles } = await getMesasDisponibles(
      reservaData.fecha,
      reservaData.horainicio,
      reservaData.horafin
    );

    const mesaDisponible = disponibles?.find(m => m.id === reservaData.mesaid);
    if (!mesaDisponible) {
      return { success: false, data: null, error: 'La mesa no está disponible en ese horario' };
    }

    // Crear reserva
    const { data, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .insert([{
        mesaid: reservaData.mesaid,
        fecha: reservaData.fecha,
        horainicio: reservaData.horainicio,
        horafin: reservaData.horafin,
        nombrecliente: reservaData.nombrecliente,
        telefonocliente: reservaData.telefonocliente,
        clienteid: reservaData.clienteid || null,
        estado: true,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error al crear reserva:', error);
      return { success: false, data: null, error: 'Error al crear reserva' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en crearReserva:', error);
    return { success: false, data: null, error: 'Error al procesar reserva' };
  }
};

/**
 * Obtener reservas de un cliente
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getReservasByCliente = async (clienteId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select(`
        *,
        mesas (
          nombre,
          capacidad,
          imagenpath
        )
      `)
      .eq('clienteid', clienteId)
      .order('fecha', { ascending: false })
      .order('horainicio', { ascending: false });

    if (error) {
      console.error('Error al obtener reservas:', error);
      return { success: false, data: null, error: 'Error al cargar reservas' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getReservasByCliente:', error);
    return { success: false, data: null, error: 'Error al obtener reservas' };
  }
};

/**
 * Obtener reservas activas (futuras o del día actual)
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getReservasActivas = async (clienteId) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select(`
        *,
        mesas (
          nombre,
          capacidad,
          imagenpath
        )
      `)
      .eq('clienteid', clienteId)
      .eq('estado', true)
      .gte('fecha', today)
      .order('fecha', { ascending: true })
      .order('horainicio', { ascending: true });

    if (error) {
      console.error('Error al obtener reservas activas:', error);
      return { success: false, data: null, error: 'Error al cargar reservas' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getReservasActivas:', error);
    return { success: false, data: null, error: 'Error al obtener reservas' };
  }
};

/**
 * Obtener historial de reservas (pasadas)
 * @param {number} clienteId - ID del cliente
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getHistorialReservas = async (clienteId) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select(`
        *,
        mesas (
          nombre,
          capacidad,
          imagenpath
        )
      `)
      .eq('clienteid', clienteId)
      .lt('fecha', today)
      .order('fecha', { ascending: false })
      .order('horainicio', { ascending: false });

    if (error) {
      console.error('Error al obtener historial:', error);
      return { success: false, data: null, error: 'Error al cargar historial' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getHistorialReservas:', error);
    return { success: false, data: null, error: 'Error al obtener historial' };
  }
};

/**
 * Obtener una reserva específica por ID
 * @param {number} reservaId - ID de la reserva
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getReservaById = async (reservaId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select(`
        *,
        mesas (
          nombre,
          capacidad,
          imagenpath,
          notas
        )
      `)
      .eq('id', reservaId)
      .single();

    if (error) {
      return { success: false, data: null, error: 'Reserva no encontrada' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en getReservaById:', error);
    return { success: false, data: null, error: 'Error al obtener reserva' };
  }
};

/**
 * Cancelar una reserva
 * @param {number} reservaId - ID de la reserva
 * @param {number} clienteId - ID del cliente (para validación)
 * @returns {Promise<{success: boolean, error: string|null}>}
 */
export const cancelarReserva = async (reservaId, clienteId) => {
  try {
    // Verificar que la reserva pertenece al cliente
    const { data: reserva } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select('clienteid, fecha, estado')
      .eq('id', reservaId)
      .single();

    if (!reserva || reserva.clienteid !== clienteId) {
      return { success: false, error: 'Reserva no encontrada' };
    }

    if (!reserva.estado) {
      return { success: false, error: 'La reserva ya está cancelada' };
    }

    // Verificar que la reserva es futura (no se puede cancelar si ya pasó)
    const today = new Date().toISOString().split('T')[0];
    if (reserva.fecha < today) {
      return { success: false, error: 'No se puede cancelar una reserva pasada' };
    }

    // Cancelar reserva
    const { error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .update({ estado: false })
      .eq('id', reservaId);

    if (error) {
      return { success: false, error: 'Error al cancelar reserva' };
    }

    return { success: true, error: null };
  } catch (error) {
    console.error('Error en cancelarReserva:', error);
    return { success: false, error: 'Error al cancelar reserva' };
  }
};

/**
 * Actualizar una reserva existente
 * @param {number} reservaId - ID de la reserva
 * @param {object} updates - Datos a actualizar
 * @param {number} clienteId - ID del cliente (validación)
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const updateReserva = async (reservaId, updates, clienteId) => {
  try {
    // Verificar que la reserva pertenece al cliente
    const { data: reserva } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select('clienteid, fecha')
      .eq('id', reservaId)
      .single();

    if (!reserva || reserva.clienteid !== clienteId) {
      return { success: false, data: null, error: 'Reserva no encontrada' };
    }

    // Verificar que la reserva es futura
    const today = new Date().toISOString().split('T')[0];
    if (reserva.fecha < today) {
      return { success: false, data: null, error: 'No se puede modificar una reserva pasada' };
    }

    // Si se cambia mesa/horario, verificar disponibilidad
    if (updates.mesaid || updates.horainicio || updates.horafin) {
      const fechaCheck = updates.fecha || reserva.fecha;
      const { data: disponibles } = await getMesasDisponibles(
        fechaCheck,
        updates.horainicio || reserva.horainicio,
        updates.horafin || reserva.horafin
      );

      const mesaId = updates.mesaid || reserva.mesaid;
      const mesaDisponible = disponibles?.find(m => m.id === mesaId);
      
      if (!mesaDisponible) {
        return { success: false, data: null, error: 'La mesa no está disponible en ese horario' };
      }
    }

    // Actualizar reserva
    const { data, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .update(updates)
      .eq('id', reservaId)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar reserva:', error);
      return { success: false, data: null, error: 'Error al actualizar reserva' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en updateReserva:', error);
    return { success: false, data: null, error: 'Error al actualizar reserva' };
  }
};

/**
 * Obtener horarios disponibles para una mesa en una fecha
 * @param {number} mesaId - ID de la mesa
 * @param {string} fecha - Fecha en formato YYYY-MM-DD
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getHorariosDisponibles = async (mesaId, fecha) => {
  try {
    // Obtener reservas de esa mesa en esa fecha
    const { data: reservas, error } = await supabase
      .from(DB_TABLES.RESERVAS)
      .select('horainicio, horafin')
      .eq('mesaid', mesaId)
      .eq('fecha', fecha)
      .eq('estado', true)
      .order('horainicio', { ascending: true });

    if (error) {
      console.error('Error al obtener horarios:', error);
      return { success: false, data: null, error: 'Error al verificar disponibilidad' };
    }

    // Generar horarios disponibles (ejemplo: de 10:00 a 22:00, cada 2 horas)
    const horariosBase = [
      { inicio: '10:00', fin: '12:00' },
      { inicio: '12:00', fin: '14:00' },
      { inicio: '14:00', fin: '16:00' },
      { inicio: '16:00', fin: '18:00' },
      { inicio: '18:00', fin: '20:00' },
      { inicio: '20:00', fin: '22:00' },
    ];

    // Filtrar horarios ocupados
    const horariosDisponibles = horariosBase.filter(horario => {
      return !reservas?.some(reserva => {
        // Verificar si hay superposición
        return (
          (horario.inicio >= reserva.horainicio && horario.inicio < reserva.horafin) ||
          (horario.fin > reserva.horainicio && horario.fin <= reserva.horafin) ||
          (horario.inicio <= reserva.horainicio && horario.fin >= reserva.horafin)
        );
      });
    });

    return { success: true, data: horariosDisponibles, error: null };
  } catch (error) {
    console.error('Error en getHorariosDisponibles:', error);
    return { success: false, data: null, error: 'Error al obtener horarios' };
  }
};

export default {
  getAllMesas,
  getMesaById,
  getMesasDisponibles,
  crearReserva,
  getReservasByCliente,
  getReservasActivas,
  getHistorialReservas,
  getReservaById,
  cancelarReserva,
  updateReserva,
  getHorariosDisponibles,
};
