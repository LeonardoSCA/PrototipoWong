import { getReserveEnd, setReserveEnd, clearReserve, reserveSecondsLeft } from './storage.js';

let timerId = null;

export function startReservation(minutes, onTick, onExpire) {
  const ms = minutes * 60 * 1000;
  setReserveEnd(Date.now() + ms);

  const tick = () => {
    const left = reserveSecondsLeft();
    if (left <= 0) {
      stopReservation();
      clearReserve();
      onExpire?.();
      return;
    }
    onTick?.(left);
  };

  tick();
  if (timerId) clearInterval(timerId);
  timerId = setInterval(tick, 1000);
}

export function stopReservation() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

export function formatCountdown(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function hasActiveReservation() {
  return reserveSecondsLeft() > 0;
}

export function resumeReservation(onTick, onExpire) {
  if (!getReserveEnd() || reserveSecondsLeft() <= 0) return false;
  const tick = () => {
    const left = reserveSecondsLeft();
    if (left <= 0) {
      stopReservation();
      clearReserve();
      onExpire?.();
      return;
    }
    onTick?.(left);
  };
  tick();
  if (timerId) clearInterval(timerId);
  timerId = setInterval(tick, 1000);
  return true;
}