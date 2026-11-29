import { useEffect, useState } from 'react'
import FormularioBase from '../components/FormularioBase'
import Loader from '../components/Loader'
import { librosDemo } from '../data/librosDemo'
import { modoDemostracion } from '../services/api'
import { obtenerCategorias, crearCategoria, actualizarCategoria, desactivarCategoria } from '../services/adminService'

const categoriasDemo = [...new Set(librosDemo.map((libro) => libro.categoria))]
  .map((nombre, indice) => ({ id: indice + 1, nombre, descripcion: '' }))

function AdminCategoriasPage() {
  const [categorias, setCategorias] = useState(modoDemostracion ? categoriasDemo : [])
  const [editando, setEditando] = useState(null)
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [error, setError] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerCategorias()
      .then(setCategorias)
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [])

  const campos = [
    { nombre: 'nombre', etiqueta: 'Nombre de categoría', valor: editando?.nombre, obligatorio: true },
    { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', valor: editando?.descripcion },
  ]

  async function guardar(datos) {
    if (modoDemostracion) throw new Error('La API aún no está disponible. La categoría no se guardó.')
    if (editando) await actualizarCategoria(editando.id, datos)
    else await crearCategoria(datos)
    setCategorias(await obtenerCategorias())
    setEditando(null)
  }

  async function desactivar(id) {
    try {
      await desactivarCategoria(id)
      setCategorias(await obtenerCategorias())
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  return (
    <>
      <p className="eyebrow">Administración</p>
      <h1>Categorías</h1>
      {modoDemostracion && <p className="demo-note">Categorías de ejemplo. Guardar y desactivar requieren la API.</p>}
      {cargando ? (
        <Loader texto="Cargando categorías…" />
      ) : categorias.length ? (
        <div className="simple-list">
          {categorias.map((categoria) => (
            <article className="simple-card order-row" key={categoria.id}>
              <div>
                <h2>{categoria.nombre}</h2>
                <p>{categoria.descripcion}</p>
              </div>
              <button className="text-button" onClick={() => setEditando(categoria)}>
                Editar
              </button>
              <button
                className="text-button"
                onClick={() => desactivar(categoria.id)}
                disabled={modoDemostracion}
              >
                Desactivar
              </button>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-message">No hay categorías para mostrar.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="form-section">
        <h2>{editando ? 'Editar categoría' : 'Agregar categoría'}</h2>
        <FormularioBase
          key={editando?.id || 'nueva'}
          campos={campos}
          boton="Guardar categoría"
          onGuardar={guardar}
        />
        {editando && (
          <button className="text-button" onClick={() => setEditando(null)}>
            Cancelar edición
          </button>
        )}
      </section>
    </>
  )
}

export default AdminCategoriasPage
