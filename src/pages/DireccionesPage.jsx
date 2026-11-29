import { useEffect, useState } from 'react'
import Loader from '../components/Loader'
import { modoDemostracion } from '../services/api'
import {
  actualizarDireccion,
  crearDireccion,
  eliminarDireccion,
  obtenerDirecciones,
} from '../services/clienteService'

const camposFormulario = [
  { nombre: 'calle', etiqueta: 'Calle', obligatorio: true },
  { nombre: 'numeroExterior', etiqueta: 'Número exterior', obligatorio: true },
  { nombre: 'numeroInterior', etiqueta: 'Número interior' },
  { nombre: 'colonia', etiqueta: 'Colonia', obligatorio: true },
  { nombre: 'ciudad', etiqueta: 'Ciudad', obligatorio: true },
  { nombre: 'estado', etiqueta: 'Estado', obligatorio: true },
  { nombre: 'codigoPostal', etiqueta: 'Código postal', obligatorio: true },
  { nombre: 'referencias', etiqueta: 'Referencias (opcional)', tipo: 'textarea' },
]

const valoresVacios = Object.fromEntries(camposFormulario.map((c) => [c.nombre, '']))

function FormDireccion({ inicial = valoresVacios, onGuardar, onCancelar, enviando }) {
  const [valores, setValores] = useState(inicial)
  const [errores, setErrores] = useState({})

  useEffect(() => { setValores(inicial) }, [inicial])

  function cambiar(e) {
    const { name, value } = e.target
    setValores((p) => ({ ...p, [name]: value }))
    setErrores((p) => ({ ...p, [name]: '' }))
  }

  function validar() {
    const e = {}
    if (!/^\d{5}$/.test(valores.codigoPostal))
      e.codigoPostal = 'El código postal debe tener 5 dígitos.'
    return e
  }

  function enviar(e) {
    e.preventDefault()
    const e2 = validar()
    if (Object.keys(e2).length) { setErrores(e2); return }
    onGuardar(valores)
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      {camposFormulario.map((campo) => (
        <label key={campo.nombre} className="form-label">
          {campo.etiqueta}
          {campo.tipo === 'textarea' ? (
            <textarea
              name={campo.nombre}
              value={valores[campo.nombre]}
              onChange={cambiar}
              rows="2"
            />
          ) : (
            <input
              name={campo.nombre}
              type={campo.tipo || 'text'}
              value={valores[campo.nombre]}
              onChange={cambiar}
              required={campo.obligatorio}
              className={errores[campo.nombre] ? 'input-error' : ''}
            />
          )}
          {errores[campo.nombre] && (
            <span className="campo-error-msg">{errores[campo.nombre]}</span>
          )}
        </label>
      ))}
      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Guardar dirección'}
        </button>
        {onCancelar && (
          <button className="button button-outline" type="button" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}

function DireccionesPage() {
  const [direcciones, setDirecciones] = useState([])
  const [cargando, setCargando] = useState(!modoDemostracion)
  const [error, setError] = useState('')
  const [editando, setEditando] = useState(null) // id de dirección en edición
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState('')

  useEffect(() => {
    if (modoDemostracion) return
    obtenerDirecciones()
      .then(setDirecciones)
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [])

  async function guardar(datos) {
    if (modoDemostracion) {
      setError('La API aún no está disponible. La dirección no se guardó.')
      return
    }
    setEnviando(true)
    setError('')
    try {
      if (editando) {
        await actualizarDireccion(editando, datos)
        setExito('Dirección actualizada.')
      } else {
        await crearDireccion(datos)
        setExito('Dirección guardada.')
      }
      setDirecciones(await obtenerDirecciones())
      setEditando(null)
      setTimeout(() => setExito(''), 3000)
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setEnviando(false)
    }
  }

  async function eliminar(id) {
    if (!window.confirm('¿Eliminar esta dirección?')) return
    setError('')
    try {
      await eliminarDireccion(id)
      setDirecciones((actuales) => actuales.filter((d) => d.id !== id))
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  const direccionEnEdicion = direcciones.find((d) => d.id === editando)
  const valorInicial = editando && direccionEnEdicion
    ? {
        calle: direccionEnEdicion.calle || '',
        numeroExterior: direccionEnEdicion.numeroExterior || '',
        numeroInterior: direccionEnEdicion.numeroInterior || '',
        colonia: direccionEnEdicion.colonia || '',
        ciudad: direccionEnEdicion.ciudad || '',
        estado: direccionEnEdicion.estado || '',
        codigoPostal: direccionEnEdicion.codigoPostal || '',
        referencias: direccionEnEdicion.referencias || '',
      }
    : valoresVacios

  return (
    <div className="page-container content-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Direcciones de envío</h1>

      {modoDemostracion && (
        <p className="demo-note">Podrás guardar direcciones cuando esté lista la API.</p>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      {exito && <p className="form-success" role="status">{exito}</p>}

      {cargando ? (
        <Loader texto="Cargando direcciones…" />
      ) : direcciones.length ? (
        <div className="simple-list">
          {direcciones.map((direccion) => (
            <article key={direccion.id} className="simple-card">
              <div>
                <h2>{direccion.calle} {direccion.numeroExterior}
                  {direccion.numeroInterior ? ` Int. ${direccion.numeroInterior}` : ''}
                </h2>
                <p>{direccion.colonia}, {direccion.ciudad}, {direccion.estado} CP {direccion.codigoPostal}</p>
                {direccion.referencias && <p className="muted">{direccion.referencias}</p>}
                {direccion.predeterminada && <p className="eyebrow">Predeterminada</p>}
              </div>
              <div className="card-actions">
                <button
                  className="text-button"
                  onClick={() => setEditando(editando === direccion.id ? null : direccion.id)}
                >
                  {editando === direccion.id ? 'Cancelar edición' : 'Editar'}
                </button>
                <button className="text-button text-danger" onClick={() => eliminar(direccion.id)}>
                  Eliminar
                </button>
              </div>
              {editando === direccion.id && (
                <div className="edit-inline">
                  <h3>Editar dirección</h3>
                  <FormDireccion
                    inicial={valorInicial}
                    onGuardar={guardar}
                    onCancelar={() => setEditando(null)}
                    enviando={enviando}
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-message">Aún no tienes direcciones registradas.</p>
      )}

      {!editando && (
        <section className="form-section">
          <h2>Agregar dirección</h2>
          <FormDireccion
            onGuardar={guardar}
            enviando={enviando}
          />
        </section>
      )}
    </div>
  )
}

export default DireccionesPage
