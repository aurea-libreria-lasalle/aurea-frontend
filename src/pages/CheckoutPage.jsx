import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CarritoContext } from '../context/CarritoContext'
import { modoDemostracion } from '../services/api'
import { crearPedido, obtenerDirecciones } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

function CheckoutPage() {
  const { articulos, subtotal } = useContext(CarritoContext)
  const [direcciones, setDirecciones] = useState([])
  const [direccionId, setDireccionId] = useState('')
  const [metodoPago, setMetodoPago] = useState('')
  const [error, setError] = useState('')
  const navegar = useNavigate()

  useEffect(() => {
    if (modoDemostracion) return
    obtenerDirecciones()
      .then(setDirecciones)
      .catch((fallo) => setError(fallo.message))
  }, [])

  async function confirmar(evento) {
    evento.preventDefault()
    try {
      const pedido = await crearPedido({ direccionId: Number(direccionId), metodoPago })
      navegar(`/mis-pedidos/${pedido.id}`)
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  if (!articulos.length) {
    return (
      <div className="page-container state-box">
        <h1>Tu carrito está vacío</h1>
        <Link className="button button-outline" to="/catalogo">
          Explorar catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="page-container content-page">
      <p className="eyebrow">Último paso</p>
      <h1>Finalizar compra</h1>
      {modoDemostracion && <p className="demo-note">El pedido no se puede confirmar hasta conectar la API.</p>}
      <div className="cart-grid">
        <form className="formulario" onSubmit={confirmar}>
          <label>
            Dirección de envío
            <select
              value={direccionId}
              onChange={(evento) => setDireccionId(evento.target.value)}
              required
            >
              <option value="">Selecciona una dirección</option>
              {direcciones.map((direccion) => (
                <option key={direccion.id} value={direccion.id}>
                  {direccion.calle} {direccion.numeroExterior}
                </option>
              ))}
            </select>
          </label>
          <Link to="/direcciones">Agregar o cambiar dirección</Link>
          <label>
            Método de pago
            <select
              value={metodoPago}
              onChange={(evento) => setMetodoPago(evento.target.value)}
              required
            >
              <option value="">Selecciona un método</option>
              <option value="Tarjeta">Tarjeta (simulada)</option>
              <option value="Transferencia">Transferencia</option>
              <option value="ContraEntrega">Pago contra entrega</option>
            </select>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button
            className="button button-primary"
            type="submit"
            disabled={modoDemostracion || !direcciones.length}
          >
            Confirmar pedido
          </button>
        </form>
        <aside className="summary-card">
          <p className="eyebrow">Tu pedido</p>
          {articulos.map(({ producto, cantidad }) => (
            <div key={producto.id}>
              <span>{producto.nombre} × {cantidad}</span>
              <strong>{formatoMoneda(producto.precio * cantidad)}</strong>
            </div>
          ))}
          <div className="total-line">
            <span>Subtotal</span>
            <strong>{formatoMoneda(subtotal)}</strong>
          </div>
          <p>La API confirmará el envío y el total final antes de crear el pedido.</p>
        </aside>
      </div>
    </div>
  )
}

export default CheckoutPage
