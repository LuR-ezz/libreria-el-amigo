import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BooksProvider } from './context/BooksContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminCatalogo from './pages/AdminCatalogo';
import AdminVentas from './pages/AdminVentas';
import AdminInventario from './pages/AdminInventario';
import AdminPedidos from './pages/AdminPedidos';
import AdminHistorial from './pages/AdminHistorial';
import AdminClientes from './pages/AdminClientes';
import AdminSidebar from './components/AdminSidebar';
import { useAuth } from './context/AuthContext';
import './App.css';

function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        {/* Zona Pública */}
        <Route path="/" element={
          <>
            <div className="page-content">
              <Home />
            </div>
            <Footer />
          </>
        } />
        <Route path="/login" element={
          <div className="page-content">
            <Login />
          </div>
        } />

        {/* Zona Administrativa */}
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminLayout>
              <Dashboard />
            </AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/catalogo" element={
          <ProtectedRoute>
            <AdminLayout>
              <AdminCatalogo />
            </AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/ventas" element={
          <ProtectedRoute>
            <AdminLayout>
              <AdminVentas />
            </AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/inventario" element={
          <ProtectedRoute>
            <AdminLayout>
              <AdminInventario />
            </AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/pedidos" element={
          <ProtectedRoute>
            <AdminLayout>
              <AdminPedidos />
            </AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/historial" element={
          <ProtectedRoute>
            <AdminLayout>
              <AdminHistorial />
            </AdminLayout>
          </ProtectedRoute>
        } />
        <Route path="/admin/clientes" element={
          <ProtectedRoute>
            <AdminLayout>
              <AdminClientes />
            </AdminLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <BooksProvider>
          <AppContent />
        </BooksProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
