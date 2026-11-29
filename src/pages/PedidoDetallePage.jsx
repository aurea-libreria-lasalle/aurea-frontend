import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { modoDemostracion } from '../services/api'
import { cancelarPedido, obtenerPedido } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

function PedidoDetallePage() {
  const { id } = useParams()
  const [pedido, setPedido] = useState(null)
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [cancelando, setCancelando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const cargarPedido = useCallback(() => {
    if (modoDemostracion) {
      setCargando(false)
      return
    }
    setCargando(true)
    setError('')
    obtenerPedido(id)
      .then((datos) => setPedido(datos))
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [id])

  useEffect(() => {
    cargarPedido()
  }, [cargarPedido])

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

  return (
    <div className="page-container content-page">
      <div style={{ marginBottom: '16px' }}>
        <Link to="/mis-pedidos" className="text-button" style={{ textDecoration: 'underline' }}>
          ← Volver a Mis pedidos
        </Link>
      </div>

      {cargando ? (
        <Loader texto="Cargando detalle del pedido…" />
      ) : error ? (
        <MensajeError
          titulo="No pudimos cargar el pedido"
          mensaje={error}
          onReintentar={cargarPedido}
        />
      ) : pedido ? (
        <div className="simple-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <p className="eyebrow" style={{ fontSize: '13px' }}>Folio: {pedido.folio}</p>
              <h1 style={{ margin: '4px 0 8px' }}>Detalle del pedido</h1>
              {pedido.fecha && (
                <p className="muted" style={{ margin: 0, fontSize: '14px' }}>
                  Fecha de compra: {formatearFecha(pedido.fecha)}
                </p>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
              <span className={`status status-${(pedido.estado || '').toLowerCase()}`}>
                {pedido.estado}
              </span>
              {pedido.estado === 'Pendiente' && (
                <button
                  className="button button-outline text-danger"
                  type="button"
                  disabled={cancelando}
                  onClick={cancelar}
                  style={{ padding: '6px 14px', fontSize: '12px' }}
                >
                  {cancelando ? 'Cancelando…' : 'Cancelar pedido'}
                </button>
              )}
            </div>
          </div>

          {exito && <p className="form-success" role="status" style={{ marginTop: '16px' }}>{exito}</p>}

          <div style={{ margin: '20px 0', borderTop: '1px solid var(--linea)', paddingTop: '16px' }}>
            <p><strong>Método de pago:</strong> {pedido.metodoPago}</p>
          </div>

          <div style={{ margin: '20px 0' }}>
            <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>Artículos incluidos</h2>
            <div className="simple-list">
              {(pedido.detalles || []).map((detalle) => (
                <div
                  key={detalle.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--linea)',
                  }}
                >
                  <div>
                    <strong style={{ display: 'block', fontSize: '15px' }}>{detalle.nombreProducto}</strong>
                    <span className="muted" style={{ fontSize: '13px' }}>
                      {detalle.cantidad} × {formatoMoneda(detalle.precioUnitario)}
                    </span>
                  </div>
                  <strong style={{ fontSize: '15px' }}>{formatoMoneda(detalle.subtotal)}</strong>
                </div>
              ))}
            </div>
          </div>

          <aside className="summary-card" style={{ marginTop: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '6px 0' }}>
              <span>Subtotal</span>
              <strong>{formatoMoneda(pedido.subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', margin: '6px 0' }}>
              <span>Costo de envío</span>
              <strong>{pedido.costoEnvio === 0 ? 'Gratis' : formatoMoneda(pedido.costoEnvio)}</strong>
            </div>
            <div className="total-line" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid var(--oro)', paddingTop: '10px', marginTop: '10px', fontSize: '18px' }}>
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
