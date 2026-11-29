import { useCallback, useEffect, useState } from 'react'
import Loader from '../components/Loader'
import MensajeError from '../components/MensajeError'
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
  { nombre: 'numeroInterior', etiqueta: 'Número interior (opcional)' },
  { nombre: 'colonia', etiqueta: 'Colonia', obligatorio: true },
  { nombre: 'ciudad', etiqueta: 'Ciudad', obligatorio: true },
  { nombre: 'estado', etiqueta: 'Estado', obligatorio: true },
  { nombre: 'codigoPostal', etiqueta: 'Código postal (5 dígitos)', obligatorio: true },
  { nombre: 'referencias', etiqueta: 'Referencias (opcional)', tipo: 'textarea' },
]

const valoresVacios = {
  calle: '',
  numeroExterior: '',
  numeroInterior: '',
  colonia: '',
  ciudad: '',
  estado: '',
  codigoPostal: '',
  referencias: '',
  predeterminada: false,
}

function FormDireccion({ inicial = valoresVacios, onGuardar, onCancelar, enviando }) {
  const [valores, setValores] = useState(inicial)
  const [errores, setErrores] = useState({})

  useEffect(() => {
    setValores(inicial)
    setErrores({})
  }, [inicial])

  function cambiar(e) {
    const { name, value, type, checked } = e.target
    const nuevoValor = type === 'checkbox' ? checked : value
    setValores((p) => ({ ...p, [name]: nuevoValor }))
    setErrores((p) => ({ ...p, [name]: '' }))
  }

  function validar() {
    const e = {}
    if (!valores.calle?.trim()) e.calle = 'La calle es obligatoria.'
    if (!valores.numeroExterior?.trim()) e.numeroExterior = 'El número exterior es obligatorio.'
    if (!valores.colonia?.trim()) e.colonia = 'La colonia es obligatoria.'
    if (!valores.ciudad?.trim()) e.ciudad = 'La ciudad es obligatoria.'
    if (!valores.estado?.trim()) e.estado = 'El estado es obligatorio.'
    if (!/^\d{5}$/.test((valores.codigoPostal || '').trim())) {
      e.codigoPostal = 'El código postal debe contener exactamente 5 dígitos numéricos.'
    }
    return e
  }

  function enviar(e) {
    e.preventDefault()
    const e2 = validar()
    if (Object.keys(e2).length) {
      setErrores(e2)
      return
    }
    onGuardar({
      ...valores,
      calle: valores.calle.trim(),
      numeroExterior: valores.numeroExterior.trim(),
      numeroInterior: valores.numeroInterior?.trim() || '',
      colonia: valores.colonia.trim(),
      ciudad: valores.ciudad.trim(),
      estado: valores.estado.trim(),
      codigoPostal: valores.codigoPostal.trim(),
      referencias: valores.referencias?.trim() || '',
      predeterminada: Boolean(valores.predeterminada),
    })
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      {camposFormulario.map((campo) => (
        <label key={campo.nombre} className="form-label">
          {campo.etiqueta}
          {campo.obligatorio && <span className="campo-requerido"> *</span>}
          {campo.tipo === 'textarea' ? (
            <textarea
              name={campo.nombre}
              value={valores[campo.nombre] || ''}
              onChange={cambiar}
              rows="2"
              className={errores[campo.nombre] ? 'input-error' : ''}
            />
          ) : (
            <input
              name={campo.nombre}
              type={campo.tipo || 'text'}
              value={valores[campo.nombre] || ''}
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

      <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '8px 0' }}>
        <input
          type="checkbox"
          name="predeterminada"
          checked={Boolean(valores.predeterminada)}
          onChange={cambiar}
        />
        <span>Marcar como dirección predeterminada</span>
      </label>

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
  const [editando, setEditando] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState('')

  const cargarDirecciones = useCallback(() => {
    if (modoDemostracion) {
      setCargando(false)
      return
    }
    setCargando(true)
    setError('')
    obtenerDirecciones()
      .then((datos) => setDirecciones(datos || []))
      .catch((fallo) => setError(fallo.message))
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => {
    cargarDirecciones()
  }, [cargarDirecciones])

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
        setExito('Dirección actualizada correctamente.')
      } else {
        await crearDireccion(datos)
        setExito('Dirección registrada correctamente.')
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
    if (!window.confirm('¿Deseas eliminar esta dirección de envío?')) return
    setError('')
    try {
      await eliminarDireccion(id)
      setDirecciones((actuales) => actuales.filter((d) => d.id !== id))
      setExito('Dirección eliminada.')
      setTimeout(() => setExito(''), 3000)
    } catch (fallo) {
      setError(fallo.message)
    }
  }

  async function marcarPredeterminada(direccion) {
    if (direccion.predeterminada) return
    setError('')
    try {
      await actualizarDireccion(direccion.id, {
        calle: direccion.calle,
        numeroExterior: direccion.numeroExterior,
        numeroInterior: direccion.numeroInterior || '',
        colonia: direccion.colonia,
        ciudad: direccion.ciudad,
        estado: direccion.estado,
        codigoPostal: direccion.codigoPostal,
        referencias: direccion.referencias || '',
        predeterminada: true,
      })
      setExito('Dirección establecida como predeterminada.')
      setDirecciones(await obtenerDirecciones())
      setTimeout(() => setExito(''), 3000)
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
        codigoPostal: String(direccionEnEdicion.codigoPostal || ''),
        referencias: direccionEnEdicion.referencias || '',
        predeterminada: Boolean(direccionEnEdicion.predeterminada),
      }
    : valoresVacios

  return (
    <div className="page-container content-page">
      <p className="eyebrow">Mi espacio</p>
      <h1>Direcciones de envío</h1>

      {modoDemostracion && (
        <p className="demo-note">Podrás guardar direcciones cuando esté lista la API.</p>
      )}
      {error && !cargando && !direcciones.length ? (
        <MensajeError
          titulo="No pudimos cargar tus direcciones"
          mensaje={error}
          onReintentar={cargarDirecciones}
        />
      ) : null}

      {error && (cargando || direcciones.length > 0) && (
        <p className="form-error" role="alert">{error}</p>
      )}
      {exito && <p className="form-success" role="status">{exito}</p>}

      {cargando ? (
        <Loader texto="Cargando direcciones…" />
      ) : direcciones.length ? (
        <div className="simple-list">
          {direcciones.map((direccion) => (
            <article key={direccion.id} className="simple-card">
              <div>
                <h2>
                  {direccion.calle} {direccion.numeroExterior}
                  {direccion.numeroInterior ? ` Int. ${direccion.numeroInterior}` : ''}
                </h2>
                <p>
                  {direccion.colonia}, {direccion.ciudad}, {direccion.estado} CP {direccion.codigoPostal}
                </p>
                {direccion.referencias && <p className="muted">{direccion.referencias}</p>}
                {direccion.predeterminada ? (
                  <p className="eyebrow" style={{ color: 'var(--oro-texto)', fontWeight: 600 }}>
                    ★ Dirección predeterminada
                  </p>
                ) : null}
              </div>
              <div className="card-actions" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
                {!direccion.predeterminada && (
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => marcarPredeterminada(direccion)}
                  >
                    Establecer como predeterminada
                  </button>
                )}
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setEditando(editando === direccion.id ? null : direccion.id)}
                >
                  {editando === direccion.id ? 'Cancelar edición' : 'Editar'}
                </button>
                <button
                  className="text-button text-danger"
                  type="button"
                  onClick={() => eliminar(direccion.id)}
                >
                  Eliminar
                </button>
              </div>
              {editando === direccion.id && (
                <div className="edit-inline" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--linea)' }}>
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
      ) : !cargando && !error ? (
        <p className="empty-message">Aún no tienes direcciones registradas.</p>
      ) : null}

      {!editando && (
        <section className="form-section">
          <h2>Agregar nueva dirección</h2>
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
