import { useState } from 'react'

function validarCampo(campo, valorBruto) {
  const texto = String(valorBruto ?? '').trim()

  if (campo.obligatorio && !texto) {
    return `El campo ${campo.etiqueta.toLowerCase()} es obligatorio.`
  }
  if (!texto) return ''

  if (campo.tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
    return 'Ingresa un correo electrónico válido.'
  }

  if (campo.tipo === 'tel' && !/^\d{7,15}$/.test(texto.replace(/\s|-/g, ''))) {
    return 'Ingresa un teléfono válido (7–15 dígitos).'
  }

  if (campo.tipo === 'url' && !/^(https?:\/\/|\/)\S+$/i.test(texto)) {
    return 'Ingresa una URL válida (http://, https://) o ruta del servidor (/libros/...).'
  }

  if (campo.tipo === 'number') {
    const numero = Number(texto)
    if (Number.isNaN(numero)) {
      return 'Ingresa un número válido.'
    }
    if (campo.min !== undefined && numero < campo.min) {
      if (campo.mensajeMin) return campo.mensajeMin
      if (campo.nombre === 'precio') {
        return 'El precio debe ser mayor a $0.00.'
      }
      return `El valor mínimo permitido es ${campo.min}.`
    }
    if (campo.entero && !Number.isInteger(numero)) {
      return 'Ingresa un número entero.'
    }
  }

  if (campo.minLength && texto.length < campo.minLength) {
    return `Debe tener al menos ${campo.minLength} caracteres.`
  }

  return ''
}

function FormularioBase({ campos, boton = 'Guardar', onGuardar }) {
  const [valores, setValores] = useState(() =>
    Object.fromEntries(campos.map((campo) => [campo.nombre, campo.valor ?? ''])),
  )
  const [erroresCampo, setErroresCampo] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [exito, setExito] = useState(false)
  const [enviando, setEnviando] = useState(false)

  function cambiar(evento) {
    const { name, value } = evento.target
    setValores((actuales) => ({ ...actuales, [name]: value }))
    setErroresCampo((actuales) => ({ ...actuales, [name]: '' }))
    setMensaje('')
  }

  function validarFormulario() {
    const errores = {}
    for (const campo of campos) {
      const error = validarCampo(campo, valores[campo.nombre])
      if (error) errores[campo.nombre] = error
    }
    if (
      valores.confirmarPassword !== undefined &&
      valores.password !== valores.confirmarPassword
    ) {
      errores.confirmarPassword = 'Las contraseñas no coinciden.'
    }
    return errores
  }

  async function enviar(evento) {
    evento.preventDefault()
    const errores = validarFormulario()
    if (Object.keys(errores).length) {
      setErroresCampo(errores)
      return
    }

    setEnviando(true)
    setMensaje('')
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
    <form className="formulario" onSubmit={enviar} noValidate>
      {campos.map((campo) => (
        <label key={campo.nombre} className="form-label">
          <span>
            {campo.etiqueta}
            {campo.obligatorio && <span className="campo-requerido"> *</span>}
          </span>
          {campo.opciones ? (
            <select
              name={campo.nombre}
              value={valores[campo.nombre]}
              onChange={cambiar}
              required={campo.obligatorio}
              className={erroresCampo[campo.nombre] ? 'input-error' : ''}
            >
              <option value="">Selecciona una opción</option>
              {/* Cada opción puede ser texto ('Tarjeta') o { valor, etiqueta } ({ valor: 3, etiqueta: 'Aventura' }) */}
              {campo.opciones.map((opcion) => {
                const valor = typeof opcion === 'object' ? opcion.valor : opcion
                const etiqueta = typeof opcion === 'object' ? opcion.etiqueta : opcion
                return <option key={valor} value={valor}>{etiqueta}</option>
              })}
            </select>
          ) : campo.tipo === 'textarea' ? (
            <textarea
              name={campo.nombre}
              value={valores[campo.nombre]}
              onChange={cambiar}
              rows="3"
              required={campo.obligatorio}
              className={erroresCampo[campo.nombre] ? 'input-error' : ''}
            />
          ) : (
            <input
              name={campo.nombre}
              type={campo.tipo === 'url' ? 'text' : (campo.tipo || 'text')}
              value={valores[campo.nombre]}
              onChange={cambiar}
              required={campo.obligatorio}
              min={campo.min}
              step={campo.step}
              minLength={campo.minLength}
              className={erroresCampo[campo.nombre] ? 'input-error' : ''}
            />
          )}
          {erroresCampo[campo.nombre] && (
            <span className="campo-error-msg">{erroresCampo[campo.nombre]}</span>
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
