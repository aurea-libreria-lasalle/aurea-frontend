import { useContext, useEffect, useState } from 'react'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { SesionContext } from '../context/SesionContext'
import { modoDemostracion } from '../services/api'
import { obtenerPerfil, guardarPerfil } from '../services/clienteService'

const camposBase = [
  { nombre: 'nombre', etiqueta: 'Nombre', obligatorio: true, autoComplete: 'given-name' },
  { nombre: 'apellidos', etiqueta: 'Apellidos', obligatorio: true, autoComplete: 'family-name' },
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', obligatorio: true, autoComplete: 'email' },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', obligatorio: true, autoComplete: 'tel' },
]

function CuentaPage() {
  const { usuario, iniciarSesion, token } = useContext(SesionContext)
  const puedeConsultar = !modoDemostracion && Boolean(token)

  const [valores, setValores] = useState({
    nombre: usuario?.nombre || '',
    apellidos: usuario?.apellidos || '',
    email: usuario?.email || '',
    telefono: usuario?.telefono || '',
  })
  const [cargando, setCargando] = useState(puedeConsultar)
  const [intento, setIntento] = useState(0)
  const [errorCarga, setErrorCarga] = useState('')
  const [erroresCampo, setErroresCampo] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [exito, setExito] = useState(false)
  const [errorGuardar, setErrorGuardar] = useState('')

  useEffect(() => {
    if (!puedeConsultar) return

    const controlador = new AbortController()
    obtenerPerfil({ signal: controlador.signal })
      .then((perfil) => {
        setValores({
          nombre: perfil.nombre || '',
          apellidos: perfil.apellidos || '',
          email: perfil.email || '',
          telefono: perfil.telefono || '',
        })
        setErrorCarga('')
      })
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setErrorCarga(fallo.message)
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false)
      })

    return () => controlador.abort()
  }, [puedeConsultar, intento])

  function reintentar() {
    setCargando(true)
    setErrorCarga('')
    setIntento((n) => n + 1)
  }

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((prev) => ({ ...prev, [name]: value }))
    setErroresCampo((prev) => ({ ...prev, [name]: '' }))
    setMensaje('')
    setErrorGuardar('')
  }

  function validar() {
    const errores = {}
    if (!valores.nombre.trim()) errores.nombre = 'El nombre es obligatorio.'
    if (!valores.apellidos.trim()) errores.apellidos = 'Los apellidos son obligatorios.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.email.trim())) {
      errores.email = 'Ingresa un correo electrónico válido.'
    }
    if (!/^\d{7,15}$/.test(valores.telefono.replace(/\s|-/g, ''))) {
      errores.telefono = 'Ingresa un teléfono válido (7–15 dígitos).'
    }
    return errores
  }

  async function guardar(evento) {
    evento.preventDefault()
    if (modoDemostracion) {
      setErrorGuardar('La API aún no está disponible. No se guardaron tus datos.')
      return
    }

    const errores = validar()
    if (Object.keys(errores).length) {
      setErroresCampo(errores)
      return
    }

    setEnviando(true)
    setMensaje('')
    setErrorGuardar('')
    try {
      const perfilActualizado = await guardarPerfil({
        nombre: valores.nombre.trim(),
        apellidos: valores.apellidos.trim(),
        email: valores.email.trim(),
        telefono: valores.telefono.trim(),
      })
      iniciarSesion({ token, usuario: perfilActualizado })
      setExito(true)
      setMensaje('Perfil actualizado correctamente.')
    } catch (fallo) {
      setExito(false)
      setErrorGuardar(fallo.message)
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) {
    return (
      <div className="page-container">
        <Loader texto="Cargando perfil…" />
      </div>
    )
  }

  if (errorCarga) {
    return (
      <div className="page-container">
        <MensajeError
          titulo="No pudimos cargar tu perfil"
          mensaje={errorCarga}
          onReintentar={reintentar}
        />
      </div>
    )
  }

  return (
    <div className="page-container form-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Mi cuenta</h1>
      {modoDemostracion && (
        <p className="demo-note">Vista del formulario. Tus datos no se guardan todavía.</p>
      )}
      {errorGuardar && <p className="form-error" role="alert">{errorGuardar}</p>}

      <form className="formulario" onSubmit={guardar} noValidate>
        {camposBase.map((campo) => (
          <label key={campo.nombre} className="form-label">
            {campo.etiqueta}
            {campo.obligatorio && <span className="campo-requerido"> *</span>}
            <input
              name={campo.nombre}
              type={campo.tipo || 'text'}
              value={valores[campo.nombre]}
              onChange={cambiar}
              required={campo.obligatorio}
              autoComplete={campo.autoComplete}
              className={erroresCampo[campo.nombre] ? 'input-error' : ''}
            />
            {erroresCampo[campo.nombre] && (
              <span className="campo-error-msg">{erroresCampo[campo.nombre]}</span>
            )}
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
