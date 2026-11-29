const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
export const isDemo = !API_URL

export async function api(ruta, opciones = {}) {
  if (!API_URL) throw new Error('La API no está configurada')
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: { 'Content-Type': 'application/json', ...opciones.headers },
  })
  if (!respuesta.ok) {
    let problema = {}
    try {
      problema = await respuesta.json()
    } catch {
      /* La API puede no devolver JSON. */
    }
    throw new Error(problema.detail || problema.title || `Error ${respuesta.status}`)
  }
  return respuesta.status === 204 ? null : respuesta.json()
}
