interface Topic {
  name: string
  count: number
  rule: string
  sites: [string, string][]
  duel?: boolean
  maxPoints?: number
  singlePuzzle?: boolean
}

export const topics: Record<string, Topic> = {
  games: {
    name: 'Видеоигры',
    count: 6,
    rule: 'Назови игру по обложке до следующей подсказки.',
    sites: [['Gamedle Unlimited · Обложки', 'https://www.gamedle.wtf/unlimited']],
  },
  gameClues: {
    name: 'Игра по параметрам',
    count: 3,
    singlePuzzle: true,
    rule: 'Угадай одну игру по году, жанрам, издателю и другим параметрам. За попытки 1–5 получишь 5, 4, 3, 2 или 1 балл. После пяти промахов — 0.',
    sites: [['Gamedle → Guess Unlimited', 'https://www.gamedle.wtf/guessunlimited?lang=en#']],
  },
  music: {
    name: 'Русская музыка',
    count: 7,
    rule: 'Угадай пять треков. Один ответ на трек.',
    sites: [['Songless → Случайный → Русскоязычная подборка', 'https://songless.ru/single']],
  },
  film: {
    name: 'Кино и сериалы',
    count: 7,
    duel: true,
    rule: 'Угадай название по первым пяти кадрам.',
    sites: ['Movies', 'Series'].map((mode) => [
      `UltiQuiz → ${mode} → Popular → Classic → Choice`,
      'https://ultiquiz.com/',
    ]),
  },
  geo: {
    name: 'Страны',
    count: 7,
    duel: true,
    rule: 'Ответь на первые пять вопросов из десяти.',
    sites: [
      ['GeoQuizzes · Флаги', 'https://geoquizzes.app/ru/flag-quiz/'],
      ['GeoQuizzes · Столицы', 'https://geoquizzes.app/ru/capitals-quiz/'],
    ],
  },
  time: {
    name: 'TimeGuessr',
    count: 3,
    maxPoints: 50000,
    rule: 'Угадай год и место съёмки пяти фотографий. За каждое фото — до 5 000 за год и 5 000 за место. Запиши общий счёт за 5 раундов.',
    sites: [
      ['TimeGuessr → Singleplayer → Classic → Play (случайные фото)', 'https://timeguessr.com/single-player'],
    ],
  },
  locations: {
    name: 'GeoChallenges',
    count: 3,
    maxPoints: 25000,
    rule: 'Выбери новый челлендж на карте World. Отметь место на карте в каждом из пяти раундов GeoGuessr. Запиши общий счёт.',
    sites: [['GeoChallenges → World → Play', 'https://geochallenges.me/']],
  },
  word: {
    name: 'Вордли · 5 букв',
    count: 3,
    singlePuzzle: true,
    rule: 'Угадай одно русское слово из пяти букв. За 1–2 попытки получишь 5 баллов, за 3 — 4, за 4 — 3, за 5 — 2, за 6 — 1. Не угадал — 0.',
    sites: [['Вордли → Безлимитный режим → 5 букв', 'https://wordle.belousov.one/ru/unlimited/5-letters/']],
  },
  cars: {
    name: 'Марки машин',
    count: 7,
    duel: true,
    rule: 'Определи марку по эмблеме.',
    sites: [
      ['VehiclesDB · Car Logo Quiz', 'https://vehiclesdb.com/car-logo-quiz'],
      ['LogoGames → Car Brand', 'https://logogames.io/'],
    ],
  },
  anime: {
    name: 'Аниме',
    count: 6,
    rule: 'Назови аниме по кадру или обложке.',
    sites: [
      ['UltiQuiz → Anime → Classic', 'https://ultiquiz.com/'],
      [
        'Just Another Anime Quiz → Endless → Pictures',
        'https://arkantoskira.itch.io/just-another-anime-quiz',
      ],
    ],
  },
  brands: {
    name: 'Бренды',
    count: 6,
    duel: true,
    rule: 'Выбери бренд по логотипу.',
    sites: [['LogoGames · Общий режим', 'https://logogames.io/guess-the-logo']],
  },
  ai: {
    name: 'ИИ или фото',
    count: 5,
    rule: 'Отличи генерацию от фотографии на первых пяти изображениях.',
    sites: [['AI or Real → Practice', 'https://velqube.com/games/ai-or-real']],
  },
  lang: {
    name: 'Языки',
    count: 4,
    rule: 'Определи язык на слух.',
    sites: [['Language Matcher → Play', 'https://languagematcher.com/play/']],
  },
  food: {
    name: 'Еда',
    count: 4,
    rule: 'Назови страну происхождения блюда с первой попытки.',
    sites: [['FoodGuess → Solo → Whole world', 'https://www.foodguess.com/game?mode=food&start=1']],
  },
  price: {
    name: 'Цены',
    count: 5,
    rule: 'Угадай цену пяти товаров с погрешностью до 30%.',
    sites: [['PriceGuessr → Free play → Everything → Start a game', 'https://priceguessr.fr/en/play']],
  },
  adult: {
    name: 'Rule34 · 18+',
    count: 4,
    rule: 'У кого больше публикаций? После ошибки перезапусти серию. Всего пять сравнений, включая ошибки.',
    sites: [['Higher or Lower → Characters', 'https://www.higherorlowergame.com/rule-34/characters/']],
  },
}
export const special: Record<string, string> = {
  start: 'Старт',
  finish: 'Финиш',
  random: 'Рандом',
  duel: 'Дуэль',
  risk: 'Ва-банк',
  trap: 'Подстава',
  joker: 'Джокер',
}
export const jumps: Record<number, number> = {
  4: 15,
  16: 28,
  30: 46,
  45: 58,
  61: 76,
  78: 90,
  26: 13,
  42: 31,
  55: 40,
  72: 56,
  88: 74,
  97: 84,
}
const fixed = {
  start: [1],
  finish: [100],
  random: [6, 24, 43, 66, 89],
  duel: [14, 47, 82],
  risk: [18, 39, 68, 94],
  trap: [11, 52, 86],
  joker: [20, 57, 91],
}
export const canDuel = (key: string) => topics[key].duel
export function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function board(active: string[]) {
  const cells: string[] = Array(101).fill('')
  for (const [kind, positions] of Object.entries(fixed)) {
    for (const n of positions) cells[n] = kind === 'duel' && !active.some(canDuel) ? 'random' : kind
  }
  const pool = active.map((key) => ({
    key,
    left: topics[key].count + (!active.includes('adult') && ['ai', 'brands'].includes(key) ? 2 : 0),
  }))
  const missing = 80 - pool.reduce((sum, t) => sum + t.left, 0)
  for (let i = 0; i < missing; i++) pool[i % pool.length].left++
  const bag = shuffle(pool.flatMap((t) => Array<string>(t.left).fill(t.key)))
  for (let i = 2; i < 100; i++) {
    if (cells[i]) continue
    const index = bag.findIndex((key) => key !== cells[i - 1])
    if (index >= 0) {
      cells[i] = bag.splice(index, 1)[0]
      continue
    }
    // Move a stranded duplicate to an earlier slot with different neighbours.
    const last = bag.pop()!
    const swap = cells.findIndex(
      (key, n) => n < i - 1 && topics[key] && key !== last && cells[n - 1] !== last && cells[n + 1] !== last,
    )
    cells[i] = swap < 0 ? last : cells[swap]
    if (swap >= 0) cells[swap] = last
  }
  return cells
}
export interface Player {
  id: number
  name: string
}
export const wheelSectors = [0, 1, 0, 2, 0, 1] as const

interface Turn {
  sector?: number
  dice: number
  cell: number
  topic?: string
  site?: number
  opponent?: number
  risk?: boolean
  deadline?: number
  scoring?: boolean
  opened?: boolean
  alternate?: boolean
  points?: string
  score?: number
  other?: number
}
interface Round {
  players: (Player & { position: number; turns: number; correct: number })[]
  current: number
  queues: Record<string, number[]>
  turn?: Turn
}
export interface Game extends Round {
  active: string[]
  cells: string[]
  wheelCells?: number[]
  history: (string | { turn: Turn; moves: ReturnType<typeof routes> })[]
  undo?: Round
}
export function start(players: Player[], active: string[]): Game {
  const cells = board(active)
  const eligible = cells.flatMap((kind, n) =>
    n > 1 && n < 50 && !(jumps[n] > n) && (topics[kind] || kind === 'random') ? [n] : [],
  )
  return {
    players: players.map(({ id, name }) => ({ id, name, position: 1, turns: 0, correct: 0 })),
    active,
    cells,
    wheelCells: shuffle(eligible).slice(0, 6),
    history: [],
    current: 0,
    queues: {},
  }
}
export function update(g: Game, changes: Partial<Turn>): Game {
  if (!g.turn || g.turn.sector !== undefined) return g
  return { ...g, turn: { ...g.turn, ...changes } }
}
export function hasWheel(g: Game, cell: number) {
  return !(jumps[cell] > cell) && g.wheelCells?.includes(cell)
}
export function spinWheel(g: Game): Game {
  const t = g.turn
  if (!t?.scoring || !t.score || t.sector !== undefined || !hasWheel(g, t.cell)) return g
  return update(g, { sector: Math.floor(Math.random() * wheelSectors.length) })
}
export function recordPoints(g: Game, points: string): Game {
  const max = g.turn?.topic && topics[g.turn.topic].maxPoints
  if (!max) return g
  const value = Number(points)
  const score = /^\d+$/.test(points) && value <= max ? Math.round((value * 5) / max) : undefined
  return update(g, { points, score })
}
export function assign(g: Game, topic: string, forced?: number): Game {
  const queue = [...(g.queues[topic] ?? shuffle(topics[topic].sites.map((_, i) => i)))]
  const site = forced ?? queue[0]
  let rest = queue.filter((i) => i !== site)
  if (!rest.length) {
    rest = shuffle(topics[topic].sites.map((_, i) => i))
    if (rest[0] === site) rest.reverse()
  }
  return update(
    { ...g, queues: { ...g.queues, [topic]: rest } },
    {
      topic,
      site,
      alternate: false,
      ...(g.turn?.topic &&
        topic !== g.turn.topic && { points: undefined, score: undefined, other: undefined }),
    },
  )
}
export function duel(g: Game, opponent: number) {
  return assign(update(g, { opponent }), shuffle(g.active.filter(canDuel))[0])
}
export function roll(game: Game, dice = 1 + Math.floor(Math.random() * 6)): Game {
  if (game.turn || game.players.some((p) => p.position === 100)) return game
  const cell = Math.min(100, game.players[game.current].position + dice)
  const g = { ...game, turn: { dice, cell } }
  switch (g.cells[cell]) {
    case 'finish':
      return confirmTurn(g)
    case 'trap':
      return update(g, { deadline: Date.now() + 10000 })
    case 'joker':
      return g
    case 'duel':
      return g.players.length === 2 ? duel(g, 1 - g.current) : g
    case 'risk':
    case 'random':
      return assign(g, shuffle(g.active)[0])
    default:
      return assign(g, g.cells[cell])
  }
}
export function routes(g: Game) {
  const t = g.turn
  if (!t) return []
  const finish = t.cell === 100
  if (!finish && (!t.scoring || t.score === undefined || (t.opponent !== undefined && t.other === undefined)))
    return []
  const score = t.score ?? 0
  const other = t.other ?? 0
  function route(index: number, from: number, steps: number, correct: number) {
    const p = g.players[index]
    const active = index === g.current
    const end = Math.min(100, Math.max(1, from + steps))
    const jump = end !== from ? jumps[end] : undefined
    let text = `${p.name}: ${p.position}`
    if (active) text += ` → ${from} по кубику`
    if (!finish) text += end === from ? ' · остаётся на месте' : ` → ${end} ${steps < 0 ? 'штраф' : 'за задание'}`
    if (jump) text += ` → ${jump} по ${jump > end ? 'лестнице' : 'змее'}`
    return { index, position: jump ?? end, correct, text, from, end }
  }
  if (t.opponent !== undefined)
    return [
      route(g.current, t.cell, score === other ? 1 : score > other ? score : 0, score),
      route(
        t.opponent,
        g.players[t.opponent].position,
        score === other ? 1 : other > score ? other : 0,
        other,
      ),
    ]
  const multiplier = t.sector === undefined ? 1 : wheelSectors[t.sector]
  return [route(g.current, t.cell, t.risk ? (score < 3 ? -5 : score * 2) : score * multiplier, score)]
}
export function confirmTurn(g: Game): Game {
  const moves = routes(g)
  const { players, current, turn, queues } = g
  if (!turn || !moves.length) return g
  return {
    ...g,
    undo: { players, current, turn, queues },
    players: players.map((p, i) => {
      const move = moves.find((m) => m.index === i)
      return move
        ? {
            ...p,
            position: move.position,
            correct: p.correct + move.correct,
            turns: p.turns + Number(i === current),
          }
        : p
    }),
    history: [{ turn, moves }, ...g.history],
    turn: undefined,
    current: (current + 1) % players.length,
  }
}
export function undo(g: Game): Game {
  return g.undo && !g.turn && g.undo.turn?.scoring
    ? { ...g, ...g.undo, undo: undefined, history: g.history.slice(1) }
    : g
}
