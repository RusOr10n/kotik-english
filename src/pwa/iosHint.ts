import { isStandalone, platform } from './install';

/**
 * Подсказка для iPhone: в Safari прогресс может пропасть (iOS стирает данные сайта,
 * который не открывали 7 дней), а у значка на экране «Домой» хранилище надёжное.
 */

const HINT_KEY = 'kitty-ios-hint';
/** Через сколько дней напомнить снова, если игру так и не добавили на экран «Домой» */
export const IOS_HINT_EVERY_DAYS = 3;
const DAY = 24 * 60 * 60 * 1000;

export function shouldShowIosHint(o: { ios: boolean; standalone: boolean; protocol: string; lastShown: number | null; now: number }): boolean {
  if (!o.ios || o.standalone) return false;
  // из скачанного файла значок не добавить — подсказка бесполезна
  if (!/^https?:$/.test(o.protocol)) return false;
  return o.lastShown === null || o.now - o.lastShown >= IOS_HINT_EVERY_DAYS * DAY;
}

function readLastShown(): number | null {
  try {
    const v = Number(localStorage.getItem(HINT_KEY));
    return v > 0 ? v : null;
  } catch {
    return null;
  }
}

export function iosHintDue(now = Date.now()): boolean {
  if (typeof window === 'undefined') return false;
  return shouldShowIosHint({ ios: platform() === 'ios', standalone: isStandalone(), protocol: location.protocol, lastShown: readLastShown(), now });
}

export function snoozeIosHint(now = Date.now()) {
  try {
    localStorage.setItem(HINT_KEY, String(now));
  } catch {
    // нет localStorage — подсказка покажется снова, это не страшно
  }
}
