import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import './AdminSidebar.css';
import { DashboardIcon, CatalogIcon, CartIcon, InventoryIcon } from './Icons';

const links = [
  { to: '/admin', label: 'Dashboard', icon: <DashboardIcon className="admin-sidebar__icon-svg" />, end: true },
  { to: '/admin/catalogo', label: 'Catálogo', icon: <CatalogIcon className="admin-sidebar__icon-svg" />, end: false },
  { to: '/admin/ventas', label: 'Ventas POS', icon: <CartIcon className="admin-sidebar__icon-svg" />, end: false },
  { to: '/admin/pedidos', label: 'Gestión Pedidos', icon: <CartIcon className="admin-sidebar__icon-svg" />, end: false },
  { to: '/admin/clientes', label: 'Clientes (CRM)', icon: <DashboardIcon className="admin-sidebar__icon-svg" />, end: false },
  { to: '/admin/inventario', label: 'Inventario', icon: <InventoryIcon className="admin-sidebar__icon-svg" />, end: false },
  { to: '/admin/historial', label: 'Kardex', icon: <InventoryIcon className="admin-sidebar__icon-svg" />, end: false },
];

export default function AdminSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="admin-sidebar__toggle"
        onClick={() => setOpen(!open)}
        aria-label="Menú admin"
      >
        {open ? '✕' : '☰'}
      </button>

      <div
        className={`admin-sidebar__overlay ${open ? 'admin-sidebar__overlay--visible' : ''}`}
        onClick={() => setOpen(false)}
      />

      <aside className={`admin-sidebar ${open ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar__header">
          <p className="admin-sidebar__title">Administración</p>
        </div>

        <nav className="admin-sidebar__nav">
          {links.map(({ to, label, icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className="admin-sidebar__link"
              onClick={() => setOpen(false)}
            >
              <span className="admin-sidebar__icon">{icon}</span>
              <span className="admin-sidebar__label">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
