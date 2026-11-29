import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { modoDemostracion } from '../services/api'
import { obtenerResumen } from '../services/adminService'
import { formatoMoneda } from '../utils/formatoMoneda'

const ejemplo = { totalPedidos: 128, ventasTotales: 46320, productosStockBajo: 0 }

function AdminResumenPage() {
  const [resumen, setResumen] = useState(modoDemostracion ? ejemplo : null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerResumen()
      .then(setResumen)
      .catch((fallo) => setError(fallo.message))
  }, [])

  return (
    <>
      <p className="eyebrow">Panel de administración</p>
      <h1>Resumen</h1>
      {modoDemostracion && <p className="demo-note">Las cifras son ejemplos del canvas.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!resumen && !error ? <Loader texto="Cargando resumen…" /> : resumen && (
        <>
          <div className="metric-grid">
            <div>
              <p className="eyebrow">Total de pedidos</p>
              <strong>{resumen.totalPedidos}</strong>
            </div>
            <div>
              <p className="eyebrow">Ventas totales</p>
              <strong>{formatoMoneda(resumen.ventasTotales)}</strong>
            </div>
            <div>
              <p className="eyebrow">Stock bajo (≤ 5)</p>
              <strong>{resumen.productosStockBajo}</strong>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default AdminResumenPage
