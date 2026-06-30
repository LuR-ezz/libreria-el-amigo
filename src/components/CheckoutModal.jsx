import { useState } from 'react';
import './CheckoutModal.css';

export default function CheckoutModal({ total, onConfirm, onClose }) {
  const [formData, setFormData] = useState({
    dni: '',
    nombres: '',
    apellidos: '',
    telefono: '',
    entrega: 'recojo',
    direccion: '',
    pago: 'efectivo'
  });

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === 'nombres' || name === 'apellidos') {
      value = value.toUpperCase()
        .replace(/[ÁÄ]/g, 'A').replace(/[ÉË]/g, 'E').replace(/[ÍÏ]/g, 'I')
        .replace(/[ÓÖ]/g, 'O').replace(/[ÚÜ]/g, 'U')
        .replace(/[^A-ZÑ\s]/g, '');
    } else if (name === 'telefono') {
      value = value.replace(/\D/g, '').slice(0, 9);
    } else if (name === 'dni') {
      value = value.replace(/\D/g, '').slice(0, 8);
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.dni.length !== 8) {
      alert("El DNI debe tener exactamente 8 dígitos.");
      return;
    }
    onConfirm(formData);
  };

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={e => e.stopPropagation()}>
        <h2>Finalizar Compra</h2>
        <p className="checkout-total">Total a pagar: S/ {total.toFixed(2)}</p>
        
        <form onSubmit={handleSubmit} className="checkout-form">
          <div className="form-group">
            <label>DNI *</label>
            <input 
              name="dni" 
              value={formData.dni} 
              onChange={handleChange} 
              pattern="^\d{8}$"
              title="El DNI debe tener exactamente 8 dígitos numéricos"
              required 
            />
          </div>
          <div className="form-group">
            <label>Nombres *</label>
            <input 
              name="nombres" 
              value={formData.nombres} 
              onChange={handleChange} 
              pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$"
              title="Los nombres solo deben contener letras y espacios"
              required 
            />
          </div>
          <div className="form-group">
            <label>Apellidos *</label>
            <input 
              name="apellidos" 
              value={formData.apellidos} 
              onChange={handleChange} 
              pattern="^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$"
              title="Los apellidos solo deben contener letras y espacios"
              required 
            />
          </div>
          <div className="form-group">
            <label>Teléfono</label>
            <input 
              type="tel"
              name="telefono" 
              value={formData.telefono} 
              onChange={handleChange} 
              pattern="^9\d{8}$"
              maxLength="9"
              title="El teléfono debe tener 9 dígitos y empezar con 9"
            />
          </div>
          
          <div className="form-group">
            <label>Método de Entrega</label>
            <input type="text" value="Recojo en Tienda (Única opción por ahora)" disabled />
          </div>

          <div className="form-group">
            <label>Método de Pago</label>
            <select name="pago" value={formData.pago} onChange={handleChange}>
              <option value="efectivo">Efectivo / Contra entrega</option>
              <option value="tarjeta">Tarjeta (Simulado)</option>
            </select>
          </div>

          {formData.pago === 'tarjeta' && (
            <div className="form-group">
              <label>Número de Tarjeta (Simulado)</label>
              <input type="text" placeholder="XXXX-XXXX-XXXX-XXXX" required />
            </div>
          )}

          <div className="checkout-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-confirm">Confirmar Pedido</button>
          </div>
        </form>
      </div>
    </div>
  );
}
