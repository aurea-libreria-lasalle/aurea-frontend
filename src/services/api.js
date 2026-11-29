const URL_API = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
export const modoDemostracion = !URL_API

export async function api(ruta, opciones = {}) {
  if (!URL_API) throw new Error('La API no está configurada')
  const respuesta = await fetch(`${URL_API}${ruta}`, {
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
