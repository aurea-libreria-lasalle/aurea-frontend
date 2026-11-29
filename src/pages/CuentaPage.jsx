import { useContext, useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { SesionContext } from '../context/SesionContext'
import { modoDemostracion } from '../services/api'
import { actualizarPerfil, obtenerPerfil } from '../services/authService'

const camposBase = [
  { nombre: 'nombre', etiqueta: 'Nombre', obligatorio: true },
  { nombre: 'apellidos', etiqueta: 'Apellidos', obligatorio: true },
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', obligatorio: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', obligatorio: true },
]

function CuentaPage() {
  const { usuario, iniciarSesion, token } = useContext(SesionContext)
  const [valores, setValores] = useState({
    nombre: usuario?.nombre || '',
    apellidos: usuario?.apellidos || '',
    email: usuario?.email || '',
    telefono: usuario?.telefono || '',
  })
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [exito, setExito] = useState(false)
  const [error, setError] = useState('')

  // Cargar perfil actualizado desde la API al montar
  useEffect(() => {
    if (modoDemostracion || !token) {
      setCargando(false)
      return
    }
    obtenerPerfil()
      .then((perfil) => {
        setValores({
          nombre: perfil.nombre || '',
          apellidos: perfil.apellidos || '',
          email: perfil.email || '',
          telefono: perfil.telefono || '',
        })
      })
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [token])

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((prev) => ({ ...prev, [name]: value }))
    setMensaje('')
    setError('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    if (modoDemostracion) {
      setError('La API aún no está disponible. No se guardaron tus datos.')
      return
    }
    setEnviando(true)
    setMensaje('')
    setError('')
    try {
      const perfilActualizado = await actualizarPerfil(valores)
      // Actualizar el contexto de sesión con los nuevos datos
      iniciarSesion({ token, usuario: perfilActualizado })
      setExito(true)
      setMensaje('Perfil actualizado correctamente.')
    } catch (fallo) {
      setExito(false)
      setError(fallo.message)
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) return <div className="page-container"><Loader texto="Cargando perfil…" /></div>

  return (
    <div className="page-container form-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Mi cuenta</h1>
      {modoDemostracion && (
        <p className="demo-note">Vista del formulario. Tus datos no se guardan todavía.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}

      <form className="formulario" onSubmit={guardar}>
        {camposBase.map((campo) => (
          <label key={campo.nombre} className="form-label">
            {campo.etiqueta}
            <input
              name={campo.nombre}
              type={campo.tipo || 'text'}
              value={valores[campo.nombre]}
              onChange={cambiar}
              required={campo.obligatorio}
            />
          </label>
        ))}

        {mensaje && (
          <p className={exito ? 'form-success' : 'form-error'} role={exito ? 'status' : 'alert'}>
            {mensaje}
          </p>
        )}

        <button
          className="button button-primary"
          type="submit"
          disabled={enviando || modoDemostracion}
        >
          {enviando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  )
}

export default CuentaPage
