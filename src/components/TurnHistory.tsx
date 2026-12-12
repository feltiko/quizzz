import { History } from 'lucide-react'
import { Modal, Sprite } from '@/components/Arcade'
import { special, topics, wheelSectors } from '@/lib/game'
import type { Game } from '@/lib/game'

interface TurnHistoryProps {
  game: Game
  close: () => void
}

export function TurnHistory({ game, close }: TurnHistoryProps) {
  const { history, players, cells } = game
  return (
    <Modal title="История ходов" close={close}>
      {!history.length ? (
        <div className="grid justify-items-center gap-3 py-6 text-center text-violet-200">
          <History className="size-10" />
          Здесь появятся завершённые ходы этой партии.
        </div>
      ) : (
        <ol reversed className="grid max-h-[65dvh] gap-3 overflow-y-auto pr-1 text-base 2xl:text-[1.1vw]">
          {history.map((entry, i) => {
            const number = history.length - i
            const card = 'grid gap-2 rounded-xl bg-(--game-well) p-4 wrap-anywhere'
            // Older saves only contain the route as text.
            if (typeof entry === 'string') {
              return (
                <li key={number} className={card}>
                  <b>Ход {number}</b>
                  {entry}
                </li>
              )
            }
            const { turn, moves } = entry
            const topic = turn.alternate && turn.topic === 'games' ? 'gameClues' : turn.topic
            const details = [
              special[cells[turn.cell]],
              topic && topics[topic].name,
              turn.risk === undefined ? null : turn.risk ? 'Риск' : 'Обычный ход',
              turn.points && `${Number(turn.points).toLocaleString('ru-RU')} очк.`,
              turn.sector !== undefined && `Колесо ×${wheelSectors[turn.sector]}`,
            ]
            return (
              <li key={number} className={card}>
                <div className="flex justify-between font-semibold text-amber-300">
                  <span>Ход {number}</span>
                  <span>Кубик: {turn.dice}</span>
                </div>
                <p className="font-semibold">{details.filter(Boolean).join(' · ')}</p>
                {moves.map(({ index, text, correct }) => (
                  <div key={index} className="flex items-center gap-3 text-violet-200">
                    <Sprite id={players[index].id} className="size-[1.6em]" />
                    <span className="flex-1">{text}</span>
                    {turn.cell !== 100 && <b className="text-white">{correct}/5</b>}
                  </div>
                ))}
              </li>
            )
          })}
        </ol>
      )}
    </Modal>
  )
}
