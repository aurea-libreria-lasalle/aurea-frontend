import { api, modoDemostracion } from './api'

export function normalizarProducto(producto) {
  return {
    ...producto,
    autor: producto.autor || '',
    categoria: typeof producto.categoria === 'object'
      ? producto.categoria?.nombre || ''
      : producto.categoria || producto.categoriaNombre || '',
  }
}

export async function obtenerCategoriasCatalogo({ signal } = {}) {
  if (modoDemostracion) return []
  return api('/categorias', { signal })
}

export async function obtenerProductos({ categoriaId = '', buscar = '', signal } = {}) {
  if (modoDemostracion) return []

  const parametros = new URLSearchParams()
  if (categoriaId) parametros.set('categoriaId', categoriaId)
  if (buscar.trim()) parametros.set('buscar', buscar.trim())
  const ruta = `/productos${parametros.size ? `?${parametros}` : ''}`
  const productos = await api(ruta, { signal })
  return productos.map(normalizarProducto)
}

export async function obtenerProducto(id, { signal } = {}) {
  if (modoDemostracion) return null
  const producto = await api(`/productos/${id}`, { signal })
  return producto ? normalizarProducto(producto) : null
}
