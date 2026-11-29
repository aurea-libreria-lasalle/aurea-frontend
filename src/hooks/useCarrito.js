import { useContext } from 'react'
import { CarritoContext } from '../context/CarritoContextValue'

export function useCarrito() { return useContext(CarritoContext) }
