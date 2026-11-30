import { resolverUrlImagen } from '../services/api'

function PortadaLibro({ libro, grande = false }) {
  const urlImagen = resolverUrlImagen(libro.imagenUrl)

  return (
    <div
      className={`book-cover${grande ? ' book-cover-large' : ''}`}
      style={{ '--cover-color': libro.color || '#5e1b24' }}
      role="img"
      aria-label={`Portada ilustrativa de ${libro.nombre}`}
    >
      <div className="book-cover-frame">
        <span>{libro.nombre}</span>
        <i />
      </div>
      {urlImagen && (
        <img
          key={urlImagen}
          className="book-cover-image"
          src={urlImagen}
          alt=""
          loading={grande ? 'eager' : 'lazy'}
          decoding="async"
          onError={(evento) => {
            evento.currentTarget.style.display = 'none'
          }}
        />
      )}
      {libro.stock === 0 && <span className="sold-out">AGOTADO</span>}
    </div>
  )
}
export default PortadaLibro
