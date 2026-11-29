import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Loader from '../components/Loader'
import { modoDemostracion } from '../services/api'
import { cancelarPedido, obtenerPedidos } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

function MisPedidosPage() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [error, setError] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerPedidos()
      .then(setPedidos)
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [])

  async function cancelar(id) {
    try {
      await cancelarPedido(id)
      setPedidos(await obtenerPedidos())
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  return (
    <div className="page-container content-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Mis pedidos</h1>
      {modoDemostracion && <p className="demo-note">Aquí aparecerán tus pedidos cuando se conecte la API.</p>}
      {cargando ? (
        <Loader texto="Cargando pedidos…" />
      ) : pedidos.length ? (
        <div className="simple-list">
          {pedidos.map((pedido) => (
            <article className="simple-card order-row" key={pedido.id}>
              <div>
                <p className="eyebrow">{pedido.folio}</p>
                <h2>{formatoMoneda(pedido.total)}</h2>
              </div>
              <p className={`status status-${pedido.estado.toLowerCase()}`}>{pedido.estado}</p>
              <Link to={`/mis-pedidos/${pedido.id}`}>Ver detalle</Link>
              {pedido.estado === 'Pendiente' && (
                <button className="text-button" onClick={() => cancelar(pedido.id)}>
                  Cancelar
                </button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="state-box">
          <h2>Aún no tienes pedidos</h2>
          <Link className="button button-outline" to="/catalogo">
            Explorar catálogo
          </Link>
        </div>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  )
}

export default MisPedidosPage
