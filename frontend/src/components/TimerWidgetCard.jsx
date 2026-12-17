import React, { useState, useEffect } from 'react';
import { Timer, Play, Pause, Square, X, Bell, BellOff } from 'lucide-react';
import { formatTimerClock } from '../utils/analyticsUtils';

const POMODORO_PRESETS = [15, 25, 50];

export default function TimerWidgetCard({
  skills = [],
  timer,
  elapsedSeconds,
  remainingSeconds,
  progress,
  onStartStopwatch,
  onStartPomodoro,
  onTogglePause,
  onStopAndSave,
  onCancel
}) {
  const activeSkills = skills.filter((s) => !s.is_archived);
  const [widgetMode, setWidgetMode] = useState('pomodoro'); // 'stopwatch' | 'pomodoro'
  const [selectedSkillId, setSelectedSkillId] = useState(activeSkills[0]?.id || '');
  const [pomodoroMinutes, setPomodoroMinutes] = useState(25);
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    if (activeSkills.length > 0 && !activeSkills.some((s) => s.id === selectedSkillId)) {
      setSelectedSkillId(activeSkills[0].id);
    }
  }, [activeSkills, selectedSkillId]);

  const selectedSkill = activeSkills.find((s) => s.id === selectedSkillId) || activeSkills[0];

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
    } catch {
      // ignore
    }
  };

  const isRunningPomodoro = timer.isActive && timer.mode === 'pomodoro';
  const accent = (timer.isActive ? isRunningPomodoro : widgetMode === 'pomodoro') ? '#EF4444' : '#3B82F6';

  return (
    <div className="glass-card" style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Timer size={18} color={accent} />
          <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Cronómetro y Pomodoro</h3>
        </div>

        {notifPermission !== 'unsupported' && (
          <button
            className="btn-icon"
            style={{ width: 30, height: 30 }}
            onClick={handleRequestNotifications}
            title={
              notifPermission === 'granted'
                ? 'Notificaciones del navegador activadas'
                : 'Activar notificaciones del navegador al finalizar Pomodoro'
            }
          >
            {notifPermission === 'granted' ? (
              <Bell size={14} color="#10B981" />
            ) : (
              <BellOff size={14} color="#94A3B8" />
            )}
          </button>
        )}
      </div>

      {timer.isActive ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
              {timer.skillName}
            </span>
            <span style={{ fontSize: '10px', fontWeight: 700, color: accent, textTransform: 'uppercase' }}>
              {timer.isRunning ? (isRunningPomodoro ? 'Pomodoro' : 'En curso') : 'Pausado'}
            </span>
          </div>

          <div
            style={{
              fontSize: '28px',
              fontWeight: 800,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              color: accent,
              textAlign: 'center',
              padding: '8px 0'
            }}
          >
            {formatTimerClock(isRunningPomodoro ? remainingSeconds : elapsedSeconds)}
          </div>

          {isRunningPomodoro && (
            <div
              style={{
                width: '100%',
                height: '5px',
                background: 'rgba(255,255,255,0.08)',
                borderRadius: '4px',
                overflow: 'hidden',
                marginBottom: '12px'
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${Math.round(progress * 100)}%`,
                  background: '#EF4444',
                  transition: 'width 0.4s linear'
                }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn-secondary"
              style={{ flex: 1, justifyContent: 'center', padding: '8px', fontSize: '12px' }}
              onClick={onTogglePause}
            >
              {timer.isRunning ? <Pause size={14} /> : <Play size={14} />}
              <span>{timer.isRunning ? 'Pausar' : 'Reanudar'}</span>
            </button>
            <button
              className="btn-primary"
              style={{ flex: 1, justifyContent: 'center', padding: '8px', fontSize: '12px', background: '#10B981' }}
              onClick={onStopAndSave}
            >
              <Square size={13} />
              <span>Guardar</span>
            </button>
            <button
              className="btn-icon btn-icon-danger"
              onClick={onCancel}
              title="Cancelar"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="segmented-control" style={{ marginBottom: '12px' }}>
            <button
              className={`segmented-btn ${widgetMode === 'pomodoro' ? 'active-danger' : ''}`}
              onClick={() => setWidgetMode('pomodoro')}
            >
              Pomodoro
            </button>
            <button
              className={`segmented-btn ${widgetMode === 'stopwatch' ? 'active' : ''}`}
              onClick={() => setWidgetMode('stopwatch')}
            >
              Cronómetro
            </button>
          </div>

          {activeSkills.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '10px 0' }}>
              Crea una habilidad primero para iniciar el temporizador.
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '10px' }}>
                <label className="form-label" style={{ fontSize: '11px', marginBottom: '4px' }}>
                  Habilidad
                </label>
                <select
                  className="form-input"
                  style={{ padding: '7px 10px', fontSize: '13px' }}
                  value={selectedSkillId}
                  onChange={(e) => setSelectedSkillId(e.target.value)}
                >
                  {activeSkills.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {widgetMode === 'pomodoro' && (
                <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                  {POMODORO_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className="btn-secondary"
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                        padding: '6px',
                        fontSize: '12px',
                        borderColor: pomodoroMinutes === m ? '#EF4444' : undefined,
                        background: pomodoroMinutes === m ? 'rgba(239, 68, 68, 0.2)' : undefined,
                        color: pomodoroMinutes === m ? '#FCA5A5' : undefined
                      }}
                      onClick={() => setPomodoroMinutes(m)}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              )}

              <button
                className="btn-primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '9px 12px',
                  fontSize: '13px',
                  background: widgetMode === 'pomodoro' ? '#EF4444' : '#3B82F6'
                }}
                onClick={() => {
                  if (!selectedSkill) return;
                  if (widgetMode === 'pomodoro') {
                    onStartPomodoro(selectedSkill, pomodoroMinutes);
                  } else {
                    onStartStopwatch(selectedSkill);
                  }
                }}
              >
                <Play size={14} />
                <span>
                  {widgetMode === 'pomodoro'
                    ? `Iniciar Pomodoro (${pomodoroMinutes}m)`
                    : 'Iniciar Cronómetro'}
                </span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
