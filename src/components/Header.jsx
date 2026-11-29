import { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { CarritoContext } from '../context/CarritoContext'
import { SesionContext } from '../context/SesionContext'

function Header() {
  const { cantidadTotal } = useContext(CarritoContext)
  const { usuario, cerrarSesion } = useContext(SesionContext)
  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink className="brand" to="/catalogo" aria-label="Áurea, ir al catálogo">
          ÁUREA
        </NavLink>
        <nav className="site-nav" aria-label="Navegación principal">
          <NavLink to="/catalogo">Catálogo</NavLink>
          <NavLink to="/mis-pedidos">Mis pedidos</NavLink>
          <NavLink to="/mi-cuenta">Mi cuenta</NavLink>
          {usuario ? (
            <button className="nav-button" type="button" onClick={cerrarSesion}>
              Cerrar sesión
            </button>
          ) : (
            <NavLink to="/login">Ingresar</NavLink>
          )}
          <NavLink className="cart-link" to="/carrito">
            Carrito · {cantidadTotal}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
export default Header
