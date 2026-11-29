import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { modoDemostracion } from '../services/api'
import { obtenerPedidosAdmin, cambiarEstadoPedido } from '../services/adminService'
import { formatoMoneda } from '../utils/formatoMoneda'

const estados = ['Pendiente', 'Pagado', 'Enviado', 'Entregado', 'Cancelado']
const pedidosDemo = [
  { id: 128, folio: 'AU-0128', total: 887, estado: 'Pendiente' },
  { id: 127, folio: 'AU-0127', total: 1058, estado: 'Pagado' },
  { id: 126, folio: 'AU-0126', total: 388, estado: 'Enviado' },
]

function AdminPedidosPage() {
  const [pedidos, setPedidos] = useState(modoDemostracion ? pedidosDemo : [])
  const [filtro, setFiltro] = useState('')
  const [cambios, setCambios] = useState({})
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [error, setError] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerPedidosAdmin(filtro)
      .then(setPedidos)
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [filtro])

  async function guardarEstado(pedido) {
    try {
      await cambiarEstadoPedido(pedido.id, cambios[pedido.id])
      setPedidos(await obtenerPedidosAdmin(filtro))
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  const visibles = modoDemostracion && filtro
    ? pedidos.filter((pedido) => pedido.estado === filtro)
    : pedidos

  return (
    <>
      <p className="eyebrow">Administración</p>
      <h1>Pedidos</h1>
      {modoDemostracion && <p className="demo-note">Pedidos de ejemplo. Cambiar estados requiere la API.</p>}
      <label className="filter-label">
        Filtrar por estado
        <select
          value={filtro}
          onChange={(evento) => {
            setFiltro(evento.target.value)
            setCargando(!modoDemostracion)
          }}
        >
          <option value="">Todos</option>
          {estados.map((estado) => <option key={estado}>{estado}</option>)}
        </select>
      </label>
      {cargando ? (
        <Loader texto="Cargando pedidos…" />
      ) : visibles.length ? (
        <div className="simple-list">
          {visibles.map((pedido) => (
            <article className="simple-card order-row" key={pedido.id}>
              <div>
                <p className="eyebrow">{pedido.folio}</p>
                <h2>{formatoMoneda(pedido.total)}</h2>
              </div>
              <span className={`status status-${pedido.estado.toLowerCase()}`}>
                {pedido.estado}
              </span>
              <select
                aria-label={`Nuevo estado de ${pedido.folio}`}
                value={cambios[pedido.id] || pedido.estado}
                onChange={(evento) => setCambios((actuales) => ({
                  ...actuales,
                  [pedido.id]: evento.target.value,
                }))}
              >
                {estados.map((estado) => <option key={estado}>{estado}</option>)}
              </select>
              <button
                className="button button-outline"
                disabled={modoDemostracion || !cambios[pedido.id]}
                onClick={() => guardarEstado(pedido)}
              >
                Guardar estado
              </button>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-message">No hay pedidos con ese estado.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
    </>
  )
}

export default AdminPedidosPage
