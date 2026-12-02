import { motion } from 'framer-motion';
import { useGame } from '../../state/store';
import { Icon } from './Icon';
import { CopySaveCode } from './SaveCode';

/** Как добавить игру на экран «Домой» на iPhone и не потерять уже набранный прогресс */
export function IosHomeScreenGuide() {
  const hasProgress = useGame((s) => !!s.profile);
  return (
    <div className="col gap-12">
      <ol className="steps">
        <li>
          Нажмите кнопку «Поделиться» <b>⬆️</b> (в Safari — внизу экрана или в меню <b>•••</b>).
        </li>
        <li>
          Выберите <b>«На экран Домой»</b> и нажмите <b>«Добавить»</b> — на экране появится котик 🐱.
        </li>
        <li>Дальше открывайте игру только этим значком.</li>
      </ol>
      {hasProgress && (
        <div className="col gap-8" style={{ background: '#fff7e6', borderRadius: 14, padding: 14 }}>
          <b>Прогресс из Safari на значок сам не перейдёт. Чтобы его забрать:</b>
          <ol className="steps">
            <li>Скопируйте код сохранения кнопкой ниже (можно ещё отправить его в «Заметки» на всякий случай).</li>
            <li>Откройте игру со значка на экране «Домой».</li>
            <li>
              На первом экране нажмите <b>«🔑 У меня есть код»</b> и вставьте код.
            </li>
          </ol>
          <CopySaveCode />
        </div>
      )}
      <span className="muted" style={{ fontWeight: 600 }}>
        Если игра открыта внутри Telegram, WhatsApp или другого приложения, сначала откройте ссылку в Safari: в мессенджере прогресс тоже может пропасть.
      </span>
    </div>
  );
}

/** Предупреждение в Safari на iPhone: здесь прогресс может пропасть, лучше играть со значка */
export function IosSafariHint({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="center"
      style={{ position: 'fixed', inset: 0, background: 'rgba(58,51,80,0.45)', zIndex: 80, padding: 16 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="card col gap-12 modal"
        style={{ padding: 22, width: 480, maxWidth: '100%', maxHeight: '100%', overflowY: 'auto', userSelect: 'text' }}
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
      >
        <span className="muted" style={{ fontWeight: 800 }}>Для взрослых</span>
        <h2 className="row gap-8" style={{ fontSize: 22 }}>
          <Icon name="install" size={28} /> Добавьте игру на экран «Домой»
        </h2>
        <span style={{ fontWeight: 700 }}>
          В Safari на iPhone прогресс может пропасть: если игру не открывать 7 дней, iPhone сам стирает её данные. Игра со значка на экране «Домой» хранит прогресс надёжно.
        </span>
        <IosHomeScreenGuide />
        <div>
          <button className="btn good small" onClick={onClose}>Понятно</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
