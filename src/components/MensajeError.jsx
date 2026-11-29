function MensajeError({ mensaje, onReintentar }) {
  return (
    <div className="state-box" role="alert">
      <h2>No pudimos cargar los libros</h2>
      <p>{mensaje}</p>
      <button className="button button-outline" onClick={onReintentar}>
        Reintentar
      </button>
    </div>
  )
}
export default MensajeError
