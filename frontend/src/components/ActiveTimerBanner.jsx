import React from 'react';
import { Timer, Pause, Play, Square, X } from 'lucide-react';
import { formatTimerClock } from '../utils/analyticsUtils';

export default function ActiveTimerBanner({
  timer,
  elapsedSeconds,
  remainingSeconds,
  progress,
  onTogglePause,
  onStopAndSave,
  onCancel
}) {
  if (!timer || !timer.isActive) return null;

  const isPomodoro = timer.mode === 'pomodoro';
  const displayClock = formatTimerClock(isPomodoro ? remainingSeconds : elapsedSeconds);
  const accentColor = isPomodoro ? '#EF4444' : '#3B82F6';

  return (
    <div
      className="active-timer-banner"
      style={{
        borderColor: isPomodoro ? 'rgba(239, 68, 68, 0.4)' : 'rgba(59, 130, 246, 0.4)',
        background: isPomodoro ? 'rgba(239, 68, 68, 0.12)' : 'rgba(59, 130, 246, 0.12)'
      }}
    >
      <div className="active-timer-banner-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              background: isPomodoro ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Timer size={19} color={accentColor} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>
                {isPomodoro ? `Pomodoro • ${timer.skillName}` : `Cronómetro • ${timer.skillName}`}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '2px 7px',
                  borderRadius: '10px',
                  background: timer.isRunning ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                  color: timer.isRunning ? '#34D399' : '#FBBF24'
                }}
              >
                {timer.isRunning ? 'En curso' : 'Pausado'}
              </span>
            </div>
            <div
              style={{
                fontSize: '20px',
                fontWeight: 800,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                color: accentColor,
                lineHeight: 1.2
              }}
            >
              {displayClock}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            className="btn-secondary"
            style={{ padding: '7px 12px', fontSize: '12px' }}
            onClick={onTogglePause}
            title={timer.isRunning ? 'Pausar' : 'Reanudar'}
          >
            {timer.isRunning ? <Pause size={14} /> : <Play size={14} />}
            <span>{timer.isRunning ? 'Pausar' : 'Reanudar'}</span>
          </button>

          <button
            className="btn-primary"
            style={{ padding: '7px 12px', fontSize: '12px', background: '#10B981' }}
            onClick={onStopAndSave}
            title="Detener y guardar sesión"
          >
            <Square size={13} />
            <span>Guardar</span>
          </button>

          <button
            className="btn-icon btn-icon-danger"
            onClick={onCancel}
            title="Cancelar temporizador"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {isPomodoro && (
        <div
          style={{
            width: '100%',
            height: '4px',
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '4px',
            overflow: 'hidden',
            marginTop: '10px'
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
    </div>
  );
}
