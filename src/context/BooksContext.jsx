import { createContext, useContext, useState, useEffect } from 'react';

const BooksContext = createContext(null);

export function BooksProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventoryLogs, setInventoryLogs] = useState([]);
  const [clients, setClients] = useState([]);
  const [metadata, setMetadata] = useState({ autores: [], editoriales: [], areas: [] });

  const fetchBooks = () => {
    fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/inventario/books')
      .then(res => res.json())
      .then(data => {
        const mappedBooks = data.map(dbBook => ({
          id: dbBook.id,
          titulo: dbBook.titulo,
          autor: dbBook.Autores[0]?.Autor.nombres || 'Sin autor',
          editorial: dbBook.Editorial?.nombre || 'Sin editorial',
          categoria: dbBook.Area?.nombre || 'General',
          precio: parseFloat(dbBook.precio),
          stock: dbBook.stock,
          imagen: dbBook.imagen || '/libros/libro_01.jpeg',
          descripcion: dbBook.descripcion
        }));
        setBooks(mappedBooks);
      })
      .catch(err => console.error("Error fetching books:", err));
  };

  const fetchOrders = () => {
    fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/ventas/orders')
      .then(res => res.json())
      .then(data => {
        const mappedOrders = data.map(dbOrder => ({
          id: dbOrder.id,
          cliente: {
            nombre: `${dbOrder.Cliente?.nombres} ${dbOrder.Cliente?.apellidos}` || 'Cliente',
            telefono: dbOrder.Cliente?.telefono || '',
            entrega: 'recojo',
            pago: 'efectivo'
          },
          items: dbOrder.DetallesPedido.map(det => ({
            id: det.libroId,
            titulo: det.Libro?.titulo || 'Libro',
            cantidad: det.cantidad,
            precio: parseFloat(det.precioUnitario),
            subtotal: parseFloat(det.subtotal)
          })),
          total: dbOrder.DetallesPedido.reduce((sum, det) => sum + parseFloat(det.subtotal), 0),
          status: dbOrder.estado,
          date: dbOrder.fecha
        }));
        setOrders(mappedOrders);
      })
      .catch(err => console.error("Error fetching orders:", err));
  };

  const fetchMetadata = () => {
    fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/inventario/metadata')
      .then(res => res.json())
      .then(data => setMetadata(data))
      .catch(err => console.error("Error metadata:", err));
  };

  const fetchCRM = () => {
    fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/ventas/clients')
      .then(res => res.json())
      .then(data => setClients(data))
      .catch(err => console.error("Error CRM:", err));
  };

  const fetchKardex = () => {
    fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/inventario/logs')
      .then(res => res.json())
      .then(data => setInventoryLogs(data))
      .catch(err => console.error("Error Kardex:", err));
  };

  useEffect(() => {
    fetchBooks();
    fetchOrders();
    fetchMetadata();
    fetchCRM();
    fetchKardex();
  }, []);

  // Funciones descontinuadas (Se maneja por backend ahora, pero se conservan las firmas por si algún componente antiguo las llama)
  const addLog = (bookId, amount, type, reason) => {
    console.warn("addLog local descontinuado. Kardex se alimenta de Pedidos y Abastecimientos DB.");
  };

  // Esta función requiere adaptación en el Frontend para pasar IDs si se quiere usar correctamente
  const addBook = async (book) => {
    // Como el form actual envía strings (categoria, editorial, autor), intentamos emparejarlos
    const areaId = metadata.areas.find(a => a.nombre === book.categoria)?.id || 1;
    const editorialId = metadata.editoriales.find(e => e.nombre === book.editorial)?.id || 1;
    const autorId = metadata.autores.find(a => a.nombres === book.autor)?.id || 1;

    try {
      const res = await fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/inventario/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: book.titulo,
          descripcion: book.descripcion,
          isbn: book.isbn || `ISBN-${Date.now()}`,
          precio: Number(book.precio),
          stock: Number(book.stock),
          areaId,
          editorialId,
          autorIds: [autorId]
        })
      });
      if (res.ok) {
        fetchBooks(); // Recargar libros
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateBook = async (id, updates) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/inventario/books/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: updates.titulo,
          descripcion: updates.descripcion,
          precio: updates.precio,
          stock: updates.stock,
          imagen: updates.imagen
        })
      });
      if (res.ok) fetchBooks();
    } catch (e) {
      console.error("Error updating book", e);
    }
  };

  const deleteBook = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/inventario/books/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchBooks();
    } catch (e) {
      console.error("Error deleting book", e);
    }
  };

  const updateStock = async (id, newStock) => {
    const currentBook = books.find(b => b.id === id);
    if (!currentBook) return;
    const amountToAdd = newStock - currentBook.stock;
    
    // Actualización Optimista (Optimistic UI Update): Cambiar el número instantáneamente en pantalla
    setBooks(prev => prev.map(b => b.id === id ? { ...b, stock: newStock } : b));

    if (amountToAdd > 0) {
      try {
        await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/inventario/books/${id}/stock`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cantidadAgregar: amountToAdd })
        });
        fetchBooks(); // Sincronizar en segundo plano
        addLog(id, amountToAdd, 'in', 'Abastecimiento de inventario');
      } catch (e) {
        console.error(e);
        fetchBooks(); // Revertir en caso de error
      }
    } else if (amountToAdd < 0) {
      try {
        await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/inventario/books/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stock: newStock })
        });
        fetchBooks(); // Sincronizar en segundo plano
        addLog(id, Math.abs(amountToAdd), 'out', 'Ajuste de inventario');
      } catch (e) {
        console.error(e);
        fetchBooks(); // Revertir en caso de error
      }
    }
  };

  const getBookById = (id) => books.find(book => book.id === id);

  const searchBooks = (query) => {
    const lower = query.toLowerCase();
    return books.filter(book =>
      book.titulo.toLowerCase().includes(lower) ||
      book.autor.toLowerCase().includes(lower) ||
      book.categoria.toLowerCase().includes(lower) ||
      book.editorial.toLowerCase().includes(lower)
    );
  };

  const getBooksByCategory = (category) => {
    if (category === 'Todas') return books;
    return books.filter(book => book.categoria === category);
  };

  const getLowStockBooks = (threshold = 3) => {
    return books.filter(book => book.stock <= threshold);
  };

  const getTotalBooks = () => books.length;
  const getTotalStock = () => books.reduce((sum, book) => sum + book.stock, 0);

  const registerDescargue = (id, amount, reason) => {
    const book = books.find(b => b.id === id);
    if (!book) return;
    // Si amountToAdd es negativo no lo maneja el put actual, hacemos local update
    setBooks(prev => prev.map(b =>
      b.id === id ? { ...b, stock: Math.max(0, b.stock - amount) } : b
    ));
    addLog(id, amount, 'out', `Merma: ${reason}`);
  };

  const addOrder = async (orderData) => {
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/ventas/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente: {
            dni: orderData.cliente.dni || '00000000',
            nombres: orderData.cliente.nombres || 'Cliente POS',
            apellidos: orderData.cliente.apellidos || '',
            telefono: orderData.cliente.telefono || ''
          },
          libros: orderData.items.map(item => ({
            libroId: item.id,
            cantidad: item.cantidad,
            precioUnitario: item.precio,
            subtotal: item.cantidad * item.precio
          }))
        })
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    if (newStatus === 'Completado') {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/ventas/orders/${orderId}/deliver`, {
          method: 'PUT'
        });
        if (res.ok) {
          fetchOrders();
          fetchBooks(); // El stock cambió
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      // Cambio local si se rechaza
      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
    }
  };

  const addAbastecimiento = async (data) => {
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || "http://localhost:4000") + '/api/inventario/abastecimiento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        fetchBooks();
        fetchKardex();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <BooksContext.Provider value={{
      books,
      addBook,
      updateBook,
      deleteBook,
      updateStock,
      getBookById,
      searchBooks,
      getBooksByCategory,
      getLowStockBooks,
      getTotalBooks,
      getTotalStock,
      orders,
      inventoryLogs,
      clients,
      addOrder,
      updateOrderStatus,
      registerDescargue,
      addAbastecimiento
    }}>
      {children}
    </BooksContext.Provider>
  );
}

export function useBooks() {
  const context = useContext(BooksContext);
  if (!context) {
    throw new Error('useBooks debe usarse dentro de un BooksProvider');
  }
  return context;
}
