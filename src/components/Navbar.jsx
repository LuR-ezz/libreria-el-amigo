import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DashboardIcon, CatalogIcon, CartIcon, InventoryIcon, BooksIcon, LogoutIcon, LockIcon } from './Icons';
import './Navbar.css';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar__container">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" fill="currentColor" className="navbar__logo-svg">
            <path d="M96 0C43 0 0 43 0 96V416c0 53 43 96 96 96H384h32c17.7 0 32-14.3 32-32s-14.3-32-32-32V384c17.7 0 32-14.3 32-32V32c0-17.7-14.3-32-32-32H384 96zm0 384H352v64H96c-17.7 0-32-14.3-32-32s14.3-32 32-32zm32-240c0-8.8 7.2-16 16-16H336c8.8 0 16 7.2 16 16s-7.2 16-16 16H144c-8.8 0-16-7.2-16-16zm16 48H336c8.8 0 16 7.2 16 16s-7.2 16-16 16H144c-8.8 0-16-7.2-16-16s7.2-16 16-16z"/>
          </svg>
          <span className="navbar__logo-text">Librería El Amigo</span>
        </Link>

        <button
          className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menú"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
              onClick={closeMenu}
            >
              <CatalogIcon className="navbar__link-icon" /> Catálogo
            </NavLink>
          </li>

          {isAuthenticated ? (
            <>
              <li><span className="navbar__divider" /></li>
              <li>
                <NavLink
                  to="/admin"
                  end
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  <DashboardIcon className="navbar__link-icon" /> Panel Admin
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/catalogo"
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  <BooksIcon className="navbar__link-icon" /> Catálogo Admin
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/ventas"
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  <CartIcon className="navbar__link-icon" /> Ventas
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin/inventario"
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  <InventoryIcon className="navbar__link-icon" /> Inventario
                </NavLink>
              </li>
              <li><span className="navbar__divider" /></li>
              <li>
                <button className="navbar__logout" onClick={handleLogout}>
                  <LogoutIcon className="navbar__link-icon" /> Cerrar Sesión
                </button>
              </li>
            </>
          ) : (
            <li>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `navbar__link navbar__link--admin-access ${isActive ? 'navbar__link--active' : ''}`
                }
                onClick={closeMenu}
              >
                <LockIcon className="navbar__link-icon" /> Acceso Admin
              </NavLink>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
