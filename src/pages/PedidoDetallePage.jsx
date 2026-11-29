import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import { modoDemostracion } from '../services/api'
import { obtenerPedido } from '../services/clienteService'
import { formatoMoneda } from '../utils/formatoMoneda'

function PedidoDetallePage() {
  const { id } = useParams()
  const [pedido, setPedido] = useState(null)
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [error, setError] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerPedido(id)
      .then(setPedido)
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [id])

  return (
    <div className="page-container content-page">
      <Link to="/mis-pedidos">Mis pedidos</Link>
      {cargando ? (
        <Loader texto="Cargando pedido…" />
      ) : error ? (
        <p className="form-error" role="alert">{error}</p>
      ) : pedido ? (
        <div className="simple-card">
          <p className="eyebrow">{pedido.folio}</p>
          <h1>Detalle del pedido</h1>
          <p>Estado: {pedido.estado}</p>
          <p>Método de pago: {pedido.metodoPago}</p>
          <p>Total: {formatoMoneda(pedido.total)}</p>
          {(pedido.detalles || []).map((detalle) => (
            <p key={detalle.id}>
              {detalle.cantidad} × {detalle.nombreProducto} · {formatoMoneda(detalle.subtotal)}
            </p>
          ))}
        </div>
      ) : (
        <div className="state-box">
          <h1>Sin pedido para mostrar</h1>
          <p>Los pedidos aparecerán cuando se conecte la API.</p>
        </div>
      )}
    </div>
  )
}

export default PedidoDetallePage
