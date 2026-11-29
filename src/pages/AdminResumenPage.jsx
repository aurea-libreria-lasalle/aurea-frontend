import { Link } from 'react-router-dom'
import { librosDemo } from '../data/librosDemo'
import { modoDemostracion } from '../services/api'
import { formatoMoneda } from '../utils/formatoMoneda'

const pedidosDemo = [
  { folio: 'AU-0128', total: 887, estado: 'Pendiente' },
  { folio: 'AU-0127', total: 1058, estado: 'Pagado' },
  { folio: 'AU-0126', total: 388, estado: 'Enviado' },
  { folio: 'AU-0125', total: 1247, estado: 'Entregado' },
  { folio: 'AU-0124', total: 428, estado: 'Cancelado' },
]

function AdminResumenPage() {
  if (!modoDemostracion)
    return (
      <div className="page-container info-page">
        <p className="eyebrow">Administración</p>
        <h1>Resumen</h1>
        <p>
          El panel se conectará cuando estén listos la autenticación y los endpoints
          administrativos.
        </p>
        <Link className="button button-outline" to="/catalogo">
          Volver al catálogo
        </Link>
      </div>
    )
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <p className="eyebrow">Administración</p>
        <nav aria-label="Administración">
          <span className="admin-active">Resumen</span>
          <span>Productos</span>
          <span>Categorías</span>
          <span>Pedidos</span>
          <Link to="/catalogo">Volver a la tienda</Link>
        </nav>
      </aside>
      <div className="admin-content">
        <p className="eyebrow">Panel de administración</p>
        <h1>Resumen</h1>
        <p className="demo-note">
          {modoDemostracion
            ? 'Vista de demostración · Las cifras son ejemplos del canvas.'
            : 'El panel administrativo requiere autenticación y endpoints del backend.'}
        </p>
        <div className="metric-grid">
          <div>
            <p className="eyebrow">Total de pedidos</p>
            <strong>128</strong>
          </div>
          <div>
            <p className="eyebrow">Ventas totales</p>
            <strong>{formatoMoneda(46320)}</strong>
          </div>
          <div>
            <p className="eyebrow">Stock bajo (≤ 5)</p>
            <strong>{librosDemo.filter((libro) => libro.stock <= 5).length}</strong>
          </div>
        </div>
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
                {librosDemo
                  .filter((libro) => libro.stock <= 5)
                  .map((libro) => (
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
        <section className="admin-section">
          <h2>Pedidos recientes</h2>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Cliente</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {pedidosDemo.map((pedido) => (
                  <tr key={pedido.folio}>
                    <td>{pedido.folio}</td>
                    <td>Cliente de ejemplo</td>
                    <td>{formatoMoneda(pedido.total)}</td>
                    <td>
                      <span className={`status status-${pedido.estado.toLowerCase()}`}>
                        {pedido.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}
export default AdminResumenPage
