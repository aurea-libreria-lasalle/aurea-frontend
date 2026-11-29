import { useContext, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Loader from '../components/Loader'
import { CarritoContext } from '../context/CarritoContext'
import { modoDemostracion } from '../services/api'
import { crearPedido, obtenerDirecciones } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

function CheckoutPage() {
  const { articulos, subtotal, costoEnvio, total, recargarCarrito } = useContext(CarritoContext)
  const [direcciones, setDirecciones] = useState([])
  const [direccionId, setDireccionId] = useState('')
  const [metodoPago, setMetodoPago] = useState('')
  const [cargandoDirecciones, setCargandoDirecciones] = useState(!modoDemostracion)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const navegar = useNavigate()

  useEffect(() => {
    if (modoDemostracion) return
    obtenerDirecciones()
      .then((datos) => {
        const lista = datos || []
        setDirecciones(lista)
        // Preseleccionar dirección predeterminada si existe, o la primera
        const predeterminada = lista.find((d) => d.predeterminada)
        if (predeterminada) {
          setDireccionId(String(predeterminada.id))
        } else if (lista.length > 0) {
          setDireccionId(String(lista[0].id))
        }
      })
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargandoDirecciones(false))
  }, [])

  async function confirmar(evento) {
    evento.preventDefault()
    setError('')

    if (!direccionId) {
      setError('Selecciona una dirección de envío para tu pedido.')
      return
    }

    if (!metodoPago) {
      setError('Selecciona el método de pago con el que deseas pagar.')
      return
    }

    if (modoDemostracion) {
      setError('El pedido no se puede confirmar en modo demostración.')
      return
    }

    setEnviando(true)
    try {
      const pedido = await crearPedido({
        direccionId: Number(direccionId),
        metodoPago,
      })
      // Recargar el carrito para sincronizar el estado vaciado por el backend
      if (recargarCarrito) {
        await recargarCarrito()
      }
      navegar(`/mis-pedidos/${pedido.id}`)
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setEnviando(false)
    }
  }

  if (!articulos.length) {
    return (
      <div className="page-container state-box">
        <h1>Tu carrito está vacío</h1>
        <p>Agrega libros a tu carrito antes de finalizar tu compra.</p>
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
      {modoDemostracion && (
        <p className="demo-note">El pedido no se puede confirmar hasta conectar la API.</p>
      )}

      <div className="cart-grid">
        <form className="formulario" onSubmit={confirmar} noValidate>
          {cargandoDirecciones ? (
            <Loader texto="Cargando tus direcciones…" />
          ) : (
            <label className="form-label">
              Dirección de envío
              <select
                value={direccionId}
                onChange={(evento) => {
                  setDireccionId(evento.target.value)
                  setError('')
                }}
                required
              >
                <option value="">Selecciona una dirección</option>
                {direcciones.map((direccion) => (
                  <option key={direccion.id} value={direccion.id}>
                    {direccion.calle} {direccion.numeroExterior}
                    {direccion.numeroInterior ? ` Int. ${direccion.numeroInterior}` : ''} ({direccion.colonia}, {direccion.ciudad})
                    {direccion.predeterminada ? ' ★ Predeterminada' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div style={{ marginBottom: '16px' }}>
            <Link to="/direcciones" className="text-button" style={{ textDecoration: 'underline' }}>
              + Administrar o agregar nueva dirección
            </Link>
          </div>

          <label className="form-label">
            Método de pago
            <select
              value={metodoPago}
              onChange={(evento) => {
                setMetodoPago(evento.target.value)
                setError('')
              }}
              required
            >
              <option value="">Selecciona un método</option>
              <option value="Tarjeta">Tarjeta de crédito / débito (simulada)</option>
              <option value="Transferencia">Transferencia bancaria (SPEI)</option>
              <option value="ContraEntrega">Pago contra entrega</option>
            </select>
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button
            className="button button-primary"
            type="submit"
            disabled={modoDemostracion || enviando || !direcciones.length}
          >
            {enviando ? 'Confirmando pedido…' : 'Confirmar pedido'}
          </button>
        </form>

        <aside className="summary-card">
          <p className="eyebrow">Tu pedido</p>
          {articulos.map(({ producto, cantidad }) => (
            <div key={producto.id} style={{ display: 'flex', justifyContent: 'space-between', margin: '8px 0' }}>
              <span>{producto.nombre} × {cantidad}</span>
              <strong>{formatoMoneda(producto.precio * cantidad)}</strong>
            </div>
          ))}

          <div className="total-line" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--linea)', paddingTop: '10px', marginTop: '12px' }}>
            <span>Subtotal</span>
            <strong>{formatoMoneda(subtotal)}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', margin: '8px 0' }}>
            <span>Envío</span>
            <strong>{costoEnvio === 0 ? 'Gratis' : formatoMoneda(costoEnvio)}</strong>
          </div>

          <div className="total-line" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid var(--oro)', paddingTop: '12px', marginTop: '12px', fontSize: '18px' }}>
            <span>Total final</span>
            <strong>{formatoMoneda(total)}</strong>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default CheckoutPage
