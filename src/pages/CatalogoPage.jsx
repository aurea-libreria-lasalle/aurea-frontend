import { useContext, useEffect, useState } from 'react'
import ProductoCard from '../components/ProductoCard'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { CarritoContext } from '../context/CarritoContext'
import { obtenerProductos } from '../services/productosService'
import { modoDemostracion } from '../services/api'

function CatalogoPage() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [intento, setIntento] = useState(0)
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todos')
  const { mensaje, setMensaje } = useContext(CarritoContext)

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarProductos() {
      try {
        const datos = await obtenerProductos({ signal: controlador.signal })
        setProductos(datos)
        setError(null)
      } catch (fallo) {
        if (fallo.name !== 'AbortError') setError(fallo.message)
      } finally {
        if (!controlador.signal.aborted) setCargando(false)
      }
    }

    cargarProductos()
    return () => controlador.abort()
  }, [intento])

  const categorias = ['Todos', ...new Set(productos.map((libro) => libro.categoria))]
  const filtrados = productos.filter(
    (libro) =>
      (categoria === 'Todos' || libro.categoria === categoria) &&
      `${libro.nombre} ${libro.autor}`
        .toLocaleLowerCase('es')
        .includes(busqueda.toLocaleLowerCase('es').trim()),
  )

  return (
    <div className="page-container catalog-page">
      <section className="catalog-intro">
        <div>
          <p className="eyebrow">Colección de clásicos</p>
          <h1>Libros que merecen un lugar en tu estante</h1>
          <div className="gold-rule" />
          <p className="intro-copy">Envío gratis a partir de $999.00 de compra.</p>
        </div>
        <label className="search-label">
          Buscar por título
          <input
            type="search"
            placeholder="Ej. Odisea"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
        </label>
      </section>
      {modoDemostracion && (
        <p className="demo-note">
          Vista de demostración · Los libros son ejemplos del canvas.
        </p>
      )}
      {mensaje && (
        <div className="success-message" role="status">
          {mensaje}
          <button type="button" onClick={() => setMensaje('')} aria-label="Cerrar aviso">
            ×
          </button>
        </div>
      )}
      {cargando ? (
        <Loader />
      ) : error ? (
        <MensajeError
          mensaje={error}
          onReintentar={() => {
            setCargando(true)
            setIntento((n) => n + 1)
          }}
        />
      ) : (
        <>
          <div className="filters">
            <div
              className="filter-buttons"
              role="group"
              aria-label="Filtrar por categoría"
            >
              {categorias.map((nombre) => (
                <button
                  key={nombre}
                  className={`filter-button${categoria === nombre ? ' active' : ''}`}
                  type="button"
                  onClick={() => setCategoria(nombre)}
                  aria-pressed={categoria === nombre}
                >
                  {nombre}
                </button>
              ))}
            </div>
            <span>
              {filtrados.length} {filtrados.length === 1 ? 'libro' : 'libros'}
            </span>
          </div>
          {filtrados.length ? (
            <div className="catalog-grid">
              {filtrados.map((libro) => (
                <ProductoCard key={libro.id} libro={libro} />
              ))}
            </div>
          ) : (
            <div className="state-box">
              <h2>No encontramos libros</h2>
              <p>Prueba otra búsqueda o categoría.</p>
              <button
                className="button button-outline"
                type="button"
                onClick={() => {
                  setBusqueda('')
                  setCategoria('Todos')
                }}
              >
                Ver todo el catálogo
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
export default CatalogoPage
