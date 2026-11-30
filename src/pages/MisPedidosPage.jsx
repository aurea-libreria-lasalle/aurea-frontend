import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { modoDemostracion } from '../services/api'
import { cancelarPedido, obtenerPedidos } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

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

function MisPedidosPage() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [intento, setIntento] = useState(0)
  const [cancelandoId, setCancelandoId] = useState(null)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  useEffect(() => {
    if (modoDemostracion) return

    const controlador = new AbortController()
    obtenerPedidos({ signal: controlador.signal })
      .then((datos) => {
        setPedidos(datos || [])
        setError('')
      })
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setError(fallo.message)
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false)
      })

    return () => controlador.abort()
  }, [intento])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((n) => n + 1)
  }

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
          onReintentar={reintentar}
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
                  <p className="muted">Fecha: {formatearFecha(pedido.fecha)}</p>
                )}
              </div>
              <p className={`status status-${(pedido.estado || '').toLowerCase()}`}>
                {pedido.estado}
              </p>
              <div className="card-actions">
                <Link to={`/mis-pedidos/${pedido.id}`} className="button button-outline">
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
