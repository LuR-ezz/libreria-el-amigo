import { useState } from 'react';
import { useBooks } from '../context/BooksContext';
import CheckoutModal from './CheckoutModal';
import './BookCard.css';

export default function BookCard({ book }) {
  const { titulo, autor, editorial, categoria, precio, stock, imagen, rotacion = 0, descripcion } = book;
  const { addOrder } = useBooks();
  const [showModal, setShowModal] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  /* Determine which rotation class to apply */
  const getRotClass = (deg) => {
    const normalized = ((deg % 360) + 360) % 360;
    if (normalized === 90) return 'book-card__image--rot90';
    if (normalized === 180) return 'book-card__image--rot180';
    if (normalized === 270) return 'book-card__image--rot270';
    return 'book-card__image--rot0';
  };

  /* Stock level */
  const stockLevel = stock > 5 ? 'high' : stock >= 3 ? 'medium' : 'low';
  const stockLabel = stock > 5 ? 'En stock' : stock >= 3 ? 'Pocas unidades' : stock > 0 ? 'Últimas unidades' : 'Agotado';

  const handleComprarClick = (e) => {
    e.stopPropagation();
    if (stock <= 0) {
      alert('Este libro está agotado por el momento.');
      return;
    }
    setShowCheckout(true);
  };

  const handleCheckoutConfirm = (formData) => {
    addOrder({
      items: [{ id: book.id, titulo: book.titulo, cantidad: 1, precio: book.precio }],
      cliente: formData,
      total: book.precio
    });
    
    // Generar mensaje para WhatsApp (Alineado con el documento)
    const mensaje = `Hola, quiero generar un pedido:%0A` +
      `- Libro: ${book.titulo}%0A` +
      `- Precio: S/ ${book.precio.toFixed(2)}%0A` +
      `%0ADatos del cliente:%0A` +
      `- DNI: ${formData.dni}%0A` +
      `- Nombre: ${formData.nombres} ${formData.apellidos}%0A` +
      `- Teléfono: ${formData.telefono}%0A` +
      `- Total a pagar: S/ ${book.precio.toFixed(2)}`;
    
    const whatsappUrl = `https://api.whatsapp.com/send?phone=51947650116&text=${mensaje}`;
    window.open(whatsappUrl, '_blank');

    setShowCheckout(false);
    alert('¡Pedido registrado con éxito! Redirigiendo a WhatsApp...');
  };

  return (
    <>
      <article className="book-card">
        <div className="book-card__image-container" onClick={() => setShowModal(true)}>
          <img
            src={imagen}
            alt={titulo}
            className={`book-card__image ${getRotClass(rotacion)}`}
            loading="lazy"
          />
          <span className="book-card__category">{categoria}</span>
          <div className="book-card__overlay">
            <span className="book-card__overlay-text">Ver Índice</span>
          </div>
        </div>

        <div className="book-card__content">
          <h3 className="book-card__title" title={titulo}>{titulo}</h3>
          <p className="book-card__author" title={autor}>{autor}</p>
          <p className="book-card__editorial">{editorial}</p>

          <div className="book-card__footer">
            <span className="book-card__price">S/ {precio.toFixed(2)}</span>
            <span className={`book-card__stock book-card__stock--${stockLevel}`}>
              <span className="book-card__stock-dot" />
              {stockLabel}
            </span>
          </div>
          
          <div className="book-card__actions">
            <button className="book-card__action-btn book-card__btn-index" onClick={() => setShowModal(true)}>
              Ver Índice
            </button>
            <button className="book-card__action-btn book-card__btn-whatsapp" onClick={handleComprarClick} disabled={stock <= 0}>
              {stock > 0 ? 'Comprar / Reservar' : 'Agotado'}
            </button>
          </div>
        </div>
      </article>

      {showCheckout && (
        <CheckoutModal 
          total={precio} 
          onConfirm={handleCheckoutConfirm} 
          onClose={() => setShowCheckout(false)} 
        />
      )}

      {showModal && (
        <div className="book-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="book-modal" onClick={e => e.stopPropagation()}>
            <button className="book-modal__close" onClick={() => setShowModal(false)} aria-label="Cerrar modal">
              &times;
            </button>
            <div className="book-modal__header">
              <h2 className="book-modal__title">Índice del Contenido</h2>
              <p className="book-modal__subtitle">{titulo}</p>
            </div>
            <div className="book-modal__body">
              <div className="book-modal__info">
                <strong>Autor:</strong> {autor} <br />
                <strong>Editorial:</strong> {editorial} <br />
                <strong>Descripción:</strong> {descripcion || 'Material de preparación académica.'}
              </div>
              <div className="book-modal__index">
                <p className="book-modal__index-note">
                  El contenido detallado de este libro se estructura de la siguiente manera:
                </p>
                <ul className="book-modal__list">
                  {book.indice && book.indice.length > 0 ? (
                    book.indice.map((item, index) => (
                      <li key={index}>
                        {item.includes(':') ? (
                          <>
                            <strong>{item.split(':')[0]}:</strong>
                            {item.substring(item.indexOf(':') + 1)}
                          </>
                        ) : (
                          item
                        )}
                      </li>
                    ))
                  ) : (
                    <>
                      <li><strong>Unidad 1:</strong> Introducción a los conceptos de {categoria}</li>
                      <li><strong>Unidad 2:</strong> Desarrollo teórico y propiedades fundamentales</li>
                      <li><strong>Unidad 3:</strong> Problemas resueltos paso a paso</li>
                      <li><strong>Unidad 4:</strong> Problemas propuestos tipo examen de admisión</li>
                      <li><strong>Anexos:</strong> Claves de respuestas y formularios</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
            <div className="book-modal__footer">
              <button className="book-modal__btn-close" onClick={() => setShowModal(false)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
