import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const ADMIN_CREDENTIALS = {
  usuario: 'admin',
  password: 'elamigo2026'
};

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('libreria_auth') === 'true';
  });

  const [adminName, setAdminName] = useState(() => {
    return localStorage.getItem('libreria_admin_name') || 'Dueño - Librería El Amigo';
  });

  const login = async (usuario, password) => {
    try {
      // Por simplicidad en la UI antigua, el usuario ingresa 'admin' pero en backend usamos DNI
      const dni = usuario === 'admin' ? '12345678' : usuario;
      
      const response = await fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni, password })
      });
      const data = await response.json();

      if (data.success) {
        setIsAuthenticated(true);
        setAdminName(`${data.dueno.nombres} ${data.dueno.apellidos}`);
        localStorage.setItem('libreria_auth', 'true');
        localStorage.setItem('libreria_admin_name', `${data.dueno.nombres} ${data.dueno.apellidos}`);
        return { success: true };
      }
      return { success: false, message: data.error || 'Credenciales incorrectas' };
    } catch (error) {
      console.error(error);
      return { success: false, message: 'Error de conexión con el servidor' };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('libreria_auth');
    localStorage.removeItem('libreria_admin_name');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, adminName, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
