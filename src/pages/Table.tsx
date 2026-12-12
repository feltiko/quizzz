import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Bot,
  Car,
  Clock3,
  Clapperboard,
  Dices,
  Disc3,
  Flag,
  Flame,
  Gamepad2,
  Ghost,
  Globe,
  Languages,
  MapPin,
  Music,
  PartyPopper,
  Pizza,
  Shapes,
  SlidersHorizontal,
  Smile,
  Spade,
  Swords,
  Tag,
  Trophy,
  WholeWord,
  Undo2,
} from 'lucide-react'
import { Action, display, Modal, panel, Sprite } from '@/components/Arcade'
import { DiceRoll } from '@/components/DiceRoll'
import { Button } from '@/components/ui/button'
import { TurnCard } from '@/components/TurnCard'
import { confirmTurn, hasWheel, jumps, roll, routes, special, start, topics, undo, update } from '@/lib/game'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/stores/useAppStore'
import type { Game } from '@/lib/game'
import type { LucideIcon } from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  games: Gamepad2,
  gameClues: SlidersHorizontal,
  word: WholeWord,
  time: Clock3,
  locations: MapPin,
  film: Clapperboard,
  anime: Smile,
  music: Music,
  food: Pizza,
  price: Tag,
  ai: Bot,
  cars: Car,
  geo: Globe,
  lang: Languages,
  brands: Shapes,
  adult: PartyPopper,
  start: Flag,
  finish: Trophy,
  risk: Flame,
  trap: Ghost,
  joker: Spade,
  duel: Swords,
  random: Dices,
}
const order = Array.from({ length: 100 }, (_, i) =>
  Math.floor(i / 10) % 2 ? 91 - Math.floor(i / 10) * 10 + (i % 10) : 100 - i,
)

interface Hop {
  index: number
  from: number
  to: number
}

function hops(index: number, from: number, end: number, position = end): Hop[] {
  const path: Hop[] = []
  while (from !== end) {
    const to = from + Math.sign(end - from)
    path.push({ index, from, to })
    from = to
  }
  if (end !== position) path.push({ index, from: end, to: position })
  return path
}

function JumpingPawn({ hop, id, onLand }: { hop: Hop; id: number; onLand: () => void }) {
  // One overlay slot spans exactly one cell plus its share of the grid gap.
  const start = order.indexOf(hop.from)
  const end = order.indexOf(hop.to)
  const long = Math.abs(hop.to - hop.from) > 1
  const x = (start % 10) * 100
  const y = Math.floor(start / 10) * 100
  const targetX = (end % 10) * 100
  const targetY = Math.floor(end / 10) * 100
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -inset-[calc(var(--gap)/2)] z-10 col-span-full row-span-full"
    >
      <motion.div
        className="grid h-[10%] w-[10%] place-items-center [container-type:size]"
        initial={{ x: `${x}%`, y: `${y}%` }}
        animate={{
          x: [`${x}%`, `${(x + targetX) / 2}%`, `${targetX}%`, `${targetX}%`],
          y: [`${y}%`, `${(y + targetY) / 2 - (long ? 95 : 42)}%`, `${targetY}%`, `${targetY}%`],
          scale: [1, long ? 1.5 : 1.2, 0.9, 1],
        }}
        transition={{ duration: long ? 0.65 : 0.24, times: [0, 0.42, 0.86, 1], ease: 'linear' }}
        onAnimationComplete={onLand}
      >
        <Sprite id={id} className="size-[70cqmin] drop-shadow-[0_3px_6px_#000a]" />
      </motion.div>
    </div>
  )
}
interface TableProps {
  game: Game
  reset: () => void
}
export default function Table({ game, reset }: TableProps) {
  const save = useAppStore((s) => s.save)
  const reduced = useReducedMotion() ?? false
  const [rolling, setRolling] = useState<{ before: Game; value: number }>()
  const [walking, setWalking] = useState<{ before: Game; path: Hop[] }>()
  const hop = walking?.path[0]
  const g = rolling?.before ?? walking?.before ?? game
  const [cell, setCell] = useState<number>()
  const [minimized, setMinimized] = useState(false)
  const current = g.players[g.current]
  function position(index: number) {
    if (walking) {
      const next = walking.path.find((step) => step.index === index)
      return next?.from ?? game.players[index].position
    }
    return index === g.current && g.turn ? g.turn.cell : g.players[index].position
  }
  function finishWalk() {
    if (game.turn?.deadline) save(update(game, { deadline: Date.now() + 10000 }))
    setWalking(undefined)
  }
  function confirm() {
    const path = routes(g).flatMap(({ index, from, end, position }) => hops(index, from, end, position))
    if (!reduced && path.length) setWalking({ before: g, path })
    save(confirmTurn(g))
  }
  const winners = g.players.filter((p) => p.position === 100)
  const standings = g.players
    .map((player, index) => ({ ...player, position: position(index) }))
    .sort((a, b) => b.position - a.position)
  const undoButton = (
    <Button
      variant="ghost"
      disabled={!!walking || !!g.turn || !g.undo?.turn?.scoring}
      onClick={() => save(undo(g))}
    >
      <Undo2 />
      Отменить ход
    </Button>
  )
  if (winners.length)
    return (
      <main className={cn(panel, 'm-auto grid w-[92%] max-w-lg gap-5 p-6 text-center')}>
        <Trophy className="mx-auto size-16 text-amber-300" />
        <h1 className={cn(display, 'text-2xl')}>
          {winners.length > 1 ? 'Общая победа' : 'Победа'}: {winners.map((p) => p.name).join(' и ')}
        </h1>
        <table className="text-sm">
          <thead>
            <tr>
              <th>Игрок</th>
              <th>Клетка</th>
              <th>Ходов</th>
              <th>Баллов</th>
            </tr>
          </thead>
          <tbody>
            {[...g.players]
              .sort((a, b) => b.position - a.position)
              .map((p) => (
                <tr key={p.id}>
                  <td className="max-w-36 truncate py-2">{p.name}</td>
                  <td>{p.position}</td>
                  <td>{p.turns}</td>
                  <td>{p.correct}</td>
                </tr>
              ))}
          </tbody>
        </table>
        <Action onClick={() => save(start(g.players, g.active))}>Реванш тем же составом</Action>
        <div>
          {undoButton}
          <Button variant="ghost" onClick={reset}>
            Новая игра
          </Button>
        </div>
      </main>
    )
  return (
    <main className="mx-auto grid w-full max-w-[200dvh] items-start gap-5 px-[2vw] pt-2 pb-4 md:grid-cols-[minmax(0,1fr)_clamp(210px,23vw,48dvh)] md:grid-rows-[minmax(420px,1fr)_auto] md:h-[calc(100dvh-56px)] md:min-h-[550px]">
      <section
        aria-label="Игровое поле"
        className={cn(
          panel,
          'relative grid aspect-square w-full grid-cols-10 grid-rows-10 gap-(--gap) p-1 [--gap:2px] sm:p-2 sm:[--gap:4px] md:h-full md:aspect-auto 2xl:[--gap:6px]',
        )}
      >
        {order.map((n) => {
          const kind = g.cells[n],
            Icon = icons[kind],
            to = jumps[n]
          const occupants = g.players.filter((_, i) => i !== hop?.index && position(i) === n)
          const wheel = hasWheel(g, n)
          const label = [
            `${n} · ${special[kind] ?? topics[kind].name}${to ? ` → ${to}` : ''}`,
            ...(wheel ? ['Колесо удачи'] : []),
            ...occupants.map((p) => p.name),
          ].join(' · ')
          return (
            <button
              key={n}
              title={label}
              aria-label={label}
              disabled={!!walking}
              onClick={() => setCell(n)}
              className={cn(
                'relative flex min-h-0 items-center justify-center rounded-[10%] bg-(--game-tile) text-violet-200 hover:brightness-125 [container-type:size]',
                special[kind] && 'bg-(--game-special) text-amber-200',
                to && (to > n ? 'bg-[#18545b] text-emerald-200' : 'bg-[#702c54] text-rose-200'),
                wheel && 'inset-ring-2 inset-ring-amber-300/80',
                (hop?.from ?? position(g.current)) === n && 'ring-2 ring-amber-300',
              )}
            >
              <span className="absolute top-0 left-[5%] text-[clamp(9px,26cqmin,2.4dvh)] font-bold leading-tight text-white">
                {n}
              </span>
              <Icon
                className={cn(
                  'size-[43cqmin]',
                  occupants.length ? 'absolute top-[4%] right-[4%] size-[25cqmin]' : 'mt-[6cqmin]',
                )}
              />
              {wheel && (
                <Disc3 className="absolute bottom-[4%] left-[4%] size-[30cqmin] rounded-full bg-amber-300 text-slate-950" />
              )}
              {to && (
                <span className="absolute right-[3%] bottom-0 text-[clamp(9px,24cqmin,2.3dvh)] leading-tight font-bold">
                  {to > n ? '↑' : '↓'}
                  {to}
                </span>
              )}
              {occupants.length > 0 && (
                <span
                  className={cn(
                    'absolute inset-x-0 mx-auto flex max-w-[98cqmin] flex-wrap justify-center gap-[3cqmin]',
                    occupants.length >= 7 && !to && 'max-w-[130cqmin]',
                    !to && 'top-[30%]',
                  )}
                >
                  {occupants.map((p) => (
                    <Sprite
                      key={p.id}
                      id={p.id}
                      className={cn(
                        'size-[60cqmin]',
                        occupants.length === 2 && 'size-[46cqmin]',
                        occupants.length >= 3 && 'size-[30cqmin]',
                        occupants.length >= 7 && 'size-[min(22cqw,30cqmin)]',
                        to && 'max-h-[42cqmin]',
                        to && occupants.length >= 4 && 'size-[20cqmin]',
                      )}
                    />
                  ))}
                </span>
              )}
            </button>
          )
        })}
        {walking && hop && (
          <JumpingPawn
            key={walking.path.length}
            id={g.players[hop.index].id}
            hop={hop}
            onLand={() => {
              if (walking.path.length === 1) finishWalk()
              else setWalking({ ...walking, path: walking.path.slice(1) })
            }}
          />
        )}
      </section>
      <aside className={cn(panel, 'grid w-full min-w-0 gap-3 p-3 lg:p-[1.2vw]')}>
        <h2 className={cn(display, 'flex items-center gap-2 text-[clamp(18px,1.7vw,3.4dvh)] text-amber-300')}>
          <Trophy className="size-[1.15em]" />
          Лидерборд
        </h2>
        <ol
          className={cn(
            'grid gap-[1dvh] border-t border-(--game-line) pt-[1.5dvh]',
            standings.length > 6 && 'gap-[0.7dvh] [&>li]:py-[0.85dvh]',
          )}
        >
          {standings.map((p, i) => (
            <li
              key={p.id}
              aria-current={p.id === current.id}
              className={cn(
                'flex min-w-0 items-center gap-[.5em] rounded-xl bg-(--game-well) px-[.5em] py-[1.2dvh] text-[clamp(14px,1.3vw,2.6dvh)] font-semibold',
                p.id === current.id && 'bg-(--game-active) text-amber-300 ring-2 ring-amber-300',
              )}
            >
              <span className="text-violet-300">{i + 1}</span>
              <Sprite id={p.id} className="size-[1.65em]" />
              <span className="truncate" title={p.name}>
                {p.name}
              </span>
              <b className={cn(display, 'ml-auto text-[1.2em]')}>{p.position}</b>
            </li>
          ))}
        </ol>
      </aside>
      <footer className="col-span-full row-start-2 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-(--game-bar) px-3 pt-2 pb-3 md:flex-nowrap md:justify-between lg:px-6">
        <div className="flex min-w-0 items-center gap-3 text-[clamp(16px,1.4vw,3dvh)] md:flex-1">
          <Sprite id={current.id} className="size-[1.8em]" />
          <span className="truncate">
            Ходит <b>{current.name}</b>
          </span>
        </div>
        <Action
          disabled={!!rolling || !!walking}
          className="h-[clamp(44px,5.5dvh,7vw)] text-[clamp(16px,1.5vw,3dvh)] md:w-auto md:min-w-[26vw]"
          onClick={(e) => {
            setMinimized(false)
            if (rolling || g.turn || e.detail >= 2) return
            const value = 1 + Math.floor(Math.random() * 6)
            setRolling({ before: g, value })
            save(roll(g, value))
          }}
        >
          <Dices className="size-[1.4em]" />
          {hop ? `Клетка ${hop.to}` : g.turn ? 'Вернуться к ходу' : 'Бросить кубик'}
        </Action>
        <div className="flex justify-end md:flex-1 [&_button]:text-[clamp(13px,1.1vw,2.3dvh)]">
          {undoButton}
          <Button variant="ghost" onClick={reset}>
            Новая игра
          </Button>
        </div>
      </footer>
      {rolling && (
        <DiceRoll
          value={rolling.value}
          reduced={reduced}
          onFinish={() => {
            if (reduced) finishWalk()
            else setWalking({ before: g, path: hops(g.current, current.position, game.turn?.cell ?? 100) })
            setRolling(undefined)
          }}
        />
      )}
      {g.turn && !walking && !minimized && (
        <Modal
          title={g.turn.scoring ? 'Результат' : `Ход ${g.history.length + 1}`}
          close={() => setMinimized(true)}
        >
          <TurnCard game={g} onConfirm={confirm} />
        </Modal>
      )}
      {cell && (
        <Modal
          title={`${cell} · ${special[g.cells[cell]] ?? topics[g.cells[cell]].name}`}
          close={() => setCell(undefined)}
        >
          <p>
            {jumps[cell] ? `${jumps[cell] > cell ? 'Лестница' : 'Змея'} → ${jumps[cell]}` : 'Без перехода'}
          </p>
          {jumps[cell] && <p>Переход сработает, только если сюда приведёт последний шаг за задание.</p>}
          {hasWheel(g, cell) && (
            <p className="text-amber-300">
              Колесо удачи · после задания можно рискнуть шагами: ×0, ×1 или ×2.
            </p>
          )}
          {g.players.map(
            (p, i) =>
              position(i) === cell && (
                <p key={p.id} className="flex items-center gap-2">
                  <Sprite id={p.id} />
                  {p.name}
                </p>
              ),
          )}
        </Modal>
      )}
    </main>
  )
}
