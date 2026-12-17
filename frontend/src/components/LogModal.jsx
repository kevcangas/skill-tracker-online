import React, { useState, useEffect } from 'react';
import { X, Clock } from 'lucide-react';

function toLocalDateTimeInputValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function LogModal({
  isOpen,
  onClose,
  skills = [],
  defaultSkillId,
  defaultDuration = 45,
  defaultNotes = '',
  onSubmit
}) {
  const [skillId, setSkillId] = useState(defaultSkillId || (skills[0]?.id || ''));
  const [durationMinutes, setDurationMinutes] = useState(defaultDuration);
  const [notes, setNotes] = useState(defaultNotes);
  const [loggedAt, setLoggedAt] = useState(() => toLocalDateTimeInputValue());

  useEffect(() => {
    if (isOpen) {
      setSkillId(defaultSkillId || skills[0]?.id || '');
      setDurationMinutes(defaultDuration || 45);
      setNotes(defaultNotes || '');
      setLoggedAt(toLocalDateTimeInputValue());
    }
  }, [isOpen, defaultSkillId, defaultDuration, defaultNotes, skills]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!skillId) return;
    const payload = {
      skill_id: skillId,
      duration_minutes: parseInt(durationMinutes, 10) || 1,
      notes: notes.trim()
    };
    if (loggedAt) {
      const parsed = new Date(loggedAt);
      if (!isNaN(parsed.getTime())) {
        payload.logged_at = parsed.toISOString();
      }
    }
    onSubmit(payload);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={20} color="#3B82F6" />
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Registrar Sesión de Práctica</h3>
          </div>
          <button style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Seleccionar Habilidad</label>
            <select
              className="form-input"
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              required
            >
              {skills.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.category_name || s.category || 'General'})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Duración (Minutos)</label>
              <input
                type="number"
                className="form-input"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                min="1"
                max="1440"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Fecha y Hora</label>
              <input
                type="datetime-local"
                className="form-input"
                value={loggedAt}
                onChange={(e) => setLoggedAt(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notas / Temas practicados</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Ej. Práctica de conversación, ejercicios de gramática..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-primary">Guardar Sesión</button>
          </div>
        </form>
      </div>
    </div>
  );
}
