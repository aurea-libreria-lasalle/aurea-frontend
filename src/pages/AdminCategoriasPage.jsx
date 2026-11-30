import { useEffect, useRef, useState } from 'react'
import FormularioBase from '../components/FormularioBase'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import {
  obtenerCategorias, crearCategoria, actualizarCategoria, desactivarCategoria,
} from '../services/adminService'

function AdminCategoriasPage() {
  const [categorias, setCategorias] = useState([])
  const [editando, setEditando] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [intento, setIntento] = useState(0)
  const [aviso, setAviso] = useState('')
  const [formularioId, setFormularioId] = useState(0)
  const formularioRef = useRef(null)

  useEffect(() => {
    let vigente = true
    obtenerCategorias()
      .then((lista) => vigente && setCategorias(lista))
      .catch((fallo) => vigente && setError(fallo.message))
      .finally(() => vigente && setCargando(false))
    return () => { vigente = false }
  }, [intento])

  function reintentar() {
    setError('')
    setCargando(true)
    setIntento((actual) => actual + 1)
  }

  async function recargarCategorias() {
    setCategorias(await obtenerCategorias())
  }

  function editar(categoria) {
    setErrorAccion('')
    setAviso('')
    setEditando(categoria)
    formularioRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const campos = [
    { nombre: 'nombre', etiqueta: 'Nombre de categoría', valor: editando?.nombre, obligatorio: true },
    { nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea', valor: editando?.descripcion },
  ]

  async function guardar(valores) {
    const datos = { nombre: valores.nombre, descripcion: valores.descripcion || '' }
    if (editando) {
      // Se conserva el estado actual: editar no reactiva una categoría desactivada
      await actualizarCategoria(editando.id, { ...datos, activa: editando.activa })
    } else {
      await crearCategoria(datos)
    }
    await recargarCategorias()
    setAviso(editando ? 'Categoría actualizada.' : 'Categoría agregada.')
    setEditando(null)
    setFormularioId((actual) => actual + 1) // vuelve a montar el formulario vacío
  }

  async function desactivar(categoria) {
    if (!window.confirm(`¿Desactivar "${categoria.nombre}"? Ya no se podrá elegir para libros nuevos.`)) return
    setErrorAccion('')
    try {
      await desactivarCategoria(categoria.id)
      await recargarCategorias()
    } catch (fallo) {
      setErrorAccion(fallo.message)
    }
  }

  async function reactivar(categoria) {
    setErrorAccion('')
    try {
      await actualizarCategoria(categoria.id, {
        nombre: categoria.nombre,
        descripcion: categoria.descripcion || '',
        activa: true,
      })
      await recargarCategorias()
    } catch (fallo) {
      setErrorAccion(fallo.message)
    }
  }

  if (cargando) return <Loader texto="Cargando categorías…" />

  if (error) {
    return (
      <MensajeError
        titulo="No pudimos cargar las categorías"
        mensaje={error}
        onReintentar={reintentar}
      />
    )
  }

  return (
    <>
      <p className="eyebrow">Administración</p>
      <h1>Categorías</h1>
      {errorAccion && <p className="form-error" role="alert">{errorAccion}</p>}
      {aviso && <p className="form-success" role="status">{aviso}</p>}
      {categorias.length ? (
        <div className="simple-list">
          {categorias.map((categoria) => (
            <article className="simple-card order-row" key={categoria.id}>
              <div>
                <h2>{categoria.nombre}</h2>
                <p>{categoria.descripcion || 'Sin descripción'}</p>
              </div>
              <div className="row-actions">
                {!categoria.activa && <span className="status status-cancelado">Inactiva</span>}
                <button className="text-button" type="button" onClick={() => editar(categoria)}>
                  Editar
                </button>
                {categoria.activa ? (
                  <button className="text-button" type="button" onClick={() => desactivar(categoria)}>
                    Desactivar
                  </button>
                ) : (
                  <button className="text-button" type="button" onClick={() => reactivar(categoria)}>
                    Reactivar
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-message">Todavía no hay categorías. Agrega la primera con el formulario.</p>
      )}
      <section className="form-section" ref={formularioRef}>
        <h2>{editando ? `Editar "${editando.nombre}"` : 'Agregar categoría'}</h2>
        <FormularioBase
          key={editando ? `editar-${editando.id}` : `nueva-${formularioId}`}
          campos={campos}
          boton="Guardar categoría"
          onGuardar={guardar}
        />
        {editando && (
          <button className="text-button" type="button" onClick={() => setEditando(null)}>
            Cancelar edición
          </button>
        )}
      </section>
    </>
  )
}

export default AdminCategoriasPage
