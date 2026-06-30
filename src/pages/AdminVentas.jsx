import { useState, useMemo } from 'react';
import { useBooks } from '../context/BooksContext';
import { CartIcon, SearchIcon, ClipboardIcon, MessageIcon } from '../components/Icons';
import './AdminVentas.css';

// Número de destino de WhatsApp
const PHONE = '51947650116';

export default function AdminVentas() {
  const { books, addOrder } = useBooks();

  const [search, setSearch] = useState('');
  const [order, setOrder] = useState([]); // [{ bookId, qty }]

  /* Search results */
  const searchResults = useMemo(() => {
    if (!search.trim()) return books;
    const lower = search.toLowerCase();
    return books.filter(
      (b) =>
        b.titulo.toLowerCase().includes(lower) ||
        b.autor.toLowerCase().includes(lower) ||
        b.categoria.toLowerCase().includes(lower)
    );
  }, [books, search]);

  /* Add book to order */
  const addToOrder = (book) => {
    setOrder((prev) => {
      const existing = prev.find((item) => item.bookId === book.id);
      if (existing) {
        if (existing.qty >= book.stock) return prev;
        return prev.map((item) =>
          item.bookId === book.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { bookId: book.id, qty: 1 }];
    });
  };

  /* Update quantity */
  const updateQty = (bookId, newQty) => {
    const book = books.find((b) => b.id === bookId);
    if (!book) return;
    if (newQty <= 0) {
      removeFromOrder(bookId);
      return;
    }
    if (newQty > book.stock) return;
    setOrder((prev) =>
      prev.map((item) => (item.bookId === bookId ? { ...item, qty: newQty } : item))
    );
  };

  /* Remove from order */
  const removeFromOrder = (bookId) => {
    setOrder((prev) => prev.filter((item) => item.bookId !== bookId));
  };

  /* Compute grand total */
  const grandTotal = useMemo(() => {
    return order.reduce((sum, item) => {
      const book = books.find((b) => b.id === item.bookId);
      return sum + (book ? book.precio * item.qty : 0);
    }, 0);
  }, [order, books]);

  /* Build WhatsApp message */
  const buildWhatsAppUrl = () => {
    const lines = ['*Pedido - Librería El Amigo*', ''];

    order.forEach((item, idx) => {
      const book = books.find((b) => b.id === item.bookId);
      if (!book) return;
      const lineTotal = book.precio * item.qty;
      lines.push(
        `${idx + 1}. ${book.titulo} x${item.qty} — S/ ${lineTotal.toFixed(2)}`
      );
    });

    lines.push('');
    lines.push(`*Total: S/ ${grandTotal.toFixed(2)}*`);

    const msg = encodeURIComponent(lines.join('\n'));
    return `https://wa.me/${PHONE}?text=${msg}`;
  };

  const [clientForm, setClientForm] = useState({
    dni: '',
    nombres: '',
    apellidos: '',
    telefono: ''
  });

  const handleClientChange = (e) => {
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
    setClientForm({ ...clientForm, [name]: value });
  };

  const handleGenerarPedido = () => {
    if (!clientForm.dni || !clientForm.nombres) {
      alert("Por favor ingrese al menos el DNI y los Nombres del cliente.");
      return;
    }

    // 1. Guardar el pedido en el sistema
    addOrder({
      items: order.map(item => {
        const book = books.find(b => b.id === item.bookId);
        return { id: item.bookId, titulo: book.titulo, cantidad: item.qty, precio: book.precio };
      }),
      cliente: clientForm,
      total: grandTotal
    });

    // 2. Abrir WhatsApp
    window.open(buildWhatsAppUrl(), '_blank');

    // 3. Limpiar pedido actual
    setOrder([]);
    setClientForm({ dni: '', nombres: '', apellidos: '', telefono: '' });
    alert('¡Pedido guardado en el sistema y enviado a WhatsApp!');
  };

  return (
    <div className="admin-ventas">
      <h1 className="admin-ventas__title"><CartIcon className="admin-ventas__title-icon" /> Gestión de Ventas</h1>

      <div className="admin-ventas__layout">
        {/* LEFT: Search / Browse */}
        <div className="admin-ventas__panel">
          <h2><SearchIcon className="admin-ventas__panel-icon" /> Buscar Libros</h2>
          <input
            type="text"
            className="admin-ventas__search-input"
            placeholder="Buscar por título, autor o categoría..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="admin-ventas__results">
            {searchResults.length > 0 ? (
              searchResults.map((book) => {
                const inOrder = order.find((item) => item.bookId === book.id);
                const remainingStock = book.stock - (inOrder ? inOrder.qty : 0);

                return (
                  <div key={book.id} className="admin-ventas__result-item">
                    <div className="admin-ventas__result-info">
                      <div className="admin-ventas__result-title">{book.titulo}</div>
                      <div className="admin-ventas__result-meta">
                        <span>S/ {book.precio.toFixed(2)}</span>
                        <span>Stock: {book.stock}</span>
                      </div>
                    </div>
                    <button
                      className="admin-ventas__btn-add-item"
                      onClick={() => addToOrder(book)}
                      disabled={remainingStock <= 0}
                    >
                      {remainingStock <= 0 ? 'Agotado' : 'Agregar'}
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="admin-ventas__empty">
                <span className="admin-ventas__empty-icon"><SearchIcon /></span>
                No se encontraron libros
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Current Order */}
        <div className="admin-ventas__panel">
          <h2><ClipboardIcon className="admin-ventas__panel-icon" /> Pedido Actual</h2>

          {order.length > 0 ? (
            <>
              <div className="admin-ventas__order-items">
                {order.map((item) => {
                  const book = books.find((b) => b.id === item.bookId);
                  if (!book) return null;
                  const lineTotal = book.precio * item.qty;

                  return (
                    <div key={item.bookId} className="admin-ventas__order-item">
                      <div className="admin-ventas__order-item-info">
                        <div className="admin-ventas__order-item-title">
                          {book.titulo}
                        </div>
                        <div className="admin-ventas__order-item-price">
                          S/ {book.precio.toFixed(2)} c/u
                        </div>
                      </div>

                      <div className="admin-ventas__qty-controls">
                        <button
                          className="admin-ventas__qty-btn"
                          onClick={() => updateQty(item.bookId, item.qty - 1)}
                        >
                          −
                        </button>
                        <span className="admin-ventas__qty-value">{item.qty}</span>
                        <button
                          className="admin-ventas__qty-btn"
                          onClick={() => updateQty(item.bookId, item.qty + 1)}
                        >
                          +
                        </button>
                      </div>

                      <span className="admin-ventas__order-item-total">
                        S/ {lineTotal.toFixed(2)}
                      </span>

                      <button
                        className="admin-ventas__order-item-remove"
                        onClick={() => removeFromOrder(item.bookId)}
                        title="Quitar"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="admin-ventas__order-total">
                <span className="admin-ventas__order-total-label">Total</span>
                <span className="admin-ventas__order-total-amount">
                  S/ {grandTotal.toFixed(2)}
                </span>
              </div>

              <div className="admin-ventas__client-form" style={{ marginTop: '20px', padding: '15px', background: '#f8fafc', borderRadius: '8px' }}>
                <h3 style={{ marginBottom: '10px', fontSize: '1rem' }}>Datos del Cliente</h3>
                <input 
                  type="text" 
                  name="dni" 
                  placeholder="DNI *" 
                  value={clientForm.dni} 
                  onChange={handleClientChange} 
                  style={{ width: '100%', marginBottom: '8px', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <input 
                  type="text" 
                  name="nombres" 
                  placeholder="Nombres *" 
                  value={clientForm.nombres} 
                  onChange={handleClientChange} 
                  style={{ width: '100%', marginBottom: '8px', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <input 
                  type="text" 
                  name="apellidos" 
                  placeholder="Apellidos" 
                  value={clientForm.apellidos} 
                  onChange={handleClientChange} 
                  style={{ width: '100%', marginBottom: '8px', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                <input 
                  type="text" 
                  name="telefono" 
                  placeholder="Teléfono" 
                  value={clientForm.telefono} 
                  onChange={handleClientChange} 
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <button
                onClick={handleGenerarPedido}
                className="admin-ventas__btn-whatsapp"
                style={{ marginTop: '15px' }}
              >
                <MessageIcon className="admin-ventas__btn-icon" /> Confirmar Pedido
              </button>
            </>
          ) : (
            <div className="admin-ventas__empty">
              <span className="admin-ventas__empty-icon"><CartIcon /></span>
              Agrega libros al pedido desde la sección de búsqueda
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
