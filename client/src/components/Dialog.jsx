import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Dialog({ title, subtitle, children, onClose, wide = false }) {
  useEffect(() => {
    const onEscape = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [onClose]);
  return <div
    className="overlay"
    onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    role="presentation"
  >
    <section className={`dialog ${wide ? 'dialog-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <header className="dialog-header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <button className="icon-button" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
      </header>
      {children}
    </section>
  </div>;
}
