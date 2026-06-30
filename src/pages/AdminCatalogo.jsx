import { useState, useMemo } from 'react';
import { useBooks } from '../context/BooksContext';
import { categorias } from '../data/books';
import { BooksIcon, PlusIcon, SearchIcon, EditIcon, TrashIcon } from '../components/Icons';
import './AdminCatalogo.css';

const emptyForm = {
  titulo: '',
  autor: '',
  editorial: '',
  categoria: '',
  precio: '',
  stock: '',
  imagen: '',
  descripcion: '',
};

export default function AdminCatalogo() {
  const { books, addBook, updateBook, deleteBook, registerDescargue } = useBooks();

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  /* Filter books by search */
  const filtered = useMemo(() => {
    if (!search.trim()) return books;
    const lower = search.toLowerCase();
    return books.filter(
      (b) =>
        b.titulo.toLowerCase().includes(lower) ||
        b.autor.toLowerCase().includes(lower) ||
        b.categoria.toLowerCase().includes(lower)
    );
  }, [books, search]);

  /* Open modal for new book */
  const handleAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  /* Open modal for edit */
  const handleEdit = (book) => {
    setEditingId(book.id);
    setForm({
      titulo: book.titulo,
      autor: book.autor,
      editorial: book.editorial,
      categoria: book.categoria,
      precio: String(book.precio),
      stock: String(book.stock),
      imagen: book.imagen,
      descripcion: book.descripcion,
    });
    setShowModal(true);
  };

  /* Delete with confirmation */
  const handleDelete = (book) => {
    if (window.confirm(`¿Estás seguro de eliminar "${book.titulo}"?`)) {
      deleteBook(book.id);
    }
  };

  const handleDescargue = (book) => {
    if (book.stock <= 0) {
      alert('No hay stock para descargar.');
      return;
    }
    const amountStr = prompt(`¿Cuántas unidades de "${book.titulo}" vas a descargar (merma)?`);
    if (!amountStr) return;
    const amount = parseInt(amountStr, 10);
    if (isNaN(amount) || amount <= 0 || amount > book.stock) {
      alert('Cantidad inválida o superior al stock actual.');
      return;
    }
    const reason = prompt('Motivo del descargue (Ej. Dañado, Extraviado):');
    if (!reason) {
      alert('Debes ingresar un motivo para el descargue.');
      return;
    }
    registerDescargue(book.id, amount, reason);
    alert('Descargue registrado exitosamente.');
  };

  /* Submit form */
  const handleSubmit = (e) => {
    e.preventDefault();

    const data = {
      titulo: form.titulo.trim(),
      autor: form.autor.trim(),
      editorial: form.editorial.trim(),
      categoria: form.categoria,
      precio: parseFloat(form.precio) || 0,
      stock: parseInt(form.stock, 10) || 0,
      imagen: form.imagen.trim(),
      descripcion: form.descripcion.trim(),
    };

    if (!data.titulo || !data.autor || !data.categoria) return;

    if (editingId) {
      updateBook(editingId, data);
    } else {
      addBook(data);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleChange = (field) => (e) => {
    let value = e.target.value;
    if (['titulo', 'autor', 'editorial', 'descripcion'].includes(field)) {
      value = value.toUpperCase()
        .replace(/[ÁÄ]/g, 'A').replace(/[ÉË]/g, 'E').replace(/[ÍÏ]/g, 'I')
        .replace(/[ÓÖ]/g, 'O').replace(/[ÚÜ]/g, 'U')
        // Permitimos números, letras, espacios y algunos caracteres útiles en descripciones
        .replace(/[^A-ZÑ0-9\s,.-]/g, '');
    }
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  /* Only non-"Todas" categories for dropdown */
  const categoryOptions = categorias.filter((c) => c !== 'Todas');

  return (
    <div className="admin-catalogo">
      {/* Header */}
      <div className="admin-catalogo__header">
        <h1 className="admin-catalogo__title"><BooksIcon className="admin-catalogo__title-icon" /> Catálogo de Libros</h1>
        <button className="admin-catalogo__btn-add" onClick={handleAdd}>
          <PlusIcon className="admin-catalogo__btn-icon" /> Registrar Nuevo Libro
        </button>
      </div>

      {/* Search */}
      <div className="admin-catalogo__search">
        <span className="admin-catalogo__search-icon"><SearchIcon /></span>
        <input
          type="text"
          className="admin-catalogo__search-input"
          placeholder="Buscar libros..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="admin-catalogo__table-wrap">
        <table className="admin-catalogo__table">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Título</th>
              <th>Autor</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((book) => (
              <tr key={book.id}>
                <td>
                  <img
                    src={book.imagen}
                    alt={book.titulo}
                    className="admin-catalogo__thumb"
                  />
                </td>
                <td style={{ fontWeight: 600, maxWidth: 220 }}>{book.titulo}</td>
                <td>{book.autor}</td>
                <td>{book.categoria}</td>
                <td>S/ {book.precio.toFixed(2)}</td>
                <td>{book.stock}</td>
                <td>
                  <div className="admin-catalogo__table-actions">
                    <button
                      className="admin-catalogo__btn-edit"
                      onClick={() => handleEdit(book)}
                    >
                      <EditIcon className="admin-catalogo__action-icon" /> Editar
                    </button>
                    <button
                      className="admin-catalogo__btn-delete"
                      onClick={() => handleDelete(book)}
                    >
                      <TrashIcon className="admin-catalogo__action-icon" /> Eliminar
                    </button>
                    <button
                      style={{ background: '#f39c12', color: 'white', border: 'none', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                      onClick={() => handleDescargue(book)}
                    >
                      ⚠️ Descargue
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="admin-catalogo__modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="admin-catalogo__modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-catalogo__modal-header">
              <h2>
                {editingId ? <EditIcon className="admin-catalogo__modal-icon" /> : <PlusIcon className="admin-catalogo__modal-icon" />}
                {editingId ? ' Editar Libro' : ' Registrar Nuevo Libro'}
              </h2>
              <button
                className="admin-catalogo__modal-close"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>

            <form className="admin-catalogo__form" onSubmit={handleSubmit}>
              <div className="admin-catalogo__form-group">
                <label className="admin-catalogo__form-label">Título</label>
                <input
                  className="admin-catalogo__form-input"
                  value={form.titulo}
                  onChange={handleChange('titulo')}
                  placeholder="Título del libro"
                  required
                />
              </div>

              <div className="admin-catalogo__form-row">
                <div className="admin-catalogo__form-group">
                  <label className="admin-catalogo__form-label">Autor</label>
                  <input
                    className="admin-catalogo__form-input"
                    value={form.autor}
                    onChange={handleChange('autor')}
                    placeholder="Nombre del autor"
                    required
                  />
                </div>
                <div className="admin-catalogo__form-group">
                  <label className="admin-catalogo__form-label">Editorial</label>
                  <input
                    className="admin-catalogo__form-input"
                    value={form.editorial}
                    onChange={handleChange('editorial')}
                    placeholder="Editorial"
                  />
                </div>
              </div>

              <div className="admin-catalogo__form-group">
                <label className="admin-catalogo__form-label">Categoría</label>
                <select
                  className="admin-catalogo__form-select"
                  value={form.categoria}
                  onChange={handleChange('categoria')}
                  required
                >
                  <option value="">Seleccionar categoría</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-catalogo__form-row">
                <div className="admin-catalogo__form-group">
                  <label className="admin-catalogo__form-label">Precio (S/)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="admin-catalogo__form-input"
                    value={form.precio}
                    onChange={handleChange('precio')}
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="admin-catalogo__form-group">
                  <label className="admin-catalogo__form-label">Stock</label>
                  <input
                    type="number"
                    min="0"
                    className="admin-catalogo__form-input"
                    value={form.stock}
                    onChange={handleChange('stock')}
                    placeholder="0"
                    required
                  />
                </div>
              </div>

              <div className="admin-catalogo__form-group">
                <label className="admin-catalogo__form-label">URL de Imagen</label>
                <input
                  className="admin-catalogo__form-input"
                  value={form.imagen}
                  onChange={handleChange('imagen')}
                  placeholder="/libros/libro_xx.jpeg"
                />
              </div>

              <div className="admin-catalogo__form-group">
                <label className="admin-catalogo__form-label">Descripción</label>
                <textarea
                  className="admin-catalogo__form-textarea"
                  value={form.descripcion}
                  onChange={handleChange('descripcion')}
                  placeholder="Descripción del libro..."
                />
              </div>

              <button type="submit" className="admin-catalogo__form-submit">
                {editingId ? 'Guardar Cambios' : 'Registrar Libro'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
