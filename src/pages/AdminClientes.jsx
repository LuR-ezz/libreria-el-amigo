import { useBooks } from '../context/BooksContext';
import './AdminPedidos.css'; 

export default function AdminClientes() {
  const { clients } = useBooks();

  return (
    <div className="admin-pedidos">
      <div className="admin-pedidos__header">
        <h1 className="admin-pedidos__title">Cartera de Clientes</h1>
        <p style={{ margin: 0, color: '#8B7355', fontSize: '0.9rem' }}>Registro automático de clientes. Descubre quiénes son tus compradores más frecuentes.</p>
      </div>
      
      {!clients || clients.length === 0 ? (
        <p className="no-orders">Aún no hay clientes registrados en el sistema.</p>
      ) : (
        <div className="admin-pedidos__table-wrap">
          <table className="admin-pedidos__table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Teléfono (WhatsApp)</th>
                <th>Total de Pedidos</th>
                <th>Monto Total Gastado</th>
                <th>Última Compra</th>
              </tr>
            </thead>
            <tbody>
              {clients.sort((a, b) => b.montoGastado - a.montoGastado).map(client => (
                <tr key={client.id}>
                  <td><strong>{client.nombre}</strong></td>
                  <td style={{ color: '#8B7355' }}>{client.telefono}</td>
                  <td><span className="admin-pedidos__badge admin-pedidos__badge--entregado">{client.pedidos} PEDIDOS</span></td>
                  <td style={{ fontWeight: 600 }}>S/ {client.montoGastado.toFixed(2)}</td>
                  <td>{new Date(client.ultimaCompra).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
