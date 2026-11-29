import { Link } from 'react-router-dom'

function InfoPage({ titulo }) {
  return (
    <div className="page-container info-page">
      <p className="eyebrow">Áurea</p>
      <h1>{titulo}</h1>
      <p>
        Esta sección se conectará cuando el equipo tenga listos los servicios de sesión y
        pedidos.
      </p>
      <Link className="button button-outline" to="/catalogo">
        Volver al catálogo
      </Link>
    </div>
  )
}
export default InfoPage
