import { Link } from 'react-router-dom';
import { useBooks } from '../context/BooksContext';
import './Dashboard.css';
import { DashboardIcon, BooksIcon, InventoryIcon, WarningIcon, TagIcon, AlertIcon, PlusIcon, CartIcon, MoneyIcon } from '../components/Icons';

export default function Dashboard() {
  const { books, getLowStockBooks, getTotalBooks, getTotalStock, orders } = useBooks();

  const totalBooks = getTotalBooks();
  const totalStock = getTotalStock();
  const lowStockBooks = getLowStockBooks(3);
  const uniqueCategories = new Set(books.map((b) => b.categoria)).size;

  const pedidosPendientes = orders ? orders.filter(o => o.status === 'Pendiente').length : 0;
  const ingresosTotales = orders 
    ? orders.filter(o => o.status === 'Completado').reduce((sum, order) => sum + order.total, 0)
    : 0;

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <h1 className="dashboard__title"><DashboardIcon className="dashboard__title-icon" /> Panel de Administración</h1>
        <p className="dashboard__subtitle">Resumen general de Librería El Amigo</p>
      </header>

      {/* Stat cards */}
      <section className="dashboard__stats">
        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--books"><BooksIcon /></div>
          <div className="dashboard__stat-info">
            <h3>{totalBooks}</h3>
            <p>Total Libros</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--stock"><InventoryIcon /></div>
          <div className="dashboard__stat-info">
            <h3>{totalStock}</h3>
            <p>Stock Total</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--low"><WarningIcon /></div>
          <div className="dashboard__stat-info">
            <h3>{lowStockBooks.length}</h3>
            <p>Libros con Stock Bajo</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--categories"><TagIcon /></div>
          <div className="dashboard__stat-info">
            <h3>{uniqueCategories}</h3>
            <p>Categorías</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon" style={{ background: '#fff3cd', color: '#856404' }}><CartIcon /></div>
          <div className="dashboard__stat-info">
            <h3>{pedidosPendientes}</h3>
            <p>Pedidos Pendientes</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon" style={{ background: '#d4edda', color: '#155724' }}><MoneyIcon /></div>
          <div className="dashboard__stat-info">
            <h3>S/ {ingresosTotales.toFixed(2)}</h3>
            <p>Ingresos Consolidados</p>
          </div>
        </div>
      </section>

      {/* Low stock alerts */}
      {lowStockBooks.length > 0 && (
        <section className="dashboard__alert">
          <div className="dashboard__alert-header">
            <span><AlertIcon className="dashboard__alert-icon" /></span>
            <h3>Libros con Stock Bajo (≤ 3 unidades)</h3>
          </div>
          <div className="dashboard__alert-list">
            {lowStockBooks.map((book) => (
              <div key={book.id} className="dashboard__alert-item">
                <span className="dashboard__alert-item-title">{book.titulo}</span>
                <span className="dashboard__alert-item-stock">
                  {book.stock} {book.stock === 1 ? 'unidad' : 'unidades'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick actions */}
      <section>
        <div className="dashboard__actions">
          <Link to="/admin/pedidos" className="dashboard__action-btn">
            <CartIcon className="dashboard__btn-icon" /> Gestión Pedidos
          </Link>
          <Link to="/admin/catalogo" className="dashboard__action-btn">
            <PlusIcon className="dashboard__btn-icon" /> Catálogo / Mermas
          </Link>
          <Link to="/admin/historial" className="dashboard__action-btn">
            <InventoryIcon className="dashboard__btn-icon" /> Ver Kardex
          </Link>
        </div>
      </section>
    </div>
  );
}
