import { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PortadaLibro from '../components/PortadaLibro'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { CarritoContext } from '../context/CarritoContext'
import { obtenerProducto } from '../services/productosService'
import { formatoMoneda } from '../utils/formatoMoneda'

function ProductoPage() {
  const { id } = useParams()
  const [producto, setProducto] = useState(null)
  const [cantidad, setCantidad] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)
  const { agregar, mensaje, setMensaje, errorCarrito } = useContext(CarritoContext)

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarProducto() {
      try {
        const dato = await obtenerProducto(id, { signal: controlador.signal })
        setProducto(dato)
        setError(null)
      } catch (fallo) {
        if (fallo.name !== 'AbortError') setError(fallo.message)
      } finally {
        if (!controlador.signal.aborted) setCargando(false)
      }
    }

    cargarProducto()
    return () => controlador.abort()
  }, [id, intento])

  if (cargando)
    return (
      <div className="page-container">
        <Loader texto="Cargando libro…" />
      </div>
    )
  if (error)
    return (
      <div className="page-container">
        <MensajeError
          mensaje={error}
          onReintentar={() => {
            setCargando(true)
            setIntento((n) => n + 1)
          }}
        />
      </div>
    )
  if (!producto)
    return (
      <div className="page-container state-box">
        <h1>Libro no encontrado</h1>
        <Link className="button button-outline" to="/catalogo">
          Volver al catálogo
        </Link>
      </div>
    )
  return (
    <div className="page-container detail-page">
      <p className="breadcrumbs">
        <Link to="/catalogo">Catálogo</Link> / {producto.categoria} / {producto.nombre}
      </p>
      <div className="detail-grid">
        <PortadaLibro libro={producto} grande />
        <div className="detail-info">
          {producto.autor && <p className="eyebrow">{producto.autor}</p>}
          <p className="eyebrow muted">{producto.categoria}</p>
          <h1>{producto.nombre}</h1>
          <p className="price">{formatoMoneda(producto.precio)}</p>
          <p className="stock-text">
            {producto.stock > 0
              ? `Disponible · quedan ${producto.stock} ejemplares`
              : 'Agotado'}
          </p>
          <p className="description">{producto.descripcion}</p>
          <label className="quantity-label">Cantidad</label>
          <div className="quantity-control">
            <button
              type="button"
              disabled={cantidad <= 1}
              onClick={() => setCantidad(cantidad - 1)}
              aria-label="Disminuir cantidad"
            >
              −
            </button>
            <span>{cantidad}</span>
            <button
              type="button"
              disabled={cantidad >= producto.stock}
              onClick={() => setCantidad(cantidad + 1)}
              aria-label="Aumentar cantidad"
            >
              +
            </button>
          </div>
          <button
            className="button button-primary detail-button"
            type="button"
            disabled={producto.stock === 0}
            onClick={() => agregar(producto, cantidad)}
          >
            {producto.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
          </button>
          {mensaje && (
            <p className="success-inline" role="status">
              {mensaje}{' '}
              <button type="button" onClick={() => setMensaje('')}>
                Cerrar
              </button>
            </p>
          )}
          {errorCarrito && <p className="form-error" role="alert">{errorCarrito}</p>}
        </div>
      </div>
    </div>
  )
}
export default ProductoPage
