import { useContext } from 'react'
import { Link } from 'react-router-dom'
import PortadaLibro from '../components/PortadaLibro'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { CarritoContext } from '../context/CarritoContext'
import { formatoMoneda } from '../utils/formatoMoneda'
import { modoDemostracion } from '../services/api'

function CarritoPage() {
  const {
    articulos, subtotal, costoEnvio, total, cargandoCarrito, errorCarrito,
    recargarCarrito, cambiarCantidad, eliminar,
  } = useContext(CarritoContext)

  if (cargandoCarrito && !articulos.length) {
    return <div className="page-container"><Loader texto="Cargando carrito…" /></div>
  }
  if (errorCarrito && !articulos.length) {
    return <div className="page-container"><MensajeError mensaje={errorCarrito} onReintentar={recargarCarrito} /></div>
  }
  if (!articulos.length)
    return (
      <div className="page-container empty-cart">
        <p className="eyebrow">Tu selección</p>
        <h1>Tu carrito está vacío</h1>
        <p>Cada estante empieza con un libro.</p>
        <Link className="button button-primary" to="/catalogo">
          Explorar catálogo
        </Link>
      </div>
    )
  return (
    <div className="page-container cart-page">
      <p className="eyebrow">Tu selección</p>
      <h1>Carrito</h1>
      {modoDemostracion && (
        <p className="demo-note">
          Vista de demostración · El pedido y el cobro requieren la API del equipo.
        </p>
      )}
      {errorCarrito && <p className="form-error" role="alert">{errorCarrito}</p>}
      <div className="cart-grid">
        <div className="cart-items">
          {articulos.map(({ producto, cantidad, subtotalLinea }) => (
            <article className="cart-item" key={producto.id}>
              <Link to={`/catalogo/${producto.id}`} className="cart-cover">
                <PortadaLibro libro={producto} />
              </Link>
              <div className="cart-item-details">
                <h2>
                  <Link to={`/catalogo/${producto.id}`}>{producto.nombre}</Link>
                </h2>
                <p>
                  {producto.autor && `${producto.autor} · `}{formatoMoneda(producto.precio)} c/u
                </p>
                <button
                  className="text-button"
                  type="button"
                  disabled={cargandoCarrito}
                  onClick={() => eliminar(producto.id)}
                >
                  Eliminar
                </button>
                <div className="quantity-control">
                  <button
                    type="button"
                    disabled={cargandoCarrito || cantidad <= 1}
                    onClick={() => cambiarCantidad(producto.id, cantidad - 1)}
                    aria-label={`Quitar un ejemplar de ${producto.nombre}`}
                  >
                    −
                  </button>
                  <span>{cantidad}</span>
                  <button
                    type="button"
                    disabled={cargandoCarrito || cantidad >= producto.stock}
                    onClick={() => cambiarCantidad(producto.id, cantidad + 1)}
                    aria-label={`Agregar un ejemplar de ${producto.nombre}`}
                  >
                    +
                  </button>
                </div>
              </div>
              <strong className="line-price">
                {modoDemostracion
                  ? formatoMoneda(producto.precio * cantidad)
                  : subtotalLinea == null ? '—' : formatoMoneda(subtotalLinea)}
              </strong>
            </article>
          ))}
        </div>
        <aside className="summary-card">
          <p className="eyebrow">Resumen</p>
          <div>
            <span>Subtotal</span>
            <strong>{formatoMoneda(subtotal)}</strong>
          </div>
          <div>
            <span>Envío</span>
            <strong>{formatoMoneda(costoEnvio)}</strong>
          </div>
          {modoDemostracion && subtotal < 999 && (
            <p>
              Te faltan {formatoMoneda(999 - subtotal)} para envío gratis (desde $999.00).
            </p>
          )}
          <div className="total-line">
            <span>Total estimado</span>
            <strong>{formatoMoneda(total)}</strong>
          </div>
          <Link className="button button-primary" to="/checkout">
            Continuar al pago
          </Link>
          <Link className="continue-link" to="/catalogo">
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  )
}
export default CarritoPage
