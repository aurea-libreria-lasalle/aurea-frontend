const URL_API = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '/api'

export async function api(ruta, opciones = {}) {
  const token = localStorage.getItem('aurea_token')
  let respuesta
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opciones.headers,
      },
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No se pudo conectar con la API. Comprueba que el backend esté encendido.', { cause: error })
  }
  if (!respuesta.ok) {
    let problema = {}
    try {
      problema = await respuesta.json()
    } catch {
      /* La API puede no devolver JSON. */
    }
    if (respuesta.status === 401 && !ruta.startsWith('/auth/')) {
      localStorage.removeItem('aurea_token')
      localStorage.removeItem('aurea_usuario')
      window.location.assign('/login')
    }
    throw new Error(problema.detail || problema.title || `Error ${respuesta.status}`)
  }
  return respuesta.status === 204 ? null : respuesta.json()
}
