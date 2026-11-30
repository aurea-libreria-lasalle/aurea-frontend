import { useEffect, useRef, useState } from 'react'
import FormularioBase from '../components/FormularioBase'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import {
  crearProducto, actualizarProducto, desactivarProducto, obtenerCategorias,
} from '../services/adminService'
import { obtenerProductos } from '../services/productosService'
import { formatoMoneda } from '../utils/formatoMoneda'

// Datos que espera la API al crear o editar (CrearProductoDto / ActualizarProductoDto)
function aDatosApi(producto) {
  return {
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    precio: Number(producto.precio),
    stock: Number(producto.stock),
    imagenUrl: producto.imagenUrl || '',
    categoriaId: Number(producto.categoriaId),
  }
}

function AdminProductosPage() {
  const [productos, setProductos] = useState([])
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
    Promise.all([obtenerProductos(), obtenerCategorias()])
      .then(([listaProductos, listaCategorias]) => {
        if (!vigente) return
        setProductos(listaProductos)
        setCategorias(listaCategorias)
      })
      .catch((fallo) => vigente && setError(fallo.message))
      .finally(() => vigente && setCargando(false))
    return () => { vigente = false }
  }, [intento])

  function reintentar() {
    setError('')
    setCargando(true)
    setIntento((actual) => actual + 1)
  }

  async function recargarProductos() {
    setProductos(await obtenerProductos())
  }

  function editar(producto) {
    setErrorAccion('')
    setAviso('')
    setEditando(producto)
    formularioRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Solo se ofrecen categorías activas; si el libro ya tenía una inactiva, se conserva para no perderla
  const opcionesCategoria = categorias
    .filter((categoria) => categoria.activa || categoria.id === editando?.categoriaId)
    .map((categoria) => ({
      valor: String(categoria.id),
      etiqueta: categoria.activa ? categoria.nombre : `${categoria.nombre} (inactiva)`,
    }))

  const campos = [
    { nombre: 'nombre', etiqueta: 'Nombre del libro', valor: editando?.nombre, obligatorio: true },
    {
      nombre: 'descripcion', etiqueta: 'Descripción', tipo: 'textarea',
      valor: editando?.descripcion, obligatorio: true,
    },
    {
      nombre: 'precio', etiqueta: 'Precio', tipo: 'number', min: 0.01,
      step: '0.01', valor: editando?.precio, obligatorio: true,
    },
    {
      // Al dar de alta un libro el stock debe ser mayor a 0; al editar se permite 0 para marcarlo agotado
      nombre: 'stock', etiqueta: 'Stock', tipo: 'number', entero: true,
      min: editando ? 0 : 1, step: '1', valor: editando?.stock, obligatorio: true,
      mensajeMin: editando ? 'El stock no puede ser negativo.' : 'El stock debe ser mayor a 0.',
    },
    { nombre: 'imagenUrl', etiqueta: 'URL de la portada', tipo: 'url', valor: editando?.imagenUrl },
    {
      nombre: 'categoriaId', etiqueta: 'Categoría', opciones: opcionesCategoria,
      valor: editando ? String(editando.categoriaId) : '', obligatorio: true,
    },
  ]

  async function guardar(valores) {
    const datos = aDatosApi(valores)
    if (editando) {
      // Se conserva el estado actual: editar no reactiva un libro desactivado
      await actualizarProducto(editando.id, { ...datos, activo: editando.activo })
    } else {
      await crearProducto(datos)
    }
    await recargarProductos()
    setAviso(editando ? 'Libro actualizado.' : 'Libro agregado.')
    setEditando(null)
    setFormularioId((actual) => actual + 1) // vuelve a montar el formulario vacío
  }

  async function desactivar(producto) {
    if (!window.confirm(`¿Desactivar "${producto.nombre}"? Dejará de aparecer en el catálogo.`)) return
    setErrorAccion('')
    try {
      await desactivarProducto(producto.id)
      await recargarProductos()
    } catch (fallo) {
      setErrorAccion(fallo.message)
    }
  }

  async function reactivar(producto) {
    setErrorAccion('')
    try {
      await actualizarProducto(producto.id, { ...aDatosApi(producto), activo: true })
      await recargarProductos()
    } catch (fallo) {
      setErrorAccion(fallo.message)
    }
  }

  if (cargando) return <Loader texto="Cargando productos…" />

  if (error) {
    return (
      <MensajeError
        titulo="No pudimos cargar los productos"
        mensaje={error}
        onReintentar={reintentar}
      />
    )
  }

  return (
    <>
      <p className="eyebrow">Administración</p>
      <h1>Productos</h1>
      {errorAccion && <p className="form-error" role="alert">{errorAccion}</p>}
      {aviso && <p className="form-success" role="status">{aviso}</p>}
      {productos.length ? (
        <div className="simple-list">
          {productos.map((producto) => (
            <article className="simple-card order-row" key={producto.id}>
              <div>
                <h2>{producto.nombre}</h2>
                <p>
                  {producto.categoria} · {formatoMoneda(producto.precio)} · Stock: {producto.stock}
                </p>
              </div>
              <div className="row-actions">
                {!producto.activo && <span className="status status-cancelado">Inactivo</span>}
                <button className="text-button" type="button" onClick={() => editar(producto)}>
                  Editar
                </button>
                {producto.activo ? (
                  <button className="text-button" type="button" onClick={() => desactivar(producto)}>
                    Desactivar
                  </button>
                ) : (
                  <button className="text-button" type="button" onClick={() => reactivar(producto)}>
                    Reactivar
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-message">Todavía no hay libros. Agrega el primero con el formulario.</p>
      )}
      <section className="form-section" ref={formularioRef}>
        <h2>{editando ? `Editar "${editando.nombre}"` : 'Agregar producto'}</h2>
        <FormularioBase
          key={editando ? `editar-${editando.id}` : `nuevo-${formularioId}`}
          campos={campos}
          boton="Guardar producto"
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

export default AdminProductosPage
