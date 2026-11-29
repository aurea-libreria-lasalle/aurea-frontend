import { Link } from 'react-router-dom'

function NoEncontradaPage() {
  return (
    <div className="page-container state-box">
      <p className="eyebrow">Error 404</p>
      <h1>Página no encontrada</h1>
      <p>La dirección que abriste no existe.</p>
      <Link className="button button-outline" to="/catalogo">
        Volver al catálogo
      </Link>
    </div>
  )
}

export default NoEncontradaPage
