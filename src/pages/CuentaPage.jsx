import { useContext } from 'react'
import FormularioBase from '../components/FormularioBase'
import { SesionContext } from '../context/SesionContext'
import { modoDemostracion } from '../services/api'
import { guardarPerfil } from '../services/clienteService'

function CuentaPage() {
  const { usuario } = useContext(SesionContext)
  const campos = [
    { nombre: 'nombre', etiqueta: 'Nombre', valor: usuario?.nombre, obligatorio: true },
    { nombre: 'apellidos', etiqueta: 'Apellidos', valor: usuario?.apellidos, obligatorio: true },
    { nombre: 'email', etiqueta: 'Correo electrónico', tipo: 'email', valor: usuario?.email, obligatorio: true },
    { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', valor: usuario?.telefono, obligatorio: true },
  ]

  async function guardar(datos) {
    if (modoDemostracion) throw new Error('La API aún no está disponible. No se guardaron tus datos.')
    await guardarPerfil(datos)
  }

  return (
    <div className="page-container form-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Mi cuenta</h1>
      {modoDemostracion && <p className="demo-note">Vista del formulario. Tus datos no se guardan todavía.</p>}
      <FormularioBase campos={campos} boton="Guardar cambios" onGuardar={guardar} />
    </div>
  )
}
export default CuentaPage
