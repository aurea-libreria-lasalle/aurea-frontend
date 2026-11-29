import { useEffect, useState } from 'react'
import FormularioBase from '../components/FormularioBase'
import Loader from '../components/Loader'
import { modoDemostracion } from '../services/api'
import { crearDireccion, eliminarDireccion, obtenerDirecciones } from '../services/clienteService'

const campos = [
  { nombre: 'calle', etiqueta: 'Calle', obligatorio: true },
  { nombre: 'numeroExterior', etiqueta: 'Número exterior', obligatorio: true },
  { nombre: 'numeroInterior', etiqueta: 'Número interior' },
  { nombre: 'colonia', etiqueta: 'Colonia', obligatorio: true },
  { nombre: 'ciudad', etiqueta: 'Ciudad', obligatorio: true },
  { nombre: 'estado', etiqueta: 'Estado', obligatorio: true },
  { nombre: 'codigoPostal', etiqueta: 'Código postal', obligatorio: true },
  { nombre: 'referencias', etiqueta: 'Referencias', tipo: 'textarea' },
]

function DireccionesPage() {
  const [direcciones, setDirecciones] = useState([])
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [error, setError] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerDirecciones()
      .then(setDirecciones)
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [])

  async function guardar(datos) {
    if (modoDemostracion) throw new Error('La API aún no está disponible. La dirección no se guardó.')
    await crearDireccion(datos)
    setDirecciones(await obtenerDirecciones())
  }

  async function eliminar(id) {
    try {
      await eliminarDireccion(id)
      setDirecciones((actuales) => actuales.filter((direccion) => direccion.id !== id))
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  return (
    <div className="page-container content-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Direcciones</h1>
      {modoDemostracion && <p className="demo-note">Podrás guardar direcciones cuando esté lista la API.</p>}
      {cargando ? (
        <Loader texto="Cargando direcciones…" />
      ) : direcciones.length ? (
        <div className="simple-list">
          {direcciones.map((direccion) => (
            <article key={direccion.id} className="simple-card">
              <h2>{direccion.calle} {direccion.numeroExterior}</h2>
              <p>{direccion.colonia}, {direccion.ciudad}, {direccion.estado}</p>
              {direccion.predeterminada && <p className="eyebrow">Predeterminada</p>}
              <button className="text-button" onClick={() => eliminar(direccion.id)}>
                Eliminar
              </button>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-message">Aún no tienes direcciones registradas.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="form-section">
        <h2>Agregar dirección</h2>
        <FormularioBase campos={campos} boton="Guardar dirección" onGuardar={guardar} />
      </section>
    </div>
  )
}

export default DireccionesPage
