import { api } from './api'
import { portadaLocal } from '../utils/portadas'

export function normalizarProducto(producto) {
  return {
    ...producto,
    autor: producto.autor || '',
    categoria: typeof producto.categoria === 'object'
      ? producto.categoria?.nombre || ''
      : producto.categoria || producto.categoriaNombre || '',
    imagenUrl: producto.imagenUrl || portadaLocal(producto.nombre),
  }
}

export async function obtenerCategoriasCatalogo({ signal } = {}) {
  return api('/categorias', { signal })
}

export async function obtenerProductos({ categoriaId = '', buscar = '', signal } = {}) {
  const parametros = new URLSearchParams()
  if (categoriaId) parametros.set('categoriaId', categoriaId)
  if (buscar.trim()) parametros.set('buscar', buscar.trim())
  const ruta = `/productos${parametros.size ? `?${parametros}` : ''}`
  const productos = await api(ruta, { signal })
  return productos.map(normalizarProducto)
}

export async function obtenerProducto(id, { signal } = {}) {
  const producto = await api(`/productos/${id}`, { signal })
  return producto ? normalizarProducto(producto) : null
}
