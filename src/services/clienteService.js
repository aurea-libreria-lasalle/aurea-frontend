import { api } from './api'

export const obtenerPerfil = ({ signal } = {}) => api('/auth/perfil', { signal })
export const guardarPerfil = (datos) =>
  api('/auth/perfil', { method: 'PUT', body: JSON.stringify(datos) })

export const obtenerDirecciones = ({ signal } = {}) => api('/direcciones', { signal })
export const crearDireccion = (datos) =>
  api('/direcciones', { method: 'POST', body: JSON.stringify(datos) })
export const actualizarDireccion = (id, datos) =>
  api(`/direcciones/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
export const eliminarDireccion = (id) => api(`/direcciones/${id}`, { method: 'DELETE' })

export const obtenerPedidos = ({ signal } = {}) => api('/pedidos', { signal })
export const obtenerPedido = (id, { signal } = {}) => api(`/pedidos/${id}`, { signal })
export const crearPedido = (datos) =>
  api('/pedidos', { method: 'POST', body: JSON.stringify(datos) })
export const cancelarPedido = (id) => api(`/pedidos/${id}/cancelar`, { method: 'PUT' })
