import { useEffect, useState } from 'react'
import FormularioBase from '../components/FormularioBase'
import Loader from '../components/Loader'
import { librosDemo } from '../data/librosDemo'
import { modoDemostracion } from '../services/api'
import { crearProducto, actualizarProducto, desactivarProducto } from '../services/adminService'
import { obtenerProductos } from '../services/productosService'
import { formatoMoneda } from '../utils/formatoMoneda'

function AdminProductosPage() {
  const [productos, setProductos] = useState(modoDemostracion ? librosDemo : [])
  const [editando, setEditando] = useState(null)
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [error, setError] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerProductos()
      .then(setProductos)
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [])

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
    { nombre: 'stock', etiqueta: 'Stock', tipo: 'number', min: 0, valor: editando?.stock, obligatorio: true },
    { nombre: 'imagenUrl', etiqueta: 'URL de la imagen', tipo: 'url', valor: editando?.imagenUrl },
    {
      nombre: 'categoriaId', etiqueta: 'ID de categoría', tipo: 'number',
      min: 1, valor: editando?.categoriaId, obligatorio: true,
    },
  ]

  async function guardar(valores) {
    if (modoDemostracion) throw new Error('La API aún no está disponible. El libro no se guardó.')
    const datos = {
      ...valores,
      precio: Number(valores.precio),
      stock: Number(valores.stock),
      categoriaId: Number(valores.categoriaId),
    }
    if (editando) await actualizarProducto(editando.id, datos)
    else await crearProducto(datos)
    setProductos(await obtenerProductos())
    setEditando(null)
  }

  async function desactivar(id) {
    try {
      await desactivarProducto(id)
      setProductos(await obtenerProductos())
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  return (
    <>
      <p className="eyebrow">Administración</p>
      <h1>Productos</h1>
      {modoDemostracion && <p className="demo-note">Lista de ejemplo. Guardar y desactivar requieren la API.</p>}
      {cargando ? (
        <Loader texto="Cargando productos…" />
      ) : productos.length ? (
        <div className="simple-list">
          {productos.map((producto) => (
            <article className="simple-card order-row" key={producto.id}>
              <div>
                <h2>{producto.nombre}</h2>
                <p>{formatoMoneda(producto.precio)} · Stock: {producto.stock}</p>
              </div>
              <button className="text-button" onClick={() => setEditando(producto)}>
                Editar
              </button>
              <button
                className="text-button"
                onClick={() => desactivar(producto.id)}
                disabled={modoDemostracion}
              >
                Desactivar
              </button>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-message">No hay productos para mostrar.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="form-section">
        <h2>{editando ? 'Editar producto' : 'Agregar producto'}</h2>
        <FormularioBase
          key={editando?.id || 'nuevo'}
          campos={campos}
          boton="Guardar producto"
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

export default AdminProductosPage
