import { api } from './api'

/**
 * Registra una nueva cuenta de cliente.
 * El body incluye: nombre, apellidos, email, telefono, password
 */
export function registrarCliente(datos) {
  return api('/auth/registro', { method: 'POST', body: JSON.stringify(datos) })
}

/**
 * Inicia sesión y devuelve { token, usuario }.
 */
export function acceder(datos) {
  return api('/auth/login', { method: 'POST', body: JSON.stringify(datos) })
}

/**
 * Obtiene los datos del usuario autenticado (perfil).
 */
export function obtenerPerfil() {
  return api('/auth/perfil')
}

/**
 * Actualiza el perfil del usuario autenticado.
 * El body incluye: nombre, apellidos, email, telefono
 */
export function actualizarPerfil(datos) {
  return api('/auth/perfil', { method: 'PUT', body: JSON.stringify(datos) })
}
