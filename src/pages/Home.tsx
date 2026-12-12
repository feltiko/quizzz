import { useState } from 'react'
import {
  ChevronRight,
  GripVertical,
  Play,
  Shuffle,
  SlidersHorizontal,
  UsersRound,
  ListOrdered,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { Action, colors, display, Modal, panel, Sprite, Title } from '@/components/Arcade'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { canDuel, shuffle, start, topics } from '@/lib/game'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/stores/useAppStore'

const defaultTopics = Object.keys(topics).filter((key) => key !== 'adult')
const toggleStyle =
  'data-[size=default]:h-6 data-[size=default]:w-11 data-[state=unchecked]:bg-(--game-line) data-[state=checked]:bg-(--game-selected) [&_span]:size-5 [&_span]:bg-white [&_span]:translate-x-[1px] [&_span[data-state=checked]]:translate-x-[21px]'

export default function Home({ reset }: { reset: () => void }) {
  const { game, save, resume } = useAppStore()
  const [count, setCount] = useState(6)
  const [players, setPlayers] = useState(() => colors.map((_, id) => ({ id, name: '' })))
  const [active, setActive] = useState(defaultTopics)
  const [editing, setEditing] = useState(false)
  const [selected, setSelected] = useState<number>()
  const visible = players.slice(0, count)
  function move(from: number, to: number) {
    const next = [...players]
    next.splice(to, 0, ...next.splice(from, 1))
    setPlayers(next)
    setSelected(undefined)
  }
  function toggle(key: string) {
    setActive(active.includes(key) ? active.filter((k) => k !== key) : [...active, key])
  }
  const warning = !active.some(canDuel) && (
    <p className="text-sm text-amber-300">Нет тем для дуэли. Вместо дуэлей будет рандом.</p>
  )
  return (
    <main className="mx-auto flex w-full max-w-[800px] flex-1 flex-col justify-center px-4 pt-5 pb-12 sm:px-7 sm:max-lg:[zoom:.85] sm:[@media(max-height:800px)]:[zoom:.85] sm:[@media(max-height:730px)]:[zoom:.83]">
      <Title />
      {game ? (
        <section className={cn(panel, 'mx-auto grid w-full max-w-md gap-5 p-7 text-center')}>
          <h2 className={cn(display, 'text-2xl')}>Сохранённая партия</h2>
          <p>
            Участников: {game.players.length} ·{' '}
            {game.players.some((p) => p.position === 100)
              ? 'Игра завершена'
              : `Ходит ${game.players[game.current].name}`}
          </p>
          <Action onClick={resume}>
            <Play fill="currentColor" />
            Продолжить
          </Action>
          <Button variant="ghost" onClick={reset}>
            Новая игра
          </Button>
        </section>
      ) : (
        <section className={cn(panel, 'mx-auto w-full max-w-[646px] p-4 pb-6 sm:p-7 sm:pb-8')}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 font-semibold sm:text-lg">
              <UsersRound className="size-5 text-(--game-tint)" />
              Количество участников
            </h2>
            <div className="flex w-full gap-1 sm:w-auto sm:gap-1.5">
              {Array.from({ length: players.length - 1 }, (_, i) => i + 2).map((n) => (
                <Button
                  key={n}
                  aria-pressed={count === n}
                  onClick={() => {
                    setCount(n)
                    setSelected(undefined)
                  }}
                  className={cn(
                    display,
                    'h-10 min-w-0 flex-1 rounded-lg border-2 px-0 text-lg sm:w-10',
                    count === n
                      ? 'border-(--game-tint) bg-(--game-selected) text-white shadow-md hover:bg-(--game-selected)'
                      : 'border-(--game-line) bg-(--game-tile) text-white/90 shadow-md hover:bg-accent',
                  )}
                >
                  {n}
                </Button>
              ))}
            </div>
          </div>
          <div className="mt-6 mb-3 flex items-center justify-between border-t border-(--game-line) pt-4">
            <h2 className="flex items-center gap-2.5 font-semibold sm:text-lg">
              <ListOrdered className="size-5 text-(--game-tint)" />
              Порядок ходов
            </h2>
            <Button
              variant="ghost"
              className="px-1 text-(--game-tint) hover:text-white"
              onClick={() => {
                const next = shuffle(visible)
                if (next.every((p, i) => p === visible[i])) next.push(next.shift()!)
                setPlayers([...next, ...players.slice(count)])
                setSelected(undefined)
              }}
            >
              <Shuffle />
              Перемешать
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {visible.map(({ id, name }, i) => (
              <motion.div
                layout="position"
                key={id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  if (selected !== undefined) move(selected, i)
                }}
                className={cn(
                  'flex h-[54px] items-center gap-3 rounded-xl border-2 border-(--game-line) bg-(--game-well) px-3 shadow-inner focus-within:border-(--game-tint)',
                  selected === i && 'border-amber-300',
                )}
              >
                <Sprite id={id} />
                <Input
                  aria-label={`Игрок ${id + 1}`}
                  maxLength={20}
                  autoComplete="off"
                  placeholder={`Игрок ${id + 1}`}
                  value={name}
                  onChange={(e) =>
                    setPlayers(players.map((p) => (p.id === id ? { id, name: e.target.value } : p)))
                  }
                  className="min-w-0 border-0 p-0 text-base font-medium shadow-none placeholder:text-white/70 focus-visible:ring-0 md:text-base dark:bg-transparent"
                />
                <button
                  draggable
                  aria-label={`Переместить игрока ${id + 1}`}
                  title="Перетащите или выберите две позиции"
                  className="cursor-grab p-1 text-white/50 hover:text-white"
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', String(i))
                    setSelected(i)
                  }}
                  onDragEnd={() => setSelected(undefined)}
                  onClick={() => (selected === undefined ? setSelected(i) : move(selected, i))}
                >
                  <GripVertical className="size-5" />
                </button>
              </motion.div>
            ))}
          </div>
          {selected !== undefined && (
            <p className="mt-2 text-sm text-amber-200">Выберите ручку другой позиции.</p>
          )}
          <div className="my-6 flex flex-wrap items-center justify-between gap-3 border-t border-(--game-line) pt-5">
            <Button
              variant="ghost"
              onClick={() => setEditing(true)}
              className="h-10 gap-2.5 text-base font-semibold has-[>svg]:px-0"
            >
              <SlidersHorizontal className="size-5 text-(--game-tint)" />
              Темы игры
              <span className="rounded-md bg-secondary px-2 py-0.5 text-sm text-(--game-tint)">
                {active.length}
              </span>
              <ChevronRight className="size-4 text-(--game-tint)" />
            </Button>
            <label className="flex cursor-pointer items-center gap-2 font-medium">
              Rule34{' '}
              <span className="rounded-md bg-[#592746] px-1.5 py-0.5 text-xs font-bold text-[#ff91ae]">
                18+
              </span>
              <Switch
                aria-label="Rule34 · 18+"
                className={toggleStyle}
                checked={active.includes('adult')}
                onCheckedChange={() => toggle('adult')}
              />
            </label>
            {warning}
          </div>
          <Action
            className="h-14 gap-3 text-xl uppercase tracking-wide"
            onClick={() =>
              save(
                start(
                  visible.map((p) => ({ ...p, name: p.name.trim() || `Игрок ${p.id + 1}` })),
                  active,
                ),
              )
            }
          >
            <Play className="size-5" fill="currentColor" />
            Начать игру
          </Action>
          {editing && (
            <Modal title="Темы игры" close={() => setEditing(false)}>
              {defaultTopics.map((key) => (
                <label key={key} className="flex cursor-pointer items-center justify-between">
                  {topics[key].name}
                  <Switch
                    className={toggleStyle}
                    checked={active.includes(key)}
                    disabled={active.includes(key) && active.filter((k) => k !== 'adult').length === 1}
                    onCheckedChange={() => toggle(key)}
                  />
                </label>
              ))}
              {warning}
              <Action onClick={() => setEditing(false)}>Готово</Action>
            </Modal>
          )}
        </section>
      )}
    </main>
  )
}
