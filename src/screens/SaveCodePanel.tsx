import { CopySaveCode, RestoreSaveCode } from '../components/ui/SaveCode';

/** Код сохранения — резервная копия прогресса и перенос между Safari, значком на экране «Домой» и другими устройствами */
export function SaveCodePanel() {
  return (
    <div className="card col gap-16" style={{ padding: 20 }}>
      <h3>🔑 Код сохранения</h3>
      <span className="muted" style={{ fontWeight: 700 }}>
        Весь прогресс одной строкой. Сохраните её в «Заметки» или отправьте себе: если прогресс пропадёт (на iPhone Safari стирает данные сайтов) или игра откроется в другом браузере, код вернёт всё как было.
      </span>
      <CopySaveCode />
      <div className="col gap-8" style={{ borderTop: '2px dashed #e3dced', paddingTop: 14 }}>
        <b>Загрузить прогресс из кода</b>
        <RestoreSaveCode />
      </div>
    </div>
  );
}
