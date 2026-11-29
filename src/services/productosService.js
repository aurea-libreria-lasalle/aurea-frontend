import { api, modoDemostracion } from './api'
import { librosDemo } from '../data/librosDemo'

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
  if (modoDemostracion) {
    return [...new Set(librosDemo.map((libro) => libro.categoria))]
      .map((nombre) => ({ id: nombre, nombre }))
  }
  return api('/categorias', { signal })
}

export async function obtenerProductos({ categoriaId = '', buscar = '', signal } = {}) {
  if (modoDemostracion) {
    return librosDemo.filter((libro) =>
      (!categoriaId || libro.categoria === categoriaId) &&
      `${libro.nombre} ${libro.autor}`.toLocaleLowerCase('es')
        .includes(buscar.toLocaleLowerCase('es').trim()),
    )
  }

  const parametros = new URLSearchParams()
  if (categoriaId) parametros.set('categoriaId', categoriaId)
  if (buscar.trim()) parametros.set('buscar', buscar.trim())
  const ruta = `/productos${parametros.size ? `?${parametros}` : ''}`
  const productos = await api(ruta, { signal })
  return productos.map(normalizarProducto)
}

export async function obtenerProducto(id, { signal } = {}) {
  if (modoDemostracion) return librosDemo.find((libro) => libro.id === Number(id)) || null
  const producto = await api(`/productos/${id}`, { signal })
  return producto ? normalizarProducto(producto) : null
}
