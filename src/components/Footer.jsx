import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link className="brand" to="/catalogo">
          ÁUREA
        </Link>
        <span>Proyecto final · Desarrollo de Aplicaciones Web</span>
        <Link to="/admin">Administración</Link>
      </div>
    </footer>
  )
}
export default Footer
