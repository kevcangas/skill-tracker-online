import React from 'react';
import { RotateCcw, X } from 'lucide-react';

export default function ToastBanner({ toast, onUndo, onDismiss }) {
  if (!toast) return null;

  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <span className="toast-message">{toast.message}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {toast.onUndo && (
          <button className="toast-undo-btn" onClick={onUndo}>
            <RotateCcw size={13} />
            <span>Deshacer</span>
          </button>
        )}
        <button className="toast-close-btn" onClick={onDismiss} aria-label="Cerrar">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
