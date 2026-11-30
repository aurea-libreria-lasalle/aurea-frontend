import { useContext, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { CarritoContext } from '../context/CarritoContext'
import { SesionContext } from '../context/SesionContext'

function Header() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { cantidadTotal } = useContext(CarritoContext)
  const { usuario, cerrarSesion } = useContext(SesionContext)
  const cerrarMenu = () => setMenuAbierto(false)

  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink className="brand" to="/catalogo" aria-label="Áurea, ir al catálogo">
          ÁUREA
        </NavLink>
        <button
          className="menu-toggle"
          type="button"
          aria-controls="navegacion-principal"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          {menuAbierto ? 'Cerrar' : 'Menú'}
        </button>
        <nav
          id="navegacion-principal"
          className={`site-nav${menuAbierto ? ' is-open' : ''}`}
          aria-label="Navegación principal"
        >
          <NavLink to="/catalogo" onClick={cerrarMenu}>Catálogo</NavLink>
          <NavLink to="/mis-pedidos" onClick={cerrarMenu}>Mis pedidos</NavLink>
          <NavLink to="/mi-cuenta" onClick={cerrarMenu}>Mi cuenta</NavLink>
          {usuario ? (
            <button className="nav-button" type="button" onClick={() => { cerrarSesion(); cerrarMenu() }}>
              Cerrar sesión
            </button>
          ) : (
            <NavLink to="/login" onClick={cerrarMenu}>Ingresar</NavLink>
          )}
          <NavLink className="cart-link" to="/carrito" onClick={cerrarMenu}>
            Carrito · {cantidadTotal}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
export default Header
