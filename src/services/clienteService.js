import { api } from './api'

export const obtenerPerfil = () => api('/auth/perfil')
export const guardarPerfil = (datos) =>
  api('/auth/perfil', { method: 'PUT', body: JSON.stringify(datos) })

export const obtenerDirecciones = () => api('/direcciones')
export const crearDireccion = (datos) =>
  api('/direcciones', { method: 'POST', body: JSON.stringify(datos) })
export const actualizarDireccion = (id, datos) =>
  api(`/direcciones/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
export const eliminarDireccion = (id) => api(`/direcciones/${id}`, { method: 'DELETE' })

export const obtenerPedidos = () => api('/pedidos')
export const obtenerPedido = (id) => api(`/pedidos/${id}`)
export const crearPedido = (datos) =>
  api('/pedidos', { method: 'POST', body: JSON.stringify(datos) })
export const cancelarPedido = (id) => api(`/pedidos/${id}/cancelar`, { method: 'PUT' })
