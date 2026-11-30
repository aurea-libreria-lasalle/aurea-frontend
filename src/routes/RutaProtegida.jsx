import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import { SesionContext } from '../context/SesionContext'

function RutaProtegida({ children, soloAdmin = false }) {
  const { token, usuario } = useContext(SesionContext)

  if (!token) return <Navigate to="/login" replace />
  if (soloAdmin && usuario?.rol !== 'Administrador') {
    return (
      <div className="page-container state-box">
        <h1>No tienes permiso</h1>
      </div>
    )
  }

  return children
}

export default RutaProtegida
