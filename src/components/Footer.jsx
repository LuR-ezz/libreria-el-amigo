import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__grid">
          {/* About */}
          <div className="footer__column">
            <div className="footer__brand">
              <span className="footer__brand-emoji">📚</span>
              Librería El Amigo
            </div>
            <p>
              Tu librería de confianza en Trujillo. Ofrecemos los mejores textos académicos
              para estudiantes preuniversitarios y universitarios.
            </p>
          </div>

          {/* Contact */}
          <div className="footer__column">
            <h3>Contacto</h3>
            <p>📍 Trujillo, Perú</p>
            <p>
              <a
                href="https://wa.me/51999999999"
                target="_blank"
                rel="noopener noreferrer"
                className="footer__whatsapp"
              >
                💬 WhatsApp: +51 999 999 999
              </a>
            </p>
          </div>

          {/* Hours */}
          <div className="footer__column">
            <h3>Horario de Atención</h3>
            <p>Lunes a Sábado</p>
            <p>9:00 am – 7:00 pm</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.82rem' }}>Domingos: Cerrado</p>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© 2026 Librería El Amigo. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
