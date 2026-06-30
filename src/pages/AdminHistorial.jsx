import { useBooks } from '../context/BooksContext';
import './AdminPedidos.css'; 

export default function AdminHistorial() {
  const { inventoryLogs, getBookById } = useBooks();

  return (
    <div className="admin-pedidos">
      <div className="admin-pedidos__header">
        <h1 className="admin-pedidos__title">Kardex / Historial de Inventario</h1>
        <p style={{ margin: 0, color: '#8B7355', fontSize: '0.9rem' }}>Auditoría de todas las entradas y salidas de stock del sistema.</p>
      </div>
      
      {inventoryLogs.length === 0 ? (
        <p className="no-orders">No hay movimientos registrados.</p>
      ) : (
        <div className="admin-pedidos__table-wrap">
          <table className="admin-pedidos__table">
            <thead>
              <tr>
                <th>Fecha y Hora</th>
                <th>Libro (ID)</th>
                <th>Movimiento</th>
                <th>Motivo / Referencia</th>
              </tr>
            </thead>
            <tbody>
              {inventoryLogs.map(log => {
                const book = getBookById(log.bookId);
                return (
                  <tr key={log.id}>
                    <td>{new Date(log.date).toLocaleString()}</td>
                    <td><strong>{book ? book.titulo : `ID: ${log.bookId}`}</strong></td>
                    <td>
                      <span className={`admin-pedidos__badge ${log.type === 'in' ? 'admin-pedidos__badge--completado' : 'admin-pedidos__badge--cancelado'}`}>
                        {log.type === 'in' ? 'IN (+)' : 'OUT (-)'} {log.amount}
                      </span>
                    </td>
                    <td style={{ color: '#8B7355' }}>{log.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
