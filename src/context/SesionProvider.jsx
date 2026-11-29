import { useState } from 'react'
import { SesionContext } from './SesionContext'

const CLAVE_TOKEN = 'aurea_token'
const CLAVE_USUARIO = 'aurea_usuario'

function leerUsuario() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_USUARIO))
  } catch {
    return null
  }
}

export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuario)
  const [token, setToken] = useState(() => localStorage.getItem(CLAVE_TOKEN))

  function iniciarSesion(datos) {
    localStorage.setItem(CLAVE_TOKEN, datos.token)
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(datos.usuario))
    setToken(datos.token)
    setUsuario(datos.usuario)
  }

  function cerrarSesion() {
    localStorage.removeItem(CLAVE_TOKEN)
    localStorage.removeItem(CLAVE_USUARIO)
    setToken(null)
    setUsuario(null)
  }

  return (
    <SesionContext.Provider value={{ usuario, token, iniciarSesion, cerrarSesion }}>
      {children}
    </SesionContext.Provider>
  )
}
