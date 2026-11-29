import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SesionContext } from '../context/SesionContext'
import { acceder, registrarCliente } from '../services/authService'
import { modoDemostracion } from '../services/api'

function Campo({ campo, valor, onChange, error }) {
  return (
    <label className="form-label">
      {campo.etiqueta}
      {campo.obligatorio && <span className="campo-requerido"> *</span>}
      {campo.tipo === 'textarea' ? (
        <textarea
          name={campo.nombre}
          value={valor}
          onChange={onChange}
          rows="3"
          required={campo.obligatorio}
          className={error ? 'input-error' : ''}
        />
      ) : (
        <input
          name={campo.nombre}
          type={campo.tipo || 'text'}
          value={valor}
          onChange={onChange}
          required={campo.obligatorio}
          minLength={campo.minLength}
          className={error ? 'input-error' : ''}
          autoComplete={campo.autoComplete}
        />
      )}
      {error && <span className="campo-error-msg">{error}</span>}
    </label>
  )
}

const camposLogin = [
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', obligatorio: true, autoComplete: 'email' },
  { nombre: 'password', etiqueta: 'Contraseña', tipo: 'password', obligatorio: true, autoComplete: 'current-password' },
]

const camposRegistro = [
  { nombre: 'nombre', etiqueta: 'Nombre', obligatorio: true, autoComplete: 'given-name' },
  { nombre: 'apellidos', etiqueta: 'Apellidos', obligatorio: true, autoComplete: 'family-name' },
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', obligatorio: true, autoComplete: 'email' },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', obligatorio: true, autoComplete: 'tel' },
  { nombre: 'password', etiqueta: 'Contraseña', tipo: 'password', obligatorio: true, minLength: 8, autoComplete: 'new-password' },
  { nombre: 'confirmarPassword', etiqueta: 'Confirmar contraseña', tipo: 'password', obligatorio: true, autoComplete: 'new-password' },
]

function AccesoPage({ registro = false }) {
  const navegar = useNavigate()
  const { iniciarSesion } = useContext(SesionContext)
  const campos = registro ? camposRegistro : camposLogin

  const [valores, setValores] = useState(() =>
    Object.fromEntries(campos.map((c) => [c.nombre, '']))
  )
  const [erroresCampo, setErroresCampo] = useState({})
  const [errorGlobal, setErrorGlobal] = useState('')
  const [exito, setExito] = useState('')
  const [enviando, setEnviando] = useState(false)

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((prev) => ({ ...prev, [name]: value }))
    setErroresCampo((prev) => ({ ...prev, [name]: '' }))
    setErrorGlobal('')
  }

  function validar() {
    const errores = {}
    if (registro) {
      if (!valores.nombre.trim()) errores.nombre = 'El nombre es obligatorio.'
      if (!valores.apellidos.trim()) errores.apellidos = 'Los apellidos son obligatorios.'
      if (valores.password.length < 8) errores.password = 'La contraseña debe tener al menos 8 caracteres.'
      if (valores.password !== valores.confirmarPassword)
        errores.confirmarPassword = 'Las contraseñas no coinciden.'
      if (!/^\d{7,15}$/.test(valores.telefono.replace(/\s|-/g, '')))
        errores.telefono = 'Ingresa un teléfono válido (7–15 dígitos).'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.email))
      errores.email = 'Ingresa un correo electrónico válido.'
    return errores
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (modoDemostracion) {
      setErrorGlobal('La API aún no está disponible. No se enviaron tus datos.')
      return
    }

    const errores = validar()
    if (Object.keys(errores).length) {
      setErroresCampo(errores)
      return
    }

    setEnviando(true)
    setErrorGlobal('')
    try {
      if (registro) {
        const datos = { ...valores }
        delete datos.confirmarPassword
        await registrarCliente(datos)
        setExito('¡Cuenta creada! Ahora puedes iniciar sesión.')
        setTimeout(() => navegar('/login'), 1500)
      } else {
        const respuesta = await acceder({ email: valores.email, password: valores.password })
        iniciarSesion(respuesta)
        navegar('/catalogo')
      }
    } catch (error) {
      setErrorGlobal(error.message || 'Ocurrió un error. Inténtalo de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="page-container form-page">
      <p className="eyebrow">Tu espacio en Áurea</p>
      <h1>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h1>

      {modoDemostracion && (
        <p className="demo-note">Formulario listo para conectar con la API.</p>
      )}

      <form className="formulario" onSubmit={enviar} noValidate>
        {campos.map((campo) => (
          <Campo
            key={campo.nombre}
            campo={campo}
            valor={valores[campo.nombre]}
            onChange={cambiar}
            error={erroresCampo[campo.nombre]}
          />
        ))}

        {errorGlobal && (
          <p className="form-error" role="alert">{errorGlobal}</p>
        )}
        {exito && (
          <p className="form-success" role="status">{exito}</p>
        )}

        <button
          className="button button-primary"
          type="submit"
          disabled={enviando || modoDemostracion}
        >
          {enviando ? 'Enviando…' : registro ? 'Crear cuenta' : 'Ingresar'}
        </button>
      </form>

      <p className="form-help">
        {registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
        <Link to={registro ? '/login' : '/registro'}>
          {registro ? 'Inicia sesión' : 'Regístrate'}
        </Link>
      </p>
    </div>
  )
}

export default AccesoPage
