import { useState, useMemo } from 'react';
import { useBooks } from '../context/BooksContext';
import { categorias } from '../data/books';
import BookCard from '../components/BookCard';
import './Home.css';

export default function Home() {
  const { books, searchBooks, getBooksByCategory } = useBooks();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todas');

  const filteredBooks = useMemo(() => {
    let result = books;

    if (activeCategory !== 'Todas') {
      result = result.filter((b) => b.categoria === activeCategory);
    }

    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.titulo.toLowerCase().includes(lower) ||
          b.autor.toLowerCase().includes(lower) ||
          b.categoria.toLowerCase().includes(lower)
      );
    }

    return result;
  }, [books, search, activeCategory]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
  };

  return (
    <main>
      {/* Hero */}
      <section className="home-hero">
        <h1 className="home-hero__title">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" fill="currentColor" className="home-hero__svg">
            <path d="M96 0C43 0 0 43 0 96V416c0 53 43 96 96 96H384h32c17.7 0 32-14.3 32-32s-14.3-32-32-32V384c17.7 0 32-14.3 32-32V32c0-17.7-14.3-32-32-32H384 96zm0 384H352v64H96c-17.7 0-32-14.3-32-32s14.3-32 32-32zm32-240c0-8.8 7.2-16 16-16H336c8.8 0 16 7.2 16 16s-7.2 16-16 16H144c-8.8 0-16-7.2-16-16zm16 48H336c8.8 0 16 7.2 16 16s-7.2 16-16 16H144c-8.8 0-16-7.2-16-16s7.2-16 16-16z"/>
          </svg>
          Librería El Amigo
        </h1>
        <p className="home-hero__subtitle">Tu librería de confianza en Trujillo</p>

        <div className="home-hero__search">
          <span className="home-hero__search-icon">🔍</span>
          <input
            type="text"
            className="home-hero__search-input"
            placeholder="Buscar por título, autor o categoría..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Category pills */}
      <div className="home-categories">
        {categorias.map((cat) => (
          <button
            key={cat}
            className={`home-categories__pill ${
              activeCategory === cat ? 'home-categories__pill--active' : ''
            }`}
            onClick={() => handleCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results count */}
      <div className="home-results">
        <span className="home-results__count">
          <strong>{filteredBooks.length}</strong>{' '}
          {filteredBooks.length === 1 ? 'libro encontrado' : 'libros encontrados'}
        </span>
      </div>

      {/* Book grid */}
      <section className="home-grid">
        {filteredBooks.length > 0 ? (
          filteredBooks.map((book) => <BookCard key={book.id} book={book} />)
        ) : (
          <div className="home-empty">
            <span className="home-empty__icon">📖</span>
            <h3 className="home-empty__title">No se encontraron libros</h3>
            <p className="home-empty__text">
              Intenta con otra búsqueda o selecciona una categoría diferente.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
