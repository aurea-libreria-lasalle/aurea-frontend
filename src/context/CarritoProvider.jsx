import { useState } from 'react'
import { CarritoContext } from './CarritoContext'

export function CarritoProvider({ children }) {
  const [articulos, setArticulos] = useState([])
  const [mensaje, setMensaje] = useState('')

  function agregar(producto, cantidad = 1) {
    if (!producto || producto.stock < 1) return
    setArticulos((actuales) => {
      const existente = actuales.find((articulo) => articulo.producto.id === producto.id)
      const nuevaCantidad = Math.min(
        producto.stock,
        (existente?.cantidad || 0) + cantidad,
      )
      return existente
        ? actuales.map((articulo) =>
            articulo.producto.id === producto.id
              ? { ...articulo, cantidad: nuevaCantidad }
              : articulo,
          )
        : [...actuales, { producto, cantidad: nuevaCantidad }]
    })
    setMensaje(`${producto.nombre} se agregó al carrito.`)
  }

  function cambiarCantidad(id, cantidad) {
    setArticulos((actuales) =>
      actuales.map((articulo) =>
        articulo.producto.id === id
          ? { ...articulo, cantidad: Math.max(1, Math.min(articulo.producto.stock, cantidad)) }
          : articulo,
      ),
    )
  }
  function eliminar(id) {
    setArticulos((actuales) => actuales.filter((articulo) => articulo.producto.id !== id))
  }
  const cantidadTotal = articulos.reduce((total, articulo) => total + articulo.cantidad, 0)
  const subtotal = articulos.reduce(
    (total, articulo) => total + articulo.producto.precio * articulo.cantidad,
    0,
  )
  return (
    <CarritoContext.Provider
      value={{
        articulos,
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
