function MensajeError({ titulo = 'No pudimos cargar los libros', mensaje, onReintentar }) {
  return (
    <div className="state-box" role="alert">
      <h2>{titulo}</h2>
      <p>{mensaje}</p>
      {onReintentar && (
        <button className="button button-outline" onClick={onReintentar} type="button">
          Reintentar
        </button>
      )}
    </div>
  )
}
export default MensajeError

