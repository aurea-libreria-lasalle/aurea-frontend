import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { modoDemostracion } from '../services/api'
import { cancelarPedido, obtenerPedido } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

function formatearFecha(fechaTexto) {
  if (!fechaTexto) return ''
  try {
    return new Date(fechaTexto).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return fechaTexto
  }
}

function PedidoDetallePage() {
  const { id } = useParams()
  const [pedido, setPedido] = useState(null)
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [intento, setIntento] = useState(0)
  const [cancelando, setCancelando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  useEffect(() => {
    if (modoDemostracion) return

    const controlador = new AbortController()
    obtenerPedido(id, { signal: controlador.signal })
      .then((datos) => {
        setPedido(datos)
        setError('')
      })
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setError(fallo.message)
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false)
      })

    return () => controlador.abort()
  }, [id, intento])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((n) => n + 1)
  }

  async function cancelar() {
    if (!window.confirm('¿Estás seguro de cancelar este pedido? Se reintegrarán los libros al inventario.')) return
    setCancelando(true)
    setError('')
    try {
      const actualizado = await cancelarPedido(id)
      setPedido(actualizado)
      setExito('El pedido fue cancelado correctamente.')
      setTimeout(() => setExito(''), 3000)
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setCancelando(false)
    }
  }

  return (
    <div className="page-container content-page">
      <p className="breadcrumbs">
        <Link to="/mis-pedidos">← Volver a Mis pedidos</Link>
      </p>

      {cargando ? (
        <Loader texto="Cargando detalle del pedido…" />
      ) : error ? (
        <MensajeError
          titulo="No pudimos cargar el pedido"
          mensaje={error}
          onReintentar={reintentar}
        />
      ) : pedido ? (
        <div className="cart-grid">
          <div className="simple-card">
            <div className="order-row">
              <div>
                <p className="eyebrow">Folio: {pedido.folio}</p>
                <h1>Detalle del pedido</h1>
                {pedido.fecha && (
                  <p className="muted">Fecha de compra: {formatearFecha(pedido.fecha)}</p>
                )}
              </div>
              <span className={`status status-${(pedido.estado || '').toLowerCase()}`}>
                {pedido.estado}
              </span>
            </div>

            {exito && <p className="form-success" role="status">{exito}</p>}

            <p><strong>Método de pago:</strong> {pedido.metodoPago}</p>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Libro</th>
                    <th>Cantidad</th>
                    <th>Precio unitario</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(pedido.detalles || []).map((detalle) => (
                    <tr key={detalle.id}>
                      <td>{detalle.nombreProducto}</td>
                      <td>{detalle.cantidad}</td>
                      <td>{formatoMoneda(detalle.precioUnitario)}</td>
                      <td><strong>{formatoMoneda(detalle.subtotal)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pedido.estado === 'Pendiente' && (
              <div className="form-actions">
                <button
                  className="button button-outline text-danger"
                  type="button"
                  disabled={cancelando}
                  onClick={cancelar}
                >
                  {cancelando ? 'Cancelando…' : 'Cancelar pedido'}
                </button>
              </div>
            )}
          </div>

          <aside className="summary-card">
            <p className="eyebrow">Resumen de pago</p>
            <div>
              <span>Subtotal</span>
              <strong>{formatoMoneda(pedido.subtotal)}</strong>
            </div>
            <div>
              <span>Costo de envío</span>
              <strong>{pedido.costoEnvio === 0 ? 'Gratis' : formatoMoneda(pedido.costoEnvio)}</strong>
            </div>
            <div className="total-line">
              <span>Total pagado</span>
              <strong>{formatoMoneda(pedido.total)}</strong>
            </div>
          </aside>
        </div>
      ) : (
        <div className="state-box">
          <h1>Pedido no encontrado</h1>
          <p>No encontramos información sobre el pedido solicitado.</p>
          <Link className="button button-outline" to="/mis-pedidos">
            Ver mis pedidos
          </Link>
        </div>
      )}
    </div>
  )
}

export default PedidoDetallePage
