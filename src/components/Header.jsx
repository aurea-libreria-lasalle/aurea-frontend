import { useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { CarritoContext } from '../context/CarritoContext'

function Header() {
  const { cantidadTotal } = useContext(CarritoContext)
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
          <NavLink className="cart-link" to="/carrito">
            Carrito · {cantidadTotal}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
export default Header
