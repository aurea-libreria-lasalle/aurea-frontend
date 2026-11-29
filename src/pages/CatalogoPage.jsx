import { useContext, useEffect, useState } from 'react'
import ProductoCard from '../components/ProductoCard'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
import { CarritoContext } from '../context/CarritoContext'
import { obtenerCategoriasCatalogo, obtenerProductos } from '../services/productosService'
import { modoDemostracion } from '../services/api'

function CatalogoPage() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [errorCategorias, setErrorCategorias] = useState('')
  const [intento, setIntento] = useState(0)
  const [intentoCategorias, setIntentoCategorias] = useState(0)
  const [busqueda, setBusqueda] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const { mensaje, setMensaje, errorCarrito } = useContext(CarritoContext)

  useEffect(() => {
    const controlador = new AbortController()
    obtenerCategoriasCatalogo({ signal: controlador.signal })
      .then((datos) => {
        setCategorias(datos)
        setErrorCategorias('')
      })
      .catch((fallo) => {
        if (fallo.name !== 'AbortError') setErrorCategorias(fallo.message)
      })
    return () => controlador.abort()
  }, [intentoCategorias])

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarProductos() {
      try {
        const datos = await obtenerProductos({
          categoriaId,
          buscar: busqueda,
          signal: controlador.signal,
        })
        setProductos(datos)
        setError(null)
      } catch (fallo) {
        if (fallo.name !== 'AbortError') setError(fallo.message)
      } finally {
        if (!controlador.signal.aborted) setCargando(false)
      }
    }

    const espera = setTimeout(cargarProductos, 250)
    return () => {
      clearTimeout(espera)
      controlador.abort()
    }
  }, [categoriaId, busqueda, intento])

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
            onChange={(evento) => {
              setBusqueda(evento.target.value)
              setCargando(true)
            }}
          />
        </label>
      </section>
      {modoDemostracion && (
        <p className="demo-note">
          El catálogo mostrará los libros cuando se conecte la API del equipo.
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
      {errorCarrito && <p className="form-error" role="alert">{errorCarrito}</p>}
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
          {errorCategorias && (
            <p className="form-error" role="alert">
              No se cargaron las categorías: {errorCategorias}{' '}
              <button type="button" onClick={() => setIntentoCategorias((n) => n + 1)}>
                Reintentar
              </button>
            </p>
          )}
          <div className="filters">
            <div
              className="filter-buttons"
              role="group"
              aria-label="Filtrar por categoría"
            >
              {[{ id: '', nombre: 'Todos' }, ...categorias].map((categoria) => (
                <button
                  key={categoria.id || 'todos'}
                  className={`filter-button${categoriaId === String(categoria.id) ? ' active' : ''}`}
                  type="button"
                  onClick={() => {
                    if (categoriaId !== String(categoria.id)) {
                      setCategoriaId(String(categoria.id))
                      setCargando(true)
                    }
                  }}
                  aria-pressed={categoriaId === String(categoria.id)}
                >
                  {categoria.nombre}
                </button>
              ))}
            </div>
            <span>
              {productos.length} {productos.length === 1 ? 'libro' : 'libros'}
            </span>
          </div>
          {productos.length ? (
            <div className="catalog-grid">
              {productos.map((libro) => (
                <ProductoCard key={libro.id} libro={libro} />
              ))}
            </div>
          ) : (
            <div className="state-box">
              <h2>{modoDemostracion ? 'Catálogo pendiente de conexión' : 'No encontramos libros'}</h2>
              <p>{modoDemostracion
                ? 'Los productos aparecerán aquí cuando esté lista la API.'
                : 'Prueba otra búsqueda o categoría.'}</p>
              {!modoDemostracion && (
                <button
                  className="button button-outline"
                  type="button"
                  onClick={() => {
                    if (busqueda || categoriaId) {
                      setBusqueda('')
                      setCategoriaId('')
                    } else {
                      setIntento((n) => n + 1)
                    }
                    setCargando(true)
                  }}
                >
                  Ver todo el catálogo
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
export default CatalogoPage
