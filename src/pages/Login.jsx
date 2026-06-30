import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!usuario.trim() || !password.trim()) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    const result = login(usuario.trim(), password);

    if (result.success) {
      navigate('/admin');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-card__title">🔐 Acceso Administrativo</h1>
        <p className="login-card__subtitle">Librería El Amigo — Panel de gestión</p>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-form__error">{error}</div>}

          <div className="login-form__group">
            <label className="login-form__label" htmlFor="usuario">
              Usuario
            </label>
            <input
              id="usuario"
              type="text"
              className="login-form__input"
              placeholder="Ingresa tu usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="login-form__group">
            <label className="login-form__label" htmlFor="password">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              className="login-form__input"
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="login-form__submit">
            Iniciar Sesión
          </button>
        </form>
      </div>
    </div>
  );
}
