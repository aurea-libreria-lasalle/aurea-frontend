import { useState } from 'react'
import { CarritoContext } from './CarritoContext'

export function CarritoProvider({ children }) {
  const [items, setItems] = useState([])
  const [mensaje, setMensaje] = useState('')

  function agregar(producto, cantidad = 1) {
    if (!producto || producto.stock < 1) return
    setItems((actuales) => {
      const existente = actuales.find((item) => item.producto.id === producto.id)
      const nuevaCantidad = Math.min(
        producto.stock,
        (existente?.cantidad || 0) + cantidad,
      )
      return existente
        ? actuales.map((item) =>
            item.producto.id === producto.id
              ? { ...item, cantidad: nuevaCantidad }
              : item,
          )
        : [...actuales, { producto, cantidad: nuevaCantidad }]
    })
    setMensaje(`${producto.nombre} se agregó al carrito.`)
  }

  function cambiarCantidad(id, cantidad) {
    setItems((actuales) =>
      actuales.map((item) =>
        item.producto.id === id
          ? { ...item, cantidad: Math.max(1, Math.min(item.producto.stock, cantidad)) }
          : item,
      ),
    )
  }
  function eliminar(id) {
    setItems((actuales) => actuales.filter((item) => item.producto.id !== id))
  }
  const cantidadTotal = items.reduce((total, item) => total + item.cantidad, 0)
  const subtotal = items.reduce(
    (total, item) => total + item.producto.precio * item.cantidad,
    0,
  )
  return (
    <CarritoContext.Provider
      value={{
        items,
        mensaje,
        setMensaje,
        agregar,
        cambiarCantidad,
        eliminar,
        cantidadTotal,
        subtotal,
      }}
    >
      {children}
    </CarritoContext.Provider>
  )
}
