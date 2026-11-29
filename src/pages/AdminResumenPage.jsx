import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { librosDemo } from '../data/librosDemo'
import { modoDemostracion } from '../services/api'
import { obtenerResumen } from '../services/adminService'
import { formatoMoneda } from '../utils/formatoMoneda'

const ejemplo = { totalPedidos: 128, ventasTotales: 46320, productosStockBajo: 4 }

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
          {modoDemostracion && (
            <section className="admin-section">
              <h2>Libros con stock bajo</h2>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Libro</th>
                      <th>Categoría</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {librosDemo.filter((libro) => libro.stock <= 5).map((libro) => (
                      <tr key={libro.id}>
                        <td>{libro.nombre}</td>
                        <td>{libro.categoria}</td>
                        <td>{libro.stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </>
  )
}

export default AdminResumenPage
