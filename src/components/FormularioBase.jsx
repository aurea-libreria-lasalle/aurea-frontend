import { useState } from 'react'

function FormularioBase({ campos, boton = 'Guardar', onGuardar }) {
  const [valores, setValores] = useState(() =>
    Object.fromEntries(campos.map((campo) => [campo.nombre, campo.valor ?? ''])),
  )
  const [mensaje, setMensaje] = useState('')
  const [exito, setExito] = useState(false)
  const [enviando, setEnviando] = useState(false)

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((actuales) => ({ ...actuales, [name]: value }))
    setMensaje('')
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (
      valores.confirmarPassword !== undefined &&
      valores.password !== valores.confirmarPassword
    ) {
      setMensaje('Las contraseñas no coinciden.')
      return
    }
    setEnviando(true)
    try {
      await onGuardar(valores)
      setExito(true)
      setMensaje('Cambios guardados correctamente.')
    } catch (error) {
      setExito(false)
      setMensaje(error.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      {campos.map((campo) => (
        <label key={campo.nombre}>
          {campo.etiqueta}
          {campo.opciones ? (
            <select
              name={campo.nombre}
              value={valores[campo.nombre]}
              onChange={cambiar}
              required={campo.obligatorio}
            >
              <option value="">Selecciona una opción</option>
              {campo.opciones.map((opcion) => (
                <option key={opcion} value={opcion}>{opcion}</option>
              ))}
            </select>
          ) : campo.tipo === 'textarea' ? (
            <textarea
              name={campo.nombre}
              value={valores[campo.nombre]}
              onChange={cambiar}
              rows="3"
              required={campo.obligatorio}
            />
          ) : (
            <input
              name={campo.nombre}
              type={campo.tipo || 'text'}
              value={valores[campo.nombre]}
              onChange={cambiar}
              required={campo.obligatorio}
              min={campo.min}
              step={campo.step}
              minLength={campo.minLength}
            />
          )}
        </label>
      ))}
      {mensaje && (
        <p className={exito ? 'form-success' : 'form-error'} role={exito ? 'status' : 'alert'}>
          {mensaje}
        </p>
      )}
      <button className="button button-primary" type="submit" disabled={enviando}>
        {enviando ? 'Enviando…' : boton}
      </button>
    </form>
  )
}

export default FormularioBase
