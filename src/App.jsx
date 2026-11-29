import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CarritoProvider } from './context/CarritoProvider'
import { SesionProvider } from './context/SesionProvider'
import Header from './components/Header'
import Footer from './components/Footer'
import AdminLayout from './components/AdminLayout'
import CatalogoPage from './pages/CatalogoPage'
import ProductoPage from './pages/ProductoPage'
import CarritoPage from './pages/CarritoPage'
import AdminResumenPage from './pages/AdminResumenPage'
import AdminProductosPage from './pages/AdminProductosPage'
import AdminCategoriasPage from './pages/AdminCategoriasPage'
import AdminPedidosPage from './pages/AdminPedidosPage'
import AccesoPage from './pages/AccesoPage'
import CuentaPage from './pages/CuentaPage'
import DireccionesPage from './pages/DireccionesPage'
import CheckoutPage from './pages/CheckoutPage'
import MisPedidosPage from './pages/MisPedidosPage'
import PedidoDetallePage from './pages/PedidoDetallePage'
import NoEncontradaPage from './pages/NoEncontradaPage'
import RutaProtegida from './routes/RutaProtegida'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <SesionProvider>
        <CarritoProvider>
          <div className="app-shell">
            <Header />
            <main id="contenido">
              <Routes>
                <Route path="/" element={<CatalogoPage />} />
                <Route path="/catalogo" element={<CatalogoPage />} />
                <Route path="/catalogo/:id" element={<ProductoPage />} />
                <Route path="/login" element={<AccesoPage />} />
                <Route path="/registro" element={<AccesoPage registro />} />
                <Route path="/carrito" element={
                  <RutaProtegida><CarritoPage /></RutaProtegida>
                } />
                <Route path="/direcciones" element={
                  <RutaProtegida><DireccionesPage /></RutaProtegida>
                } />
                <Route path="/checkout" element={
                  <RutaProtegida><CheckoutPage /></RutaProtegida>
                } />
                <Route path="/mis-pedidos" element={
                  <RutaProtegida><MisPedidosPage /></RutaProtegida>
                } />
                <Route path="/mis-pedidos/:id" element={
                  <RutaProtegida><PedidoDetallePage /></RutaProtegida>
                } />
                <Route path="/mi-cuenta" element={
                  <RutaProtegida><CuentaPage /></RutaProtegida>
                } />
                <Route path="/admin" element={
                  <RutaProtegida soloAdmin><AdminLayout /></RutaProtegida>
                }>
                  <Route index element={<AdminResumenPage />} />
                  <Route path="productos" element={<AdminProductosPage />} />
                  <Route path="categorias" element={<AdminCategoriasPage />} />
                  <Route path="pedidos" element={<AdminPedidosPage />} />
                </Route>
                <Route path="*" element={<NoEncontradaPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CarritoProvider>
      </SesionProvider>
    </BrowserRouter>
  )
}

export default App
