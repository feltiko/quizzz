import { create } from 'zustand'
import type { Game } from '@/lib/game'

const key = 'guessrace.save'
const themeKey = 'guessrace.theme'
type Theme = 'winter' | 'pixel'

function loadTheme(): Theme {
  try {
    return localStorage.getItem(themeKey) === 'pixel' ? 'pixel' : 'winter'
  } catch {
    return 'winter'
  }
}
function load() {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return { game: null, warning: false }
    const game: Game = JSON.parse(raw)
    if (!game?.players?.[game.current] || game.cells?.length !== 101) throw Error()
    return { game, warning: false }
  } catch {
    return { game: null, warning: true }
  }
}
interface GameStore {
  theme: Theme
  setTheme: (theme: Theme) => void
  game: Game | null
  warning: boolean
  menu: boolean
  resume: () => void
  save: (game: Game) => void
  reset: () => boolean
}
export const useAppStore = create<GameStore>((set) => ({
  ...load(),
  theme: loadTheme(),
  setTheme(theme) {
    set({ theme })
    try {
      localStorage.setItem(themeKey, theme)
    } catch {
      // The selected theme still works for the current page.
    }
  },
  menu: true,
  resume: () => set({ menu: false }),
  save(game) {
    let warning = false
    try {
      localStorage.setItem(key, JSON.stringify(game))
    } catch {
      warning = true
    }
    set({ game, warning, menu: false })
  },
  reset() {
    try {
      localStorage.removeItem(key)
      if (localStorage.getItem(key) !== null) return false
    } catch {
      return false
    }
    set({ game: null, menu: true, warning: false })
    return true
  },
}))
