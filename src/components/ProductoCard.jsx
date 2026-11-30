import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { CarritoContext } from '../context/CarritoContext'
import { formatoMoneda } from '../utils/formatoMoneda'
import PortadaLibro from './PortadaLibro'

function ProductoCard({ libro }) {
  const { agregar } = useContext(CarritoContext)
  return (
    <article className="product-card">
      <Link
        className="cover-link"
        to={`/catalogo/${libro.id}`}
        aria-label={`Ver detalle de ${libro.nombre}`}
      >
        <PortadaLibro libro={libro} />
      </Link>
      <p className="eyebrow product-category">{libro.categoria}</p>
      <h2>
        <Link to={`/catalogo/${libro.id}`}>{libro.nombre}</Link>
      </h2>
      {libro.autor && <p className="author">{libro.autor}</p>}
      <p className="price">{formatoMoneda(libro.precio)}</p>
      <button
        className="button button-primary"
        type="button"
        disabled={libro.stock === 0}
        onClick={() => agregar(libro)}
      >
        {libro.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
      </button>
    </article>
  )
}
export default ProductoCard
