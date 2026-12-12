import { useLayoutEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { BookOpen, Check, Gamepad2, History, Palette, Snowflake, Volume2, VolumeX } from 'lucide-react'
import { Action, display, Modal } from '@/components/Arcade'
import { Landscape } from '@/components/Landscape'
import { TurnHistory } from '@/components/TurnHistory'
import { WinterScene } from '@/components/WinterScene'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Home from '@/pages/Home'
import Table from '@/pages/Table'
import { useAppStore } from '@/stores/useAppStore'

let audio: AudioContext | undefined
function beep() {
  if (!window.AudioContext) return
  audio ??= new AudioContext()
  const tone = audio.createOscillator(),
    gain = audio.createGain()
  tone.type = 'square'
  tone.frequency.value = 523
  tone.frequency.setValueAtTime(784, audio.currentTime + 0.04)
  gain.gain.value = 0.025
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.11)
  tone.connect(gain).connect(audio.destination)
  tone.start()
  tone.stop(audio.currentTime + 0.12)
}
const themes = [
  { id: 'winter', name: 'Новогодняя', icon: Snowflake },
  { id: 'pixel', name: 'Пиксельная', icon: Gamepad2 },
] as const
export default function App() {
  const { game, menu, warning, reset, theme, setTheme } = useAppStore()
  const winter = theme === 'winter'
  const headerButton = cn(
    'h-10 rounded-xl border text-white max-sm:has-[>svg]:px-2',
    winter
      ? 'border-teal-100/35 bg-[#092d39]/90 hover:bg-teal-800'
      : 'border-[#7763a9] bg-[#2c2454] shadow-[0_3px_0_#100b2b] hover:bg-[#493878]',
  )
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  const [modal, setModal] = useState<'theme' | 'rules' | 'history' | 'reset' | 'error'>()
  const [sound, setSound] = useState(true)
  const close = () => setModal(undefined)
  const newGame = () => setModal('reset')
  const rules = () => setModal('rules')
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative isolate flex min-h-dvh flex-col bg-[#17123b] font-['Golos_Text_Variable'] text-white [&_button:enabled]:cursor-pointer"
        onClickCapture={(e) => {
          if (sound && e.target instanceof Element && e.target.closest('button')) beep()
        }}
      >
        {winter ? <WinterScene /> : <Landscape />}
        <header
          className={cn(
            'flex flex-wrap items-center justify-between gap-1 px-3 sm:px-10',
            game && !menu ? 'py-2' : 'py-4 sm:py-6',
          )}
        >
          <div
            className={cn(
              display,
              'flex items-center text-lg sm:text-2xl',
              winter && 'rounded-xl bg-[#092d39]/90 px-2 py-1',
            )}
          >
            {winter ? (
              <Snowflake className="mr-2 size-7 text-amber-200" />
            ) : (
              <svg aria-hidden className="mr-2 w-7 sm:w-10" viewBox="0 0 22 16" shapeRendering="crispEdges">
                <path fill="#a776ff" d="M3 2h5v1h6V2h5v2h2v5h1v5h-2v1h-3v-1h-2v-2H7v2H5v1H2v-1H0V9h1V4h2z" />
                <path fill="#e1caff" d="M3 2h5v1h6V2h5v2H3zM1 4h2v4H1z" />
                <path fill="#231743" d="M5 5h2v2h2v2H7v2H5V9H3V7h2z" />
                <path fill="#ffdd4d" d="M16 5h2v2h-2zm-3 3h2v2h-2z" />
              </svg>
            )}
            Guess<span className="text-[#ffce40]">Race</span>
          </div>
          <div className="flex gap-1 sm:gap-3">
            <Button
              className={headerButton}
              aria-label="Оформление"
              title="Оформление"
              onClick={() => setModal('theme')}
            >
              <Palette className="size-5" />
              <span className="hidden sm:inline">Оформление</span>
            </Button>
            <Button
              className={cn(headerButton, 'size-10')}
              size="icon"
              aria-label="Звук"
              aria-pressed={sound}
              onClick={() => setSound(!sound)}
            >
              {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            </Button>
            {game && !menu && (
              <Button className={headerButton} aria-label="История ходов" onClick={() => setModal('history')}>
                <History className="size-4.5" />
                <span className="hidden sm:inline">История</span>
              </Button>
            )}
            <Button className={headerButton} aria-label="Правила" onClick={rules}>
              <BookOpen className="size-4.5" />
              <span className={cn(game && !menu && 'hidden sm:inline')}>Правила</span>
            </Button>
          </div>
        </header>
        {warning && (
          <p role="alert" className="bg-amber-200 p-2 text-center text-black">
            Сохранение недоступно. При перезагрузке прогресс будет потерян.
          </p>
        )}
        {game && !menu ? <Table game={game} reset={newGame} /> : <Home reset={newGame} />}
        {game && modal === 'history' && <TurnHistory game={game} close={close} />}
        {modal === 'theme' && (
          <Modal title="Оформление" close={close}>
            <div className="grid grid-cols-2 gap-3">
              {themes.map(({ id, name, icon: Icon }) => (
                <button
                  key={id}
                  aria-pressed={theme === id}
                  className={cn(
                    'relative grid cursor-pointer justify-items-center gap-3 rounded-xl border-2 border-white/20 py-6 font-bold text-white hover:brightness-110 aria-pressed:border-amber-300',
                    id === 'winter'
                      ? 'bg-linear-to-b from-[#123c55] to-[#18735f]'
                      : 'bg-linear-to-b from-[#2c205a] to-[#8650bf]',
                  )}
                  onClick={() => {
                    setTheme(id)
                    close()
                  }}
                >
                  {theme === id && <Check className="absolute top-2 right-2 size-5 text-amber-300" />}
                  <Icon className="size-11" />
                  {name}
                </button>
              ))}
            </div>
          </Modal>
        )}
        {modal === 'rules' && (
          <Modal title="Как играть" close={close}>
            <div className="grid gap-3 text-sm leading-relaxed">
              <p>
                Все начинают на 1. Бросайте кубик по очереди. Кто первым дойдёт до 100 или дальше, побеждает.
                Если хватило броска, отвечать не нужно.
              </p>
              <p>
                Нажмите «Играть», чтобы открыть гессер в соседней вкладке. Нужен интернет. Сыграйте первые
                пять вопросов, по одной попытке. В Вордли и Gamedle по параметрам решите одну задачу за
                несколько попыток по правилам на карточке. Знакомый вопрос пропустите до ответа. После ошибки
                в серии начните новую, сохранив счёт.
              </p>
              <p>
                Вернитесь, нажмите «Записать результат» и введите число верных ответов или баллы за разгадку.
                В TimeGuessr и GeoChallenges введите общий счёт за 5 раундов: игра переведёт его в 0–5 баллов.
                Обычно каждый балл даёт шаг.
              </p>
              <p>
                <b>Лестницы и змеи</b> срабатывают только на последнем шаге за задание. Если на стрелку
                привёл кубик, шагов за задание нет или фишка прошла мимо, перехода не будет.
              </p>
              <p>
                <b>Колесо удачи</b> отмечено золотой рамкой на шести клетках до 50-й. После задания можно
                забрать шаги или крутить колесо один раз. Три сектора обнуляют шаги за задание, два оставляют
                их без изменений, один удваивает. Бросок кубика сохраняется.
              </p>
              <p>
                <b>Рандом</b> выбирает тему случайно. <b>Джокер</b> даёт выбор игроку. <b>Подстава</b> —
                соперникам, через 10 секунд решает следующий игрок.
              </p>
              <p>
                <b>Ва-банк:</b> выберите обычный ход или риск. При риске 0–2 балла дают −5, а 3, 4 и 5 дают
                +6, +8 и +10.
              </p>
              <p>
                <b>Дуэль:</b> на счёт «три» одновременно покажите номер ответа пальцами. Ведущий нажимает
                ответ активного игрока. Победитель идёт на число верных, при ничьей оба идут на одну клетку.
                Очередь сохраняется.
              </p>
              <p>
                Rule34 · 18+ включайте только по согласию всех взрослых участников. Тему можно заменить
                брендами без штрафа.
              </p>
            </div>
            <Action onClick={close}>Понятно</Action>
          </Modal>
        )}
        {(modal === 'reset' || modal === 'error') && (
          <Modal title="Удалить сохранённую партию?" close={close}>
            <p>Восстановить её не получится.</p>
            {modal === 'error' && (
              <p role="alert" className="text-red-300">
                Не удалось удалить сохранение. Попробуйте ещё раз.
              </p>
            )}
            <Button variant="destructive" onClick={() => (reset() ? close() : setModal('error'))}>
              {modal === 'error' ? 'Повторить удаление' : 'Удалить и начать заново'}
            </Button>
            <Button variant="ghost" onClick={close}>
              Отмена
            </Button>
          </Modal>
        )}
      </div>
    </MotionConfig>
  )
}
