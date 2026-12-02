/**
 * Код сохранения: весь прогресс одной строкой текста.
 * Нужен на iPhone, где у Safari, у значка на экране «Домой» и у браузера внутри мессенджера
 * своё отдельное хранилище, а файл переноса открыть нельзя. Код можно скопировать,
 * сохранить в «Заметки» или переслать себе и вставить в игру в другом месте.
 *
 * Формат: KOTIK-<способ>-<base64url>. Способ 1 — сжато deflate-raw, 0 — без сжатия
 * (если браузер не умеет сжимать). Вокруг кода может быть любой текст и переносы строк.
 */
import { describeSave, hasProfile, makeSave } from './transfer';

const CODE_RE = /KOTIK-([01])-([A-Za-z0-9_-]+)/;

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

const canCompress = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

/** Код сохранения из строки localStorage. null — сохранять нечего (котика ещё нет) */
export async function encodeSaveCode(raw: string | null): Promise<string | null> {
  if (!hasProfile(raw)) return null;
  const bytes = new TextEncoder().encode(makeSave(raw, { withProgress: true, includeThemes: true }));
  if (canCompress()) {
    try {
      return `KOTIK-1-${toBase64Url(await pipe(bytes, new CompressionStream('deflate-raw')))}`;
    } catch {
      // не сжалось — отдадим как есть
    }
  }
  return `KOTIK-0-${toBase64Url(bytes)}`;
}

/** Достаёт сохранение (строку для localStorage) из вставленного текста. null — кода нет или он повреждён */
export async function decodeSaveCode(text: string): Promise<string | null> {
  // «Заметки» и мессенджеры могут разбить длинную строку переносами
  const m = CODE_RE.exec(text.replace(/\s+/g, ''));
  if (!m) return null;
  try {
    let bytes = fromBase64Url(m[2]);
    if (m[1] === '1') {
      if (!canCompress()) return null;
      bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    }
    const save = new TextDecoder().decode(bytes);
    return hasProfile(save) ? save : null;
  } catch {
    return null;
  }
}

/** Текст для «Заметок»: подпись, чтобы через месяц было понятно, что это, и сам код */
export function saveCodeText(code: string, raw: string | null, now = new Date()): string {
  const info = describeSave(raw);
  const date = now.toLocaleDateString('ru-RU');
  return `Котик и английский — код сохранения от ${date} (котик «${info.catName ?? '—'}», монеток: ${info.coins}, уроков: ${info.lessons}).\nЧтобы вернуть прогресс: «Для родителей» → «Код сохранения» или кнопка «У меня есть код» на первом экране.\n\n${code}`;
}
