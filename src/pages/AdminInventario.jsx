import { useState, useMemo } from 'react';
import { useBooks } from '../context/BooksContext';
import './AdminInventario.css';
import { InventoryIcon, BooksIcon, WarningIcon, AlertIcon } from '../components/Icons';

export default function AdminInventario() {
  const { books, updateStock, getTotalStock } = useBooks();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | low | out

  /* Filter + search */
  const filtered = useMemo(() => {
    let result = books;

    // stock filter
    if (filter === 'low') {
      result = result.filter((b) => b.stock > 0 && b.stock <= 3);
    } else if (filter === 'out') {
      result = result.filter((b) => b.stock === 0);
    }

    // search
    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter((b) => b.titulo.toLowerCase().includes(lower));
    }

    return result;
  }, [books, search, filter]);

  /* Stats */
  const totalStock = getTotalStock();
  const lowStockCount = books.filter((b) => b.stock > 0 && b.stock <= 3).length;
  const outOfStockCount = books.filter((b) => b.stock === 0).length;

  const getStockLevel = (stock) => {
    if (stock > 5) return 'high';
    if (stock >= 3) return 'medium';
    return 'low';
  };

  /* Direct input handler */
  const handleDirectInput = (id, value) => {
    const num = parseInt(value, 10);
    if (!isNaN(num)) {
      updateStock(id, num);
    }
  };

  const [showSupplyModal, setShowSupplyModal] = useState(false);
  const [supplyForm, setSupplyForm] = useState({
    ruc: '',
    razonSocial: '',
    direccion: '',
    telefono: '',
    libros: []
  });

  const { addAbastecimiento } = useBooks();

  const handleSupplyChange = (e) => {
    let { name, value } = e.target;
    if (name === 'razonSocial' || name === 'direccion') value = value.toUpperCase();
    if (name === 'ruc') value = value.replace(/\D/g, '').slice(0, 11);
    if (name === 'telefono') value = value.replace(/\D/g, '').slice(0, 9);
    setSupplyForm({ ...supplyForm, [name]: value });
  };

  const handleSupplySubmit = (e) => {
    e.preventDefault();
    if (supplyForm.libros.length === 0) return alert('Debes agregar al menos un libro al abastecimiento.');
    
    addAbastecimiento({
      proveedor: { ruc: supplyForm.ruc, razonSocial: supplyForm.razonSocial, direccion: supplyForm.direccion, telefono: supplyForm.telefono },
      libros: supplyForm.libros
    });
    
    alert('¡Abastecimiento registrado con éxito!');
    setShowSupplyModal(false);
    setSupplyForm({ ruc: '', razonSocial: '', direccion: '', telefono: '', libros: [] });
  };

  return (
    <div className="admin-inventario">
      <h1 className="admin-inventario__title"><InventoryIcon className="admin-inventario__title-icon" /> Gestión de Inventario</h1>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <button 
          onClick={() => setShowSupplyModal(true)}
          style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          + Registrar Abastecimiento (Proveedor)
        </button>
      </div>

      {/* Summary */}
      <div className="admin-inventario__summary">
        <div className="admin-inventario__summary-card">
          <span className="admin-inventario__summary-icon admin-inventario__summary-icon--books"><BooksIcon /></span> Total ítems: <strong>{books.length}</strong>
        </div>
        <div className="admin-inventario__summary-card">
          <span className="admin-inventario__summary-icon admin-inventario__summary-icon--stock"><InventoryIcon /></span> Stock total: <strong>{totalStock}</strong>
        </div>
        <div className="admin-inventario__summary-card">
          <span className="admin-inventario__summary-icon admin-inventario__summary-icon--low"><WarningIcon /></span> Stock bajo: <strong>{lowStockCount}</strong>
        </div>
        <div className="admin-inventario__summary-card">
          <span className="admin-inventario__summary-icon admin-inventario__summary-icon--out"><AlertIcon /></span> Agotados: <strong>{outOfStockCount}</strong>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-inventario__filters">
        <input
          type="text"
          className="admin-inventario__search-input"
          placeholder="Buscar por título..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="admin-inventario__filter-btns">
          <button
            className={`admin-inventario__filter-btn ${filter === 'all' ? 'admin-inventario__filter-btn--active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todos
          </button>
          <button
            className={`admin-inventario__filter-btn ${filter === 'low' ? 'admin-inventario__filter-btn--active' : ''}`}
            onClick={() => setFilter('low')}
          >
            Stock Bajo
          </button>
          <button
            className={`admin-inventario__filter-btn ${filter === 'out' ? 'admin-inventario__filter-btn--active' : ''}`}
            onClick={() => setFilter('out')}
          >
            Agotados
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="admin-inventario__table-wrap">
        <table className="admin-inventario__table">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Título</th>
              <th>Stock Actual</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((book) => {
              const level = getStockLevel(book.stock);
              return (
                <tr key={book.id}>
                  <td>
                    <img
                      src={book.imagen}
                      alt={book.titulo}
                      className="admin-inventario__thumb"
                    />
                  </td>
                  <td style={{ fontWeight: 600 }}>{book.titulo}</td>
                  <td>
                    <span className={`admin-inventario__stock-badge admin-inventario__stock-badge--${level}`}>
                      {book.stock} unidades
                    </span>
                  </td>
                  <td>
                    <div className="admin-inventario__stock-controls">
                      <button
                        className="admin-inventario__stock-btn"
                        onClick={() => updateStock(book.id, book.stock - 1)}
                        disabled={book.stock <= 0}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="0"
                        className="admin-inventario__stock-input"
                        value={book.stock}
                        onChange={(e) => handleDirectInput(book.id, e.target.value)}
                      />
                      <button
                        className="admin-inventario__stock-btn"
                        onClick={() => updateStock(book.id, book.stock + 1)}
                      >
                        +
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal Abastecimiento */}
      {showSupplyModal && (
        <div className="admin-inventario__modal-overlay">
          <div className="admin-inventario__modal">
            <div className="admin-inventario__modal-header">
              <h2><InventoryIcon /> Registrar Abastecimiento</h2>
              <button className="admin-catalogo__modal-close" onClick={() => setShowSupplyModal(false)}>✕</button>
            </div>
            
            <form onSubmit={handleSupplySubmit}>
              <div className="admin-inventario__form-group">
                <label className="admin-inventario__form-label">RUC del Proveedor *</label>
                <input type="text" name="ruc" className="admin-inventario__form-input" value={supplyForm.ruc} onChange={handleSupplyChange} required pattern="\d{11}" title="Debe ser 11 dígitos" />
              </div>
              
              <div className="admin-inventario__form-group">
                <label className="admin-inventario__form-label">Razón Social *</label>
                <input type="text" name="razonSocial" className="admin-inventario__form-input" value={supplyForm.razonSocial} onChange={handleSupplyChange} required />
              </div>
              
              <div className="admin-inventario__form-group">
                <label className="admin-inventario__form-label">Dirección</label>
                <input type="text" name="direccion" className="admin-inventario__form-input" value={supplyForm.direccion} onChange={handleSupplyChange} />
              </div>
              
              <div className="admin-inventario__form-group">
                <label className="admin-inventario__form-label">Teléfono</label>
                <input type="text" name="telefono" className="admin-inventario__form-input" value={supplyForm.telefono} onChange={handleSupplyChange} pattern="\d{9}" />
              </div>
              
              <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(212, 165, 116, 0.05)', borderRadius: '12px', border: '1px solid rgba(212, 165, 116, 0.2)' }}>
                <h4 style={{ margin: '0 0 10px 0', color: '#2C1810', fontSize: '1rem' }}>Libros Entrantes</h4>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <select id="bookSelect" className="admin-inventario__form-input" style={{ flex: 1, padding: '0.65rem' }}>
                    <option value="">-- Seleccionar libro --</option>
                    {books.map(b => <option key={b.id} value={b.id}>{b.titulo}</option>)}
                  </select>
                  <input type="number" id="bookQty" className="admin-inventario__form-input" min="1" defaultValue="1" style={{ width: '80px', padding: '0.65rem', textAlign: 'center' }} />
                  <button type="button" onClick={() => {
                    const sel = document.getElementById('bookSelect');
                    const qty = document.getElementById('bookQty');
                    if(sel.value && qty.value > 0) {
                      const bookTitle = sel.options[sel.selectedIndex].text;
                      setSupplyForm(prev => ({
                        ...prev,
                        libros: [...prev.libros, { id: parseInt(sel.value), titulo: bookTitle, cantidad: parseInt(qty.value) }]
                      }));
                      sel.value = '';
                      qty.value = '1';
                    }
                  }} style={{ background: '#4CAF50', color: 'white', border: 'none', padding: '0 15px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                </div>
                
                {supplyForm.libros.length > 0 ? (
                  <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '0.9rem', color: '#2C1810' }}>
                    {supplyForm.libros.map((item, i) => (
                      <li key={i} style={{ marginBottom: '5px' }}>{item.titulo} - <strong style={{ color: '#4CAF50' }}>+{item.cantidad}</strong></li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#8B7355', fontStyle: 'italic' }}>Aún no se han agregado libros.</p>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="admin-inventario__form-cancel" onClick={() => setShowSupplyModal(false)}>Cancelar</button>
                <button type="submit" className="admin-inventario__form-submit">Confirmar Abastecimiento</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
