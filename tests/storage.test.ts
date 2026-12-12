import assert from 'node:assert/strict'
import test from 'node:test'
import { roll, start, update } from '../src/lib/game'

test('Восстановление хода, повтор удаления и новая партия', async () => {
  const entries = new Map([['other', 'keep']])
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
    removeItem: (_key: string) => {},
  }
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
  const players = Array.from({ length: 4 }, (_, id) => ({ id, name: `Игрок ${id + 1}` }))
  const initial = start(players, ['film', 'games'])
  initial.players[0].position = 90
  const game = update(roll(initial, 4), { risk: true, opened: true })
  storage.setItem('guessrace.save', JSON.stringify(game))
  const { useAppStore } = await import('../src/stores/useAppStore')
  const state = useAppStore.getState
  assert.equal(state().menu, true)
  state().resume()
  assert.deepEqual(state().game, game)
  assert.equal(state().reset(), false)
  assert.deepEqual(state().game, game)
  storage.removeItem = (key) => {
    entries.delete(key)
  }
  assert.equal(state().reset(), true)
  assert.equal(state().game, null)
  assert.deepEqual([...entries], [['other', 'keep']])
  state().save(start(players.slice(0, 3), ['film']))
  const saved = JSON.parse(storage.getItem('guessrace.save')!)
  assert.deepEqual(
    saved.players.map((p: { position: number }) => p.position),
    [1, 1, 1],
  )
  assert.equal(saved.undo, undefined)
})
