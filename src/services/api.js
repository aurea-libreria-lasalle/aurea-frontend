const URL_API = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
export const modoDemostracion = !URL_API

export async function api(ruta, opciones = {}) {
  if (!URL_API) throw new Error('La API no está configurada')
  const token = localStorage.getItem('aurea_token')
  const respuesta = await fetch(`${URL_API}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opciones.headers,
    },
  })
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
