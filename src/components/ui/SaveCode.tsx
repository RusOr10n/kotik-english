import { useEffect, useRef, useState } from 'react';
import { STORAGE_KEY } from '../../state/storageKey';
import { decodeSaveCode, encodeSaveCode, saveCodeText } from '../../transfer/saveCode';
import { describeSave, hasProfile } from '../../transfer/transfer';

const areaStyle: React.CSSProperties = {
  width: '100%',
  fontFamily: 'ui-monospace, Menlo, monospace',
  fontSize: 14,
  padding: 10,
  borderRadius: 12,
  border: '2px solid #e3dced',
  resize: 'vertical',
  wordBreak: 'break-all',
};

function readSave(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Код сохранения: показать, скопировать, отправить в «Заметки» */
export function CopySaveCode() {
  // null — ещё готовится, '' — сохранять нечего
  const [text, setText] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const area = useRef<HTMLTextAreaElement>(null);

  // код готовим заранее: Safari разрешает запись в буфер только сразу по нажатию, без ожидания
  useEffect(() => {
    const raw = readSave();
    let alive = true;
    void encodeSaveCode(raw).then((code) => alive && setText(code ? saveCodeText(code, raw) : ''));
    return () => {
      alive = false;
    };
  }, []);

  if (text === '') return <span className="muted" style={{ fontWeight: 700 }}>Пока сохранять нечего: котика ещё нет.</span>;

  const selectAll = () => area.current?.setSelectionRange(0, area.current.value.length);
  const copy = () => {
    if (!text) return;
    const manual = () => {
      area.current?.focus();
      selectAll();
      setStatus('manual');
    };
    if (!navigator.clipboard?.writeText) return manual();
    navigator.clipboard.writeText(text).then(() => setStatus('copied'), manual);
  };
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div className="col gap-8">
      <textarea ref={area} readOnly rows={4} style={areaStyle} value={text ?? 'Готовлю код…'} onFocus={selectAll} />
      <div className="row gap-8" style={{ flexWrap: 'wrap' }}>
        <button className="btn small" disabled={!text} onClick={copy}>📋 Скопировать код</button>
        {canShare && (
          <button className="btn white small" disabled={!text} onClick={() => text && navigator.share({ text }).catch(() => undefined)}>
            ⬆️ Отправить / в Заметки
          </button>
        )}
      </div>
      {status === 'copied' && (
        <span style={{ fontWeight: 700, color: 'var(--good-dark)' }}>Скопировано! Вставьте код в «Заметки» или отправьте себе в мессенджер.</span>
      )}
      {status === 'manual' && <span style={{ fontWeight: 700 }}>Текст выделен — нажмите «Скопировать» в появившемся меню.</span>}
    </div>
  );
}

/** Ввод кода сохранения: заменяет прогресс на этом устройстве и перезапускает игру */
export function RestoreSaveCode() {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setError('');
    setBusy(true);
    const save = await decodeSaveCode(value);
    setBusy(false);
    if (!save) {
      setError('Не получилось прочитать код. Вставьте его целиком — он начинается с KOTIK-.');
      return;
    }
    const info = describeSave(save);
    const what = `котик «${info.catName ?? '—'}», монеток: ${info.coins}, уроков пройдено: ${info.lessons}`;
    const replace = hasProfile(readSave()) ? '\nТекущий прогресс на этом устройстве будет заменён.' : '';
    if (!window.confirm(`Загрузить из кода: ${what}?${replace}`)) return;
    try {
      localStorage.setItem(STORAGE_KEY, save);
      location.reload();
    } catch {
      setError('Браузер не дал сохранить прогресс. Проверьте, что сайт не открыт в режиме «Частный доступ».');
    }
  };

  return (
    <div className="col gap-8">
      <textarea
        rows={3}
        style={areaStyle}
        value={value}
        placeholder="Вставьте сюда код сохранения (KOTIK-…)"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => setValue(e.target.value)}
      />
      <div>
        <button className="btn good small" disabled={!value.trim() || busy} onClick={() => void load()}>
          🔑 Загрузить прогресс
        </button>
      </div>
      {error && <span style={{ fontWeight: 700, color: 'var(--bad-dark)' }}>{error}</span>}
    </div>
  );
}
