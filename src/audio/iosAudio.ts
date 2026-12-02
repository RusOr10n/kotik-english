/**
 * iPhone в беззвучном режиме (переключатель сбоку / кнопка действия) глушит звук сайтов
 * на динамике — в наушниках при этом всё слышно. Игра — учебная, без звука в ней нечего делать,
 * поэтому просим у Safari режим «как у плеера», который беззвучный режим не глушит.
 */
import { platform } from '../pwa/install';

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

/** Тишина 0,1 с в формате WAV (8 кГц, 8 бит) — для старых iOS без navigator.audioSession */
function silentWav(): string {
  const samples = 800;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => (bytes[at + i] = c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // моно
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  bytes.fill(128, 44); // 128 — тишина для 8-битного звука
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`;
}

export function setupIosAudio() {
  if (typeof window === 'undefined' || platform() !== 'ios') return;
  const nav = navigator as AudioSessionNavigator;
  try {
    // Safari 17+: звук игры идёт и в беззвучном режиме
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    // не поддерживается — остаётся способ ниже
  }
  if (nav.audioSession) return;
  // Старые iOS: звук через <audio> при первом касании переключает страницу в тот же режим
  const unlock = () => {
    const el = new Audio(silentWav());
    el.setAttribute('x-webkit-airplay', 'deny');
    el.play().catch(() => undefined);
  };
  window.addEventListener('touchend', unlock, { once: true, capture: true });
}
