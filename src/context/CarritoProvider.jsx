import { useContext, useEffect, useState } from 'react'
import { CarritoContext } from './CarritoContext'
import { SesionContext } from './SesionContext'
import { agregarItem, cambiarCantidadItem, eliminarItem, obtenerCarrito } from '../services/carritoService'

const totalesVacios = { subtotal: 0, costoEnvio: 0, total: 0 }

export function CarritoProvider({ children }) {
  const { token } = useContext(SesionContext)
  const [articulos, setArticulos] = useState([])
  const [totales, setTotales] = useState(totalesVacios)
  const [mensaje, setMensaje] = useState('')
  const [errorCarrito, setErrorCarrito] = useState('')
  const [carritoToken, setCarritoToken] = useState(null)
  const [cargandoOperacion, setCargandoOperacion] = useState(false)

  function mostrarCarrito(datos) {
    setArticulos(datos.articulos)
    setTotales({
      subtotal: datos.subtotal,
      costoEnvio: datos.costoEnvio,
      total: datos.total,
    })
  }

  useEffect(() => {
    if (!token) return

    const controlador = new AbortController()
    obtenerCarrito({ signal: controlador.signal })
      .then((datos) => {
        mostrarCarrito(datos)
        setCarritoToken(token)
        setErrorCarrito('')
      })
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') {
          setCarritoToken(token)
          setErrorCarrito(fallo.message)
        }
      })
    return () => controlador.abort()
  }, [token])

  async function recargarCarrito() {
    if (!token) return
    setCargandoOperacion(true)
    try {
      mostrarCarrito(await obtenerCarrito())
      setErrorCarrito('')
    } catch (fallo) {
      setErrorCarrito(fallo.message)
    } finally {
      setCargandoOperacion(false)
    }
  }

  async function ejecutar(accion, aviso = '') {
    if (!token) {
      setErrorCarrito('Inicia sesión para agregar libros al carrito.')
      return
    }
    setCargandoOperacion(true)
    setErrorCarrito('')
    try {
      await accion()
      mostrarCarrito(await obtenerCarrito())
      setMensaje(aviso)
    } catch (fallo) {
      setErrorCarrito(fallo.message)
    } finally {
      setCargandoOperacion(false)
    }
  }

  function agregar(producto, cantidad = 1) {
    if (!producto || producto.stock < 1) return
    ejecutar(() => agregarItem(producto.id, cantidad), `${producto.nombre} se agregó al carrito.`)
  }

  function cambiarCantidad(id, cantidad) {
    const articulo = articulos.find((item) => item.producto.id === id)
    if (!articulo) return
    if (!articulo.id) return setErrorCarrito('No se identificó el artículo del carrito.')
    ejecutar(() => cambiarCantidadItem(articulo.id, cantidad))
  }

  function eliminar(id) {
    const articulo = articulos.find((item) => item.producto.id === id)
    if (!articulo) return
    if (!articulo.id) return setErrorCarrito('No se identificó el artículo del carrito.')
    ejecutar(() => eliminarItem(articulo.id))
  }

  const articulosVisibles = token && carritoToken === token ? articulos : []
  const totalesVisibles = token && carritoToken === token ? totales : totalesVacios
  const cargandoCarrito = Boolean(token) && carritoToken !== token
    ? true : cargandoOperacion
  const cantidadTotal = articulosVisibles.reduce((total, item) => total + item.cantidad, 0)
  const { subtotal, costoEnvio, total } = totalesVisibles

  return (
    <CarritoContext.Provider value={{
      articulos: articulosVisibles, cantidadTotal, subtotal, costoEnvio, total,
      mensaje, setMensaje, errorCarrito, cargandoCarrito, recargarCarrito,
      agregar, cambiarCantidad, eliminar,
    }}>
      {children}
    </CarritoContext.Provider>
  )
}
