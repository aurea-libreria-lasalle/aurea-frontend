import { api } from './api'

export function registrarCliente(datos) {
  return api('/auth/registro', { method: 'POST', body: JSON.stringify(datos) })
}

export function acceder(datos) {
  return api('/auth/login', { method: 'POST', body: JSON.stringify(datos) })
}
