import { api, isDemo } from './api'
import { librosDemo } from '../data/librosDemo'

export async function obtenerProductos({ signal } = {}) {
  return isDemo ? librosDemo : api('/productos', { signal })
}
export async function obtenerProducto(id, { signal } = {}) {
  return isDemo
    ? librosDemo.find((libro) => libro.id === Number(id)) || null
    : api(`/productos/${id}`, { signal })
}
