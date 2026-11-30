import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { obtenerResumen } from '../services/adminService'
import { formatoMoneda } from '../utils/formatoMoneda'

function AdminResumenPage() {
  const [resumen, setResumen] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true
    obtenerResumen()
      .then((datos) => vigente && setResumen(datos))
      .catch((fallo) => vigente && setError(fallo.message))
      .finally(() => vigente && setCargando(false))
    return () => { vigente = false }
  }, [intento])

  function reintentar() {
    setError('')
    setCargando(true)
    setIntento((actual) => actual + 1)
  }

  if (cargando) return <Loader texto="Cargando resumen…" />

  if (error) {
    return (
      <MensajeError
        titulo="No pudimos cargar el resumen"
        mensaje={error}
        onReintentar={reintentar}
      />
    )
  }

  const stockBajo = resumen.listaStockBajo ?? []

  return (
    <>
      <p className="eyebrow">Panel de administración</p>
      <h1>Resumen</h1>
      <div className="metric-grid">
        <div>
          <p className="eyebrow">Total de pedidos</p>
          <strong>{resumen.totalPedidos}</strong>
        </div>
        <div>
          <p className="eyebrow">Ventas (sin cancelados)</p>
          <strong>{formatoMoneda(resumen.ventasTotales)}</strong>
        </div>
        <div>
          <p className="eyebrow">Stock bajo (≤ 5)</p>
          <strong>{resumen.productosStockBajo}</strong>
        </div>
      </div>

      <section className="admin-section">
        <h2>Libros con stock bajo</h2>
        {stockBajo.length ? (
          <div className="simple-list">
            {stockBajo.map((producto) => (
              <article className="simple-card order-row" key={producto.id}>
                <div>
                  <h3>{producto.nombre}</h3>
                  <p>{producto.categoriaNombre}</p>
                </div>
                <span className={`status ${producto.stock === 0 ? 'status-cancelado' : 'status-pendiente'}`}>
                  {producto.stock === 0 ? 'Agotado' : `Quedan ${producto.stock}`}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-message">Ningún libro tiene stock bajo.</p>
        )}
        <Link className="button button-outline" to="/admin/productos">Ir a productos</Link>
      </section>
    </>
  )
}

export default AdminResumenPage
