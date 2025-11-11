import { supabase, DB_TABLES } from '../../config/supabase';

/**
 * Servicio para gestionar productos, categorías y promociones en Supabase
 */

// ==================== PRODUCTOS ====================

/**
 * Obtener todos los productos activos
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getAllProductos = async () => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PRODUCTOS)
      .select(`
        *,
        categorias (
          id,
          nombre
        )
      `)
      .eq('estado', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error('Error al obtener productos:', error);
      return { success: false, data: null, error: 'Error al cargar productos' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getAllProductos:', error);
    return { success: false, data: null, error: 'Error al obtener productos' };
  }
};

/**
 * Obtener productos por categoría
 * @param {number} categoriaId - ID de la categoría
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getProductosByCategoria = async (categoriaId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PRODUCTOS)
      .select(`
        *,
        categorias (
          id,
          nombre
        )
      `)
      .eq('categoriaid', categoriaId)
      .eq('estado', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error('Error al obtener productos por categoría:', error);
      return { success: false, data: null, error: 'Error al cargar productos' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getProductosByCategoria:', error);
    return { success: false, data: null, error: 'Error al obtener productos' };
  }
};

/**
 * Obtener un producto específico por ID
 * @param {number} productoId - ID del producto
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getProductoById = async (productoId) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PRODUCTOS)
      .select(`
        *,
        categorias (
          id,
          nombre
        )
      `)
      .eq('id', productoId)
      .single();

    if (error) {
      return { success: false, data: null, error: 'Producto no encontrado' };
    }

    return { success: true, data, error: null };
  } catch (error) {
    console.error('Error en getProductoById:', error);
    return { success: false, data: null, error: 'Error al obtener producto' };
  }
};

/**
 * Buscar productos por nombre
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const searchProductos = async (searchTerm) => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.PRODUCTOS)
      .select(`
        *,
        categorias (
          id,
          nombre
        )
      `)
      .ilike('nombre', `%${searchTerm}%`)
      .eq('estado', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error('Error al buscar productos:', error);
      return { success: false, data: null, error: 'Error al buscar productos' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en searchProductos:', error);
    return { success: false, data: null, error: 'Error al buscar productos' };
  }
};

// ==================== CATEGORÍAS ====================

/**
 * Obtener todas las categorías activas
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getAllCategorias = async () => {
  try {
    const { data, error } = await supabase
      .from(DB_TABLES.CATEGORIAS)
      .select('*')
      .eq('estado', true)
      .order('nombre', { ascending: true });

    if (error) {
      console.error('Error al obtener categorías:', error);
      return { success: false, data: null, error: 'Error al cargar categorías' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getAllCategorias:', error);
    return { success: false, data: null, error: 'Error al obtener categorías' };
  }
};

/**
 * Obtener productos agrupados por categoría
 * @returns {Promise<{success: boolean, data: object|null, error: string|null}>}
 */
export const getProductosPorCategoria = async () => {
  try {
    // Obtener categorías
    const { data: categorias, error: catError } = await supabase
      .from(DB_TABLES.CATEGORIAS)
      .select('*')
      .eq('estado', true)
      .order('nombre', { ascending: true });

    if (catError) {
      return { success: false, data: null, error: 'Error al cargar categorías' };
    }

    // Obtener productos
    const { data: productos, error: prodError } = await supabase
      .from(DB_TABLES.PRODUCTOS)
      .select('*')
      .eq('estado', true);

    if (prodError) {
      return { success: false, data: null, error: 'Error al cargar productos' };
    }

    // Agrupar productos por categoría
    const grouped = {};
    categorias.forEach(cat => {
      grouped[cat.nombre] = productos.filter(p => p.categoriaid === cat.id);
    });

    return { success: true, data: grouped, error: null };
  } catch (error) {
    console.error('Error en getProductosPorCategoria:', error);
    return { success: false, data: null, error: 'Error al obtener datos' };
  }
};

// ==================== PROMOCIONES ====================

/**
 * Obtener promociones activas
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getPromocionesActivas = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from(DB_TABLES.PROMOCIONES)
      .select(`
        *,
        promocionproducto (
          *,
          productos (*)
        )
      `)
      .eq('estado', true)
      .lte('fechainicio', today)
      .gte('fechafin', today);

    if (error) {
      console.error('Error al obtener promociones:', error);
      return { success: false, data: null, error: 'Error al cargar promociones' };
    }

    return { success: true, data: data || [], error: null };
  } catch (error) {
    console.error('Error en getPromocionesActivas:', error);
    return { success: false, data: null, error: 'Error al obtener promociones' };
  }
};

/**
 * Verificar si un producto tiene promoción activa
 * @param {number} productoId - ID del producto
 * @returns {Promise<{hasPromotion: boolean, promotion: object|null}>}
 */
export const checkProductoPromocion = async (productoId) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from(DB_TABLES.PROMOCION_PRODUCTO)
      .select(`
        *,
        promociones (*)
      `)
      .eq('productoid', productoId)
      .eq('promociones.estado', true)
      .lte('promociones.fechainicio', today)
      .gte('promociones.fechafin', today)
      .limit(1);

    if (error || !data || data.length === 0) {
      return { hasPromotion: false, promotion: null };
    }

    return { hasPromotion: true, promotion: data[0].promociones };
  } catch (error) {
    console.error('Error en checkProductoPromocion:', error);
    return { hasPromotion: false, promotion: null };
  }
};

/**
 * Obtener productos con promociones
 * @returns {Promise<{success: boolean, data: array|null, error: string|null}>}
 */
export const getProductosConPromocion = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Obtener promociones activas con productos
    const { data, error } = await supabase
      .from(DB_TABLES.PROMOCIONES)
      .select(`
        *,
        promocionproducto (
          *,
          productos (
            *,
            categorias (*)
          )
        )
      `)
      .eq('estado', true)
      .lte('fechainicio', today)
      .gte('fechafin', today);

    if (error) {
      console.error('Error al obtener productos con promoción:', error);
      return { success: false, data: null, error: 'Error al cargar ofertas' };
    }

    // Aplanar la estructura para obtener lista de productos con descuento
    const productosConDescuento = [];
    data?.forEach(promo => {
      promo.promocionproducto?.forEach(pp => {
        if (pp.productos) {
          productosConDescuento.push({
            ...pp.productos,
            promocion: {
              id: promo.id,
              nombre: promo.nombre,
              descripcion: promo.descripcion,
              descuento: promo.descuentoporcentaje,
              precioOriginal: pp.productos.precio,
              precioConDescuento: (pp.productos.precio * (1 - promo.descuentoporcentaje / 100)).toFixed(2),
            },
          });
        }
      });
    });

    return { success: true, data: productosConDescuento, error: null };
  } catch (error) {
    console.error('Error en getProductosConPromocion:', error);
    return { success: false, data: null, error: 'Error al obtener ofertas' };
  }
};

/**
 * Calcular precio con promoción si aplica
 * @param {number} productoId - ID del producto
 * @param {number} precioBase - Precio base del producto
 * @returns {Promise<{precioFinal: number, descuento: number|null}>}
 */
export const calcularPrecioConPromocion = async (productoId, precioBase) => {
  try {
    const { hasPromotion, promotion } = await checkProductoPromocion(productoId);

    if (!hasPromotion || !promotion) {
      return { precioFinal: precioBase, descuento: null };
    }

    const descuento = promotion.descuentoporcentaje || 0;
    const precioFinal = precioBase * (1 - descuento / 100);

    return { 
      precioFinal: parseFloat(precioFinal.toFixed(2)), 
      descuento 
    };
  } catch (error) {
    console.error('Error en calcularPrecioConPromocion:', error);
    return { precioFinal: precioBase, descuento: null };
  }
};

export default {
  getAllProductos,
  getProductosByCategoria,
  getProductoById,
  searchProductos,
  getAllCategorias,
  getProductosPorCategoria,
  getPromocionesActivas,
  checkProductoPromocion,
  getProductosConPromocion,
  calcularPrecioConPromocion,
};
