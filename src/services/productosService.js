import { api, modoDemostracion } from './api'
import { librosDemo } from '../data/librosDemo'

export async function obtenerProductos({ signal } = {}) {
  return modoDemostracion ? librosDemo : api('/productos', { signal })
}
export async function obtenerProducto(id, { signal } = {}) {
  return modoDemostracion
    ? librosDemo.find((libro) => libro.id === Number(id)) || null
    : api(`/productos/${id}`, { signal })
}
