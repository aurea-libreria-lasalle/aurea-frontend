import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CarritoProvider } from './context/CarritoProvider'
import Header from './components/Header'
import Footer from './components/Footer'
import CatalogoPage from './pages/CatalogoPage'
import ProductoPage from './pages/ProductoPage'
import CarritoPage from './pages/CarritoPage'
import AdminResumenPage from './pages/AdminResumenPage'
import InfoPage from './pages/InfoPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <CarritoProvider>
        <div className="app-shell">
          <Header />
          <main id="contenido">
            <Routes>
              <Route path="/" element={<CatalogoPage />} />
              <Route path="/catalogo" element={<CatalogoPage />} />
              <Route path="/catalogo/:id" element={<ProductoPage />} />
              <Route path="/carrito" element={<CarritoPage />} />
              <Route path="/admin" element={<AdminResumenPage />} />
              <Route path="/mis-pedidos" element={<InfoPage titulo="Mis pedidos" />} />
              <Route path="/mi-cuenta" element={<InfoPage titulo="Mi cuenta" />} />
              <Route path="/checkout" element={<InfoPage titulo="Finalizar compra" />} />
              <Route path="*" element={<InfoPage titulo="Página no encontrada" />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </CarritoProvider>
    </BrowserRouter>
  )
}

export default App
