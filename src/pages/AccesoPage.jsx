import { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FormularioBase from '../components/FormularioBase'
import { SesionContext } from '../context/SesionContext'
import { acceder, registrarCliente } from '../services/authService'
import { modoDemostracion } from '../services/api'

const camposLogin = [
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', obligatorio: true },
  { nombre: 'password', etiqueta: 'Contraseña', tipo: 'password', obligatorio: true },
]
const camposRegistro = [
  { nombre: 'nombre', etiqueta: 'Nombre', obligatorio: true },
  { nombre: 'apellidos', etiqueta: 'Apellidos', obligatorio: true },
  { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', obligatorio: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', obligatorio: true },
  { nombre: 'password', etiqueta: 'Contraseña', tipo: 'password', obligatorio: true, minLength: 8 },
  { nombre: 'confirmarPassword', etiqueta: 'Confirmar contraseña', tipo: 'password', obligatorio: true },
]

function AccesoPage({ registro = false }) {
  const navegar = useNavigate()
  const { iniciarSesion } = useContext(SesionContext)

  async function guardar(valores) {
    if (modoDemostracion) throw new Error('La API aún no está disponible. No se enviaron tus datos.')
    if (registro) {
      const datos = { ...valores }
      delete datos.confirmarPassword
      await registrarCliente(datos)
      navegar('/login')
    } else {
      const respuesta = await acceder(valores)
      iniciarSesion(respuesta)
      navegar('/catalogo')
    }
  }

  return (
    <div className="page-container form-page">
      <p className="eyebrow">Tu espacio en Áurea</p>
      <h1>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
      <p className="demo-note">
        {modoDemostracion
          ? 'Formulario listo para conectar con la API.'
          : 'Ingresa tus datos para continuar.'}
      </p>
      <FormularioBase
        campos={registro ? camposRegistro : camposLogin}
        boton={registro ? 'Crear cuenta' : 'Ingresar'}
        onGuardar={guardar}
      />
      <p className="form-help">
        {registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
        <Link to={registro ? '/login' : '/registro'}>{registro ? 'Inicia sesión' : 'Regístrate'}</Link>
      </p>
    </div>
  )
}

export default AccesoPage
