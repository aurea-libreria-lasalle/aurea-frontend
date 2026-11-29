import { api } from './api'
import { normalizarProducto } from './productosService'

// El backend devuelve los importes; React solo los muestra.
export async function obtenerCarrito({ signal } = {}) {
  const carrito = await api('/carrito', { signal })
  const items = carrito.items || carrito.detalles || []

  return {
    articulos: items.map((item) => ({
      id: item.id ?? item.detalleCarritoId,
      cantidad: item.cantidad,
      subtotalLinea: item.subtotal,
      producto: normalizarProducto({
        ...item.producto,
        id: item.producto?.id ?? item.productoId,
        nombre: item.producto?.nombre ?? item.nombreProducto,
        precio: item.producto?.precio ?? item.precioUnitario ?? item.precio,
        stock: item.producto?.stock ?? item.stock,
        imagenUrl: item.producto?.imagenUrl ?? item.imagenUrl,
      }),
    })),
    subtotal: carrito.subtotal,
    costoEnvio: carrito.costoEnvio,
    total: carrito.total,
  }
}

export const agregarItem = (productoId, cantidad) =>
  api('/carrito/items', {
    method: 'POST',
    body: JSON.stringify({ productoId, cantidad }),
  })

export const cambiarCantidadItem = (id, cantidad) =>
  api(`/carrito/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ cantidad }),
  })

export const eliminarItem = (id) => api(`/carrito/items/${id}`, { method: 'DELETE' })
