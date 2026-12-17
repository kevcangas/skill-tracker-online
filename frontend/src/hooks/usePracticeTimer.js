import { useState, useEffect, useCallback, useRef } from 'react';
import {
  formatTimerClock,
  computePomodoroRemainingSeconds,
  computePomodoroProgress
} from '../utils/analyticsUtils';

const STORAGE_KEY = 'skill_tracker_active_timer_v1';
const BASE_TITLE = 'SkillTracker Web';

const DEFAULT_TIMER_STATE = {
  isActive: false,
  isRunning: false,
  mode: 'stopwatch', // 'stopwatch' | 'pomodoro'
  skillId: '',
  skillName: '',
  pomodoroMinutes: 25,
  accumulatedMs: 0,
  startedAtMs: null
};

function loadInitialTimerState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TIMER_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.isActive) return DEFAULT_TIMER_STATE;
    return { ...DEFAULT_TIMER_STATE, ...parsed };
  } catch {
    return DEFAULT_TIMER_STATE;
  }
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.5);
    });
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

function showBrowserNotification(title, body) {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  } catch {
    // Ignore notification errors
  }
}

export function usePracticeTimer({ onPomodoroComplete }) {
  const [timer, setTimer] = useState(loadInitialTimerState);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const onCompleteRef = useRef(onPomodoroComplete);

  useEffect(() => {
    onCompleteRef.current = onPomodoroComplete;
  }, [onPomodoroComplete]);

  // Persist timer state across reloads
  useEffect(() => {
    try {
      if (timer.isActive) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(timer));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [timer]);

  const elapsedMs = timer.isActive
    ? timer.accumulatedMs + (timer.isRunning && timer.startedAtMs ? Math.max(0, nowMs - timer.startedAtMs) : 0)
    : 0;
  const elapsedSeconds = Math.floor(elapsedMs / 1000);
  const remainingSeconds = timer.mode === 'pomodoro'
    ? computePomodoroRemainingSeconds(timer.pomodoroMinutes, elapsedSeconds)
    : 0;
  const progress = timer.mode === 'pomodoro'
    ? computePomodoroProgress(timer.pomodoroMinutes, elapsedSeconds)
    : 0;

  // Live 500ms tick when running
  useEffect(() => {
    if (!timer.isActive || !timer.isRunning) return;
    setNowMs(Date.now());
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => clearInterval(id);
  }, [timer.isActive, timer.isRunning]);

  // Detect Pomodoro completion
  useEffect(() => {
    if (!timer.isActive || !timer.isRunning || timer.mode !== 'pomodoro') return;
    if (elapsedSeconds >= timer.pomodoroMinutes * 60) {
      const completedInfo = {
        skillId: timer.skillId,
        skillName: timer.skillName,
        durationMinutes: timer.pomodoroMinutes,
        mode: 'pomodoro'
      };
      setTimer(DEFAULT_TIMER_STATE);
      playGentleChime();
      showBrowserNotification(
        '¡Pomodoro completado!',
        `Terminaste ${completedInfo.durationMinutes} min de ${completedInfo.skillName}.`
      );
      if (onCompleteRef.current) {
        onCompleteRef.current(completedInfo);
      }
    }
  }, [timer, elapsedSeconds]);

  // Update browser tab title while active
  useEffect(() => {
    if (!timer.isActive) {
      document.title = BASE_TITLE;
      return;
    }
    const clock = formatTimerClock(timer.mode === 'pomodoro' ? remainingSeconds : elapsedSeconds);
    const prefix = timer.mode === 'pomodoro' ? '🍅' : '⏱';
    const pauseTag = timer.isRunning ? '' : ' (Pausa)';
    document.title = `${prefix} ${clock}${pauseTag} • ${timer.skillName} — ${BASE_TITLE}`;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [timer.isActive, timer.isRunning, timer.mode, timer.skillName, elapsedSeconds, remainingSeconds]);

  const startStopwatch = useCallback((skill) => {
    if (!skill) return;
    const now = Date.now();
    setNowMs(now);
    setTimer({
      isActive: true,
      isRunning: true,
      mode: 'stopwatch',
      skillId: skill.id,
      skillName: skill.name,
      pomodoroMinutes: 25,
      accumulatedMs: 0,
      startedAtMs: now
    });
  }, []);

  const startPomodoro = useCallback((skill, durationMinutes = 25) => {
    if (!skill) return;
    const now = Date.now();
    setNowMs(now);
    setTimer({
      isActive: true,
      isRunning: true,
      mode: 'pomodoro',
      skillId: skill.id,
      skillName: skill.name,
      pomodoroMinutes: Math.max(1, parseInt(durationMinutes, 10) || 25),
      accumulatedMs: 0,
      startedAtMs: now
    });
  }, []);

  const togglePause = useCallback(() => {
    const now = Date.now();
    setNowMs(now);
    setTimer((prev) => {
      if (!prev.isActive) return prev;
      if (prev.isRunning) {
        const total = prev.accumulatedMs + (prev.startedAtMs ? Math.max(0, now - prev.startedAtMs) : 0);
        return { ...prev, isRunning: false, accumulatedMs: total, startedAtMs: null };
      }
      return { ...prev, isRunning: true, startedAtMs: now };
    });
  }, []);

  const cancelTimer = useCallback(() => {
    setTimer(DEFAULT_TIMER_STATE);
  }, []);

  const stopAndCollect = useCallback(() => {
    const now = Date.now();
    const totalMs = timer.accumulatedMs + (timer.isRunning && timer.startedAtMs ? Math.max(0, now - timer.startedAtMs) : 0);
    const minutes = Math.max(1, Math.ceil(totalMs / 60000));
    const snapshot = {
      skillId: timer.skillId,
      skillName: timer.skillName,
      durationMinutes: minutes,
      mode: timer.mode
    };
    setTimer(DEFAULT_TIMER_STATE);
    return snapshot;
  }, [timer]);

  return {
    timer,
    elapsedSeconds,
    remainingSeconds,
    progress,
    startStopwatch,
    startPomodoro,
    togglePause,
    cancelTimer,
    stopAndCollect
  };
}
