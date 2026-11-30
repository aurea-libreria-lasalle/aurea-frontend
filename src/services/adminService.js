import { api } from './api'

export const obtenerResumen = () => api('/admin/resumen')
export const obtenerCategorias = () => api('/categorias')
export const crearCategoria = (datos) => api('/categorias', { method: 'POST', body: JSON.stringify(datos) })
export const actualizarCategoria = (id, datos) =>
  api(`/categorias/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
export const desactivarCategoria = (id) => api(`/categorias/${id}`, { method: 'DELETE' })

export const crearProducto = (datos) => api('/productos', { method: 'POST', body: JSON.stringify(datos) })
export const actualizarProducto = (id, datos) => api(`/productos/${id}`, { method: 'PUT', body: JSON.stringify(datos) })
export const desactivarProducto = (id) => api(`/productos/${id}`, { method: 'DELETE' })

export const obtenerPedidosAdmin = (estado = '') => api(`/admin/pedidos${estado ? `?estado=${encodeURIComponent(estado)}` : ''}`)
export const cambiarEstadoPedido = (id, estado) =>
  api(`/admin/pedidos/${id}/estado`, { method: 'PUT', body: JSON.stringify({ estado }) })
