import { useBooks } from '../context/BooksContext';
import './AdminPedidos.css';

export default function AdminPedidos() {
  const { orders, updateOrderStatus } = useBooks();

  const handleStatusChange = (id, newStatus) => {
    if (confirm(`¿Estás seguro de cambiar el estado a ${newStatus}?`)) {
      updateOrderStatus(id, newStatus);
    }
  };

  return (
    <div className="admin-pedidos">
      <div className="admin-pedidos__header">
        <h1 className="admin-pedidos__title">Gestión de Pedidos y Reservas</h1>
        <p style={{ margin: 0, color: '#8B7355', fontSize: '0.9rem' }}>Controla el ciclo de vida de los pedidos. Las cancelaciones devolverán automáticamente el stock.</p>
      </div>
      
      {orders.length === 0 ? (
        <p className="no-orders">No hay pedidos registrados aún.</p>
      ) : (
        <div className="admin-pedidos__table-wrap">
          <table className="admin-pedidos__table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Entrega</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id} className={`status-${order.status.toLowerCase()}`}>
                  <td><strong>#{order.id}</strong></td>
                  <td>{new Date(order.date).toLocaleString()}</td>
                  <td>
                    <strong>{order.cliente.nombre}</strong><br/>
                    <small style={{ color: '#8B7355' }}>{order.cliente.telefono}</small>
                  </td>
                  <td>{order.cliente.entrega?.toUpperCase()}</td>
                  <td style={{ fontWeight: 600 }}>S/ {order.total.toFixed(2)}</td>
                  <td><span className={`admin-pedidos__badge admin-pedidos__badge--${order.status.toLowerCase()}`}>{order.status.toUpperCase()}</span></td>
                  <td>
                    {order.status === 'Pendiente' && (
                      <div className="admin-pedidos__actions">
                        <button onClick={() => handleStatusChange(order.id, 'Completado')} className="admin-pedidos__btn-completar">✔ Completar</button>
                        <button onClick={() => handleStatusChange(order.id, 'Cancelado')} className="admin-pedidos__btn-cancelar">✕ Anular</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
