import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { obtenerPedidosAdmin, cambiarEstadoPedido } from '../services/adminService'
import { formatoMoneda } from '../utils/formatoMoneda'

const estados = ['Pendiente', 'Pagado', 'Enviado', 'Entregado', 'Cancelado']

// Mismas transiciones que valida la API (documento de arquitectura, "Estados del pedido").
// Solo se ofrecen las permitidas; Entregado y Cancelado ya no cambian.
const siguientes = {
  Pendiente: ['Pagado', 'Cancelado'],
  Pagado: ['Enviado', 'Cancelado'],
  Enviado: ['Entregado'],
  Entregado: [],
  Cancelado: [],
}

const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })

function AdminPedidosPage() {
  const [pedidos, setPedidos] = useState([])
  const [filtro, setFiltro] = useState('')
  const [cambios, setCambios] = useState({})
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [guardando, setGuardando] = useState(null)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true
    obtenerPedidosAdmin(filtro)
      .then((lista) => vigente && setPedidos(lista))
      .catch((fallo) => vigente && setError(fallo.message))
      .finally(() => vigente && setCargando(false))
    return () => { vigente = false }
  }, [filtro, intento])

  function reintentar() {
    setError('')
    setCargando(true)
    setIntento((actual) => actual + 1)
  }

  function cambiarFiltro(evento) {
    setFiltro(evento.target.value)
    setCambios({})
    setError('')
    setCargando(true)
  }

  async function guardarEstado(pedido) {
    const nuevo = cambios[pedido.id]
    if (nuevo === 'Cancelado' &&
      !window.confirm(`¿Cancelar el pedido ${pedido.folio}? Los libros regresarán al inventario.`)) return

    setErrorAccion('')
    setGuardando(pedido.id)
    try {
      await cambiarEstadoPedido(pedido.id, nuevo)
      setCambios((actuales) => {
        const restantes = { ...actuales }
        delete restantes[pedido.id]
        return restantes
      })
      setPedidos(await obtenerPedidosAdmin(filtro))
    } catch (fallo) {
      setErrorAccion(fallo.message)
    } finally {
      setGuardando(null)
    }
  }

  return (
    <>
      <p className="eyebrow">Administración</p>
      <h1>Pedidos</h1>
      <label className="filter-label">
        Filtrar por estado
        <select value={filtro} onChange={cambiarFiltro}>
          <option value="">Todos</option>
          {estados.map((estado) => <option key={estado}>{estado}</option>)}
        </select>
      </label>
      {errorAccion && <p className="form-error" role="alert">{errorAccion}</p>}
      {cargando ? (
        <Loader texto="Cargando pedidos…" />
      ) : error ? (
        <MensajeError titulo="No pudimos cargar los pedidos" mensaje={error} onReintentar={reintentar} />
      ) : pedidos.length ? (
        <div className="simple-list">
          {pedidos.map((pedido) => {
            const opciones = siguientes[pedido.estado] ?? []
            return (
              <article className="simple-card order-row" key={pedido.id}>
                <div>
                  <p className="eyebrow">{pedido.folio} · {formatoFecha(pedido.fecha)}</p>
                  <h2>{formatoMoneda(pedido.total)}</h2>
                  <p>
                    {pedido.detalles?.length ?? 0} libro(s) · {pedido.metodoPago}
                  </p>
                </div>
                <span className={`status status-${pedido.estado.toLowerCase()}`}>
                  {pedido.estado}
                </span>
                {opciones.length ? (
                  <div className="row-actions">
                    <select
                      aria-label={`Nuevo estado de ${pedido.folio}`}
                      value={cambios[pedido.id] || ''}
                      onChange={(evento) => setCambios((actuales) => ({
                        ...actuales,
                        [pedido.id]: evento.target.value,
                      }))}
                    >
                      <option value="">Cambiar a…</option>
                      {opciones.map((estado) => <option key={estado}>{estado}</option>)}
                    </select>
                    <button
                      className="button button-outline"
                      type="button"
                      disabled={!cambios[pedido.id] || guardando === pedido.id}
                      onClick={() => guardarEstado(pedido)}
                    >
                      {guardando === pedido.id ? 'Guardando…' : 'Guardar estado'}
                    </button>
                  </div>
                ) : (
                  <p className="estado-final">Sin cambios posibles</p>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <p className="empty-message">
          {filtro ? `No hay pedidos con estado ${filtro}.` : 'Todavía no hay pedidos.'}
        </p>
      )}
    </>
  )
}

export default AdminPedidosPage
