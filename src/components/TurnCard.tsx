import { useEffect, useState } from 'react'
import { ArrowUpRight, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from 'lucide-react'
import { Action, display, Sprite } from '@/components/Arcade'
import { LuckyWheel } from '@/components/LuckyWheel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  assign,
  duel,
  hasWheel,
  jumps,
  recordPoints,
  routes,
  special,
  spinWheel,
  topics,
  update,
} from '@/lib/game'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/stores/useAppStore'
import type { Game } from '@/lib/game'

function Countdown({ deadline, next }: { deadline: number; next: string }) {
  const [now, setNow] = useState(Date.now)
  const seconds = Math.ceil((deadline - now) / 1000)
  useEffect(() => {
    if (seconds <= 0) return
    const timer = setTimeout(() => setNow(Date.now()), 250)
    return () => clearTimeout(timer)
  }, [seconds, now])
  return <p>{seconds > 0 ? `Соперники выбирают тему · ${seconds} с` : `Тему выбирает ${next}`}</p>
}
const dice = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6]
const alternatives: Record<string, [string, string]> = {
  games: topics.gameClues.sites[0],
  adult: ['Higher or Lower → Franchise Posts', 'https://www.higherorlowergame.com/rule-34/'],
}
interface TurnCardProps {
  game: Game
  onConfirm: () => void
}
export function TurnCard({ game: g, onConfirm }: TurnCardProps) {
  const save = useAppStore((s) => s.save)
  const [animateWheel, setAnimateWheel] = useState(false)
  const { players, current, turn: t } = g
  const player = players[current]
  if (!t) return null
  const Die = dice[t.dice - 1]
  const kind = g.cells[t.cell]
  const opponent = t.opponent
  const host = players.find((_, i) => i !== current && i !== opponent) ?? player
  const legacyGuess = t.alternate && t.topic === 'games'
  const topic = t.topic ? topics[legacyGuess ? 'gameClues' : t.topic] : undefined
  const site = topic && (t.alternate ? alternatives[t.topic!] : topic.sites[t.site ?? 0])
  const max = topic?.maxPoints
  const invalid = !!t.points && t.score === undefined
  const moves = routes(g)
  const wheel = hasWheel(g, t.cell)
  if (t.sector !== undefined && t.score !== undefined) {
    return (
      <LuckyWheel
        sector={t.sector}
        score={t.score}
        animate={animateWheel}
        route={moves[0].text}
        onConfirm={onConfirm}
      />
    )
  }
  function openSite(game: Game, url: string) {
    save(update(game, { opened: true }))
    window.open(url, '_blank', 'noopener,noreferrer')
  }
  return (
    <div className="grid gap-4 pb-3 text-base sm:text-lg 2xl:text-[1.25vw] [&_button]:sm:text-base [&_button]:2xl:text-[1.15vw] [&_button]:2xl:min-h-[3vw]">
      <div className="flex items-center gap-3">
        <Sprite id={player.id} className="size-10" />
        <div className="min-w-0 flex-1">
          <p className="text-violet-200">Клетка {t.cell}</p>
          <h2 className={cn(display, 'truncate text-[1.25em]')}>{player.name}</h2>
        </div>
        <Die className="size-[3em] text-amber-300" />
      </div>
      <h3 className={cn(display, 'text-[1.25em] text-amber-300')}>
        {kind && special[kind]}
        {kind && special[kind] && topic ? ' · ' : ''}
        {topic && topic.name}
        {t.risk !== undefined && (t.risk ? ' · риск' : ' · обычный ход')}
      </h3>
      {jumps[t.cell] && (
        <p className="rounded-xl bg-(--game-well) p-3 text-violet-200">
          {jumps[t.cell] > t.cell ? 'Лестница' : 'Змея'} не сработает: сюда тебя привёл кубик.
          Стрелки работают только на последнем шаге за задание.
        </p>
      )}
      {wheel && (
        <p className="rounded-xl bg-(--game-well) p-3 text-amber-200">
          Колесо удачи · можно забрать шаги или рискнуть. Из 6 секторов: три ×0, два ×1 и один ×2.
        </p>
      )}
      {!topic && kind === 'duel' && (
        <>
          Выберите соперника
          {players.map(
            (p, i) =>
              i !== current && (
                <Button key={p.id} variant="secondary" onClick={() => save(duel(g, i))}>
                  {p.name}
                </Button>
              ),
          )}
        </>
      )}
      {!topic && kind !== 'duel' && (
        <>
          {t.deadline ? (
            <Countdown deadline={t.deadline} next={players[(current + 1) % players.length].name} />
          ) : (
            <p>Выберите тему для себя</p>
          )}
          <div className="grid grid-cols-2 gap-2">
            {g.active.map((key) => (
              <Button
                key={key}
                variant="secondary"
                className="h-auto min-h-10 px-1 text-xs whitespace-normal"
                onClick={() => save(assign(g, key))}
              >
                {topics[key].name}
              </Button>
            ))}
          </div>
        </>
      )}
      {kind === 'risk' && t.risk === undefined && (
        <>
          <p>Обычный ход: +1 за балл. Риск: 0–2 балла → −5, 3 → +6, 4 → +8, 5 → +10.</p>
          <Button onClick={() => save(update(g, { risk: false }))}>Обычный ход</Button>
          <Action onClick={() => save(update(g, { risk: true }))}>Риск</Action>
        </>
      )}
      {topic && site && (kind !== 'risk' || t.risk !== undefined) && !t.scoring && (
        <>
          {opponent !== undefined && (
            <p>
              Против: {players[opponent].name}. Ведущий: {host.name}. На «три» покажите номер варианта слева
              направо, сверху вниз. Ведущий нажимает ответ игрока {player.name} и называет верный.
            </p>
          )}
          <p className="font-semibold">{site[0]}</p>
          <p className="text-violet-200">
            {topic.rule}
            {!topic.singlePuzzle && !max && ' Всего 5 вопросов. При смене сайта сохраните счёт.'}
          </p>
          {t.opened ? (
            <Action onClick={() => save(update(g, { scoring: true }))}>Записать результат</Action>
          ) : (
            <Action onClick={() => openSite(g, site[1])}>
              Играть <ArrowUpRight />
            </Action>
          )}
          <div className="mt-1 flex flex-wrap gap-2">
            {t.opened && (
              <Button variant="secondary" className="flex-1" onClick={() => openSite(g, site[1])}>
                Открыть снова
              </Button>
            )}
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                const next = t.alternate ? g : assign(g, t.topic!)
                openSite(next, t.alternate ? site[1] : topic.sites[next.turn!.site!][1])
              }}
            >
              Другой сайт
            </Button>
          </div>
          {t.topic === 'adult' && (
            <Button variant="secondary" onClick={() => save(update(assign(g, 'brands'), { opened: false }))}>
              Заменить на бренды
            </Button>
          )}
          {!t.opened && (t.topic === 'adult' || legacyGuess) && (
            <Button variant="ghost" onClick={() => save(update(g, { alternate: !t.alternate }))}>
              {t.alternate ? 'Обычный режим' : 'Сравнить франшизы'}
            </Button>
          )}
          <Button
            variant="ghost"
            className="text-xs text-violet-200"
            onClick={() =>
              save(
                update(t.topic === 'geo' && t.site === 0 ? assign(g, 'brands') : assign(g, 'geo', 0), {
                  opened: false,
                }),
              )
            }
          >
            Тема недоступна → {t.topic === 'geo' && t.site === 0 ? 'Бренды' : 'Флаги'}
          </Button>
        </>
      )}
      {max && (
        <div className="grid grid-cols-5 gap-1 text-center text-xs sm:text-sm 2xl:text-[1vw]">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={cn(
                'rounded-lg bg-(--game-tile) py-2',
                t.score === n && 'bg-amber-300 text-(--game-panel)',
              )}
            >
              от {(((n - 0.5) * max) / 5).toLocaleString('ru-RU')}
              <b className="block text-[1.3em]">{n} б.</b>
            </div>
          ))}
        </div>
      )}
      {t.scoring && (
        <>
          {max ? (
            <div className="grid gap-2">
              <label htmlFor="points">Итоговый счёт за 5 раундов · до {max.toLocaleString('ru-RU')}</label>
              <Input
                id="points"
                autoFocus
                inputMode="numeric"
                autoComplete="off"
                className="h-14 text-center md:text-2xl"
                placeholder={`0–${max}`}
                value={t.points ?? ''}
                aria-invalid={invalid}
                onChange={(e) => save(recordPoints(g, e.target.value.replace(/\s/g, '')))}
              />
              {invalid && (
                <p role="alert" className="text-red-300">
                  Введите целое число от 0 до {max.toLocaleString('ru-RU')}.
                </p>
              )}
              {t.score !== undefined && (
                <p aria-live="polite" className="text-amber-300">
                  Баллы за задание: {t.score} из 5
                </p>
              )}
            </div>
          ) : (
            [current, opponent].map(
              (index, row) =>
                index !== undefined && (
                  <div key={index}>
                    <p className="mb-2">
                      {players[index].name} · {topic?.singlePuzzle ? 'баллов за разгадку' : 'верных из пяти'}
                    </p>
                    <div className="grid grid-cols-6 gap-1">
                      {[0, 1, 2, 3, 4, 5].map((n) => (
                        <Button
                          key={n}
                          className="h-11 px-0 text-lg aria-pressed:bg-(--game-selected) aria-pressed:text-white"
                          variant="secondary"
                          aria-pressed={(row ? t.other : t.score) === n}
                          onClick={() => save(update(g, row ? { other: n } : { score: n }))}
                        >
                          {n}
                        </Button>
                      ))}
                    </div>
                    {topic?.singlePuzzle && <p className="mt-3 text-violet-200">{topic.rule}</p>}
                  </div>
                ),
            )
          )}
          {moves.map((m) => (
            <p key={m.index} className="text-violet-200">
              {m.text}
            </p>
          ))}
          {wheel && !!t.score && (
            <Button
              className="h-12 bg-amber-300 text-slate-950 hover:bg-amber-200"
              onClick={() => {
                setAnimateWheel(true)
                save(spinWheel(g))
              }}
            >
              Крутить колесо
            </Button>
          )}
          <Action disabled={!moves.length} onClick={onConfirm}>
            {wheel && !!t.score ? `Забрать без риска (+${t.score})` : 'Подтвердить'}
          </Action>
          <Button variant="ghost" onClick={() => save(update(g, { scoring: false }))}>
            К заданию
          </Button>
        </>
      )}
    </div>
  )
}
