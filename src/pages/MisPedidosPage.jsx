import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { modoDemostracion } from '../services/api'
import { cancelarPedido, obtenerPedidos } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

function MisPedidosPage() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [cancelandoId, setCancelandoId] = useState(null)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const cargarPedidos = useCallback(() => {
    if (modoDemostracion) {
      setCargando(false)
      return
    }
    setCargando(true)
    setError('')
    obtenerPedidos()
      .then((datos) => setPedidos(datos || []))
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => {
    cargarPedidos()
  }, [cargarPedidos])

  async function cancelar(id) {
    if (!window.confirm('¿Estás seguro de cancelar este pedido? Esta acción no se puede deshacer.')) return
    setCancelandoId(id)
    setError('')
    try {
      await cancelarPedido(id)
      setExito('El pedido fue cancelado exitosamente.')
      setPedidos(await obtenerPedidos())
      setTimeout(() => setExito(''), 3000)
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setCancelandoId(null)
    }
  }

  function formatearFecha(fechaTexto) {
    if (!fechaTexto) return ''
    try {
      return new Date(fechaTexto).toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      return fechaTexto
    }
  }

  return (
    <div className="page-container content-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Mis pedidos</h1>
      {modoDemostracion && (
        <p className="demo-note">Aquí aparecerán tus pedidos cuando se conecte la API.</p>
      )}

      {error && !cargando && !pedidos.length ? (
        <MensajeError
          titulo="No pudimos cargar tus pedidos"
          mensaje={error}
          onReintentar={cargarPedidos}
        />
      ) : null}

      {error && (cargando || pedidos.length > 0) && (
        <p className="form-error" role="alert">{error}</p>
      )}
      {exito && <p className="form-success" role="status">{exito}</p>}

      {cargando ? (
        <Loader texto="Cargando pedidos…" />
      ) : pedidos.length ? (
        <div className="simple-list">
          {pedidos.map((pedido) => (
            <article className="simple-card order-row" key={pedido.id}>
              <div>
                <p className="eyebrow">{pedido.folio}</p>
                <h2>{formatoMoneda(pedido.total)}</h2>
                {pedido.fecha && (
                  <p className="muted" style={{ fontSize: '13px', margin: '2px 0 0' }}>
                    Fecha: {formatearFecha(pedido.fecha)}
                  </p>
                )}
              </div>
              <p className={`status status-${(pedido.estado || '').toLowerCase()}`}>
                {pedido.estado}
              </p>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <Link to={`/mis-pedidos/${pedido.id}`} className="button button-outline" style={{ padding: '6px 14px', fontSize: '12px' }}>
                  Ver detalle
                </Link>
                {pedido.estado === 'Pendiente' && (
                  <button
                    className="text-button text-danger"
                    type="button"
                    disabled={cancelandoId === pedido.id}
                    onClick={() => cancelar(pedido.id)}
                  >
                    {cancelandoId === pedido.id ? 'Cancelando…' : 'Cancelar pedido'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : !cargando && !error ? (
        <div className="state-box">
          <h2>Aún no tienes pedidos registrados</h2>
          <p>Encuentra tus próximas lecturas en nuestra colección.</p>
          <Link className="button button-outline" to="/catalogo">
            Explorar catálogo
          </Link>
        </div>
      ) : null}
    </div>
  )
}

export default MisPedidosPage
