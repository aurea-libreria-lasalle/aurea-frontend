function Loader({ texto = 'Cargando catálogo…' }) {
  return (
    <div className="state-box" role="status">
      <span className="spinner" aria-hidden="true" />
      {texto}
    </div>
  )
}
export default Loader
