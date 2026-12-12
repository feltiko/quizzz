import assert from 'node:assert/strict'
import test from 'node:test'
import {
  assign,
  confirmTurn,
  recordPoints,
  roll,
  spinWheel,
  start,
  topics,
  undo,
  update,
  wheelSectors,
} from '../src/lib/game'

const players = [
  { id: 0, name: 'Лена' },
  { id: 1, name: 'Макс' },
]
const active = Object.keys(topics).filter((key) => key !== 'adult')
test('Восемь игроков проходят полный круг в выбранном порядке', () => {
  const eight = Array.from({ length: 8 }, (_, id) => ({ id, name: `Игрок ${id + 1}` })).reverse()
  let game = start(eight, active)
  for (const player of eight) {
    assert.equal(game.players[game.current].id, player.id)
    game = confirmTurn(update(roll(game, 1), { scoring: true, score: 1 }))
  }
  assert.equal(game.current, 0)
  assert.equal(game.history.length, 8)
  assert.ok(game.players.every((p) => p.turns === 1 && p.position === 3))
})
function play(from: number, dice: number, score: number, other?: number, opponent = 1) {
  const g = start(players, active)
  g.players[0].position = from
  g.players[1].position = opponent
  return update(roll(g, dice), { scoring: true, score, other, risk: from + dice === 94 })
}
test('Колесо меняет только шаги за задание, результат сохраняется при отмене', () => {
  const game = play(1, 5, 5)
  assert.equal(new Set(game.wheelCells).size, 6)
  assert.ok(
    game.wheelCells?.every((n) => n >= 2 && n < 50 && (topics[game.cells[n]] || game.cells[n] === 'random')),
  )
  game.wheelCells = []
  assert.equal(spinWheel(game), game)
  game.wheelCells = [6]
  assert.equal(confirmTurn(game).players[0].position, 11)
  const spun = spinWheel(game)
  assert.ok(spun.turn?.sector !== undefined)
  const restored = undo(JSON.parse(JSON.stringify(confirmTurn(spun))))
  assert.equal(restored.turn?.sector, spun.turn.sector)
  assert.equal(spinWheel(restored), restored)
  assert.equal(update(restored, { score: 1 }), restored)
  const positions = wheelSectors.map((_, sector) => {
    const player = confirmTurn(update(game, { sector })).players[0]
    assert.equal(player.correct, 5)
    return player.position
  })
  // Удвоенные шаги приводят на 16, затем лестница поднимает на 28.
  assert.deepEqual(
    positions.sort((a, b) => a - b),
    [6, 6, 6, 11, 11, 28],
  )
})
test('Попадание кубиком на лестницу не влияет на шаги за задание', () => {
  for (const score of [0, 1, 2, 3, 4, 5]) {
    const game = play(1, 3, score)
    assert.ok(!game.wheelCells?.includes(4))
    game.wheelCells = [4]
    assert.equal(spinWheel(game), game)
    const done = confirmTurn(game)
    assert.equal(done.players[0].position, 4 + score)
    assert.equal(done.players[0].correct, score)
    assert.equal(undo(done).turn?.cell, 4)
  }
})
test('Лестница срабатывает на последнем заработанном шаге, но не по пути', () => {
  const game = confirmTurn(play(1, 2, 1))
  assert.equal(game.players[0].position, 15)
  const [entry] = game.history
  assert.ok(typeof entry !== 'string')
  assert.match(entry.moves[0].text, /3 по кубику → 4 за задание → 15 по лестнице/)
  assert.equal(confirmTurn(play(1, 2, 2)).players[0].position, 5)
})
test('Стрелки проверяются после ответов, риск отсчитывается от клетки', () => {
  for (const [from, dice, score, end] of [
    [23, 4, 3, 46],
    [91, 6, 0, 97],
    [91, 5, 1, 84],
    [91, 5, 2, 98],
    [91, 6, 2, 99],
    [90, 4, 2, 89],
    [90, 4, 3, 100],
    [98, 5, 0, 100],
  ]) {
    const g = confirmTurn(play(from, dice, score))
    assert.equal(g.players[0].position, end)
    assert.equal(g.turn, undefined)
    assert.equal(g.history.length, 1)
    assert.equal(g.current, 1)
    assert.deepEqual(confirmTurn(g), g)
  }
})
test('Дуэль: очки, переходы, победа вне очереди и отмена', () => {
  for (const [score, other, opponent, end, otherEnd] of [
    [2, 4, 1, 14, 5],
    [3, 3, 3, 15, 15],
    [3, 5, 96, 14, 100],
    [5, 1, 4, 19, 4],
  ]) {
    const turn = play(10, 4, score, other, opponent)
    assert.equal(turn.turn?.opponent, 1)
    assert.deepEqual(roll(turn), turn)
    const done = confirmTurn(turn)
    assert.deepEqual(
      done.players.map((p) => [p.position, p.correct]),
      [
        [end, score],
        [otherEnd, other],
      ],
    )
    const restored = undo(done)
    assert.deepEqual(restored.players, turn.players)
    assert.deepEqual(restored.turn, turn.turn)
    assert.equal(restored.current, 0)
    assert.equal(restored.history.length, 0)
  }
})
test('Квоты, отключение тем и замена дуэлей', () => {
  for (const enabled of [active, Object.keys(topics), ['music'], ['music', 'games']]) {
    const { cells } = start(players, enabled)
    const ordinary = cells.filter((c) => topics[c])
    assert.equal(ordinary.length, 80)
    assert.ok(ordinary.every((c) => enabled.includes(c)))
    if (enabled.length > 2) {
      for (const key of ['gameClues', 'word', 'locations', 'time']) {
        assert.equal(ordinary.filter((c) => c === key).length, 3)
      }
      assert.equal(ordinary.filter((c) => c === 'brands').length, enabled.includes('adult') ? 6 : 8)
      assert.equal(ordinary.filter((c) => c === 'ai').length, enabled.includes('adult') ? 5 : 7)
      assert.equal(cells[14], 'duel')
      assert.ok(cells.every((c, i) => !topics[c] || cells[i - 1] !== c))
    } else assert.equal(cells[14], 'random')
  }
})
test('Итоговые очки карт округляются до баллов, затем применяется ставка', () => {
  const game = update(roll(start(players, ['time']), 1), { scoring: true })
  for (const [points, score] of [
    [0, 0],
    [4999, 0],
    [5000, 1],
    [14999, 1],
    [15000, 2],
    [25000, 3],
    [35000, 4],
    [44999, 4],
    [45000, 5],
    [50000, 5],
  ]) {
    assert.equal(recordPoints(game, String(points)).turn?.score, score)
  }
  const valid = recordPoints(game, '25000')
  for (const points of ['', '-1', '1.5', '50001', 'abc']) {
    const invalid = recordPoints(valid, points)
    assert.equal(confirmTurn(invalid), invalid)
  }
  const geo = assign(valid, 'locations')
  assert.equal(geo.turn?.score, undefined)
  assert.equal(recordPoints(geo, '25000').turn?.score, 5)
  assert.equal(recordPoints(geo, '12500').turn?.score, 3)
  assert.equal(recordPoints(geo, '25001').turn?.score, undefined)
  const risk = start(players, ['time'])
  risk.players[0].position = 90
  const turn = update(roll(risk, 4), { risk: true, scoring: true })
  assert.equal(confirmTurn(recordPoints(turn, '24999')).players[0].position, 89)
  const win = confirmTurn(recordPoints(turn, '25000'))
  assert.equal(win.players[0].position, 100)
  assert.equal(undo(win).turn?.points, '25000')
})
test('История сохраняет оба маршрута дуэли и заменяет отменённый результат', () => {
  const game = play(10, 4, 3, 3, 25)
  game.history = ['Запись из старой партии']
  const saved = JSON.parse(JSON.stringify(confirmTurn(game)))
  const [entry] = saved.history
  assert.equal(entry.turn.dice, 4)
  assert.equal(entry.turn.topic, game.turn?.topic)
  assert.equal(entry.moves[1].position, 13)
  assert.match(entry.moves[1].text, /змее/)
  const corrected = confirmTurn(update(undo(saved), { other: 2 }))
  assert.equal(corrected.history.length, 2)
  assert.equal(corrected.history[1], game.history[0])
  const last = corrected.history[0]
  assert.ok(typeof last !== 'string')
  assert.equal(last.moves[1].correct, 2)
  assert.equal(last.moves[1].position, 25)
})
test('Общая очередь вариантов и ставка переживают сериализацию', () => {
  const initial = start(players, active)
  initial.players[0].position = 90
  let g = update(roll(initial, 4), { risk: true, opened: true })
  for (let i = 0; i < 6; i++) {
    const prev = g.turn
    g = assign(JSON.parse(JSON.stringify(g)), 'geo')
    if (prev?.topic === 'geo') assert.notEqual(g.turn?.site, prev.site)
    assert.equal(g.turn?.risk, true)
    assert.equal(g.turn?.cell, 94)
  }
})
