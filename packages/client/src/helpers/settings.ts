export type Difficulty = 'easy' | 'medium' | 'hard'

export interface Settings {
  nickname: string
  suitColor: string
  difficulty: Difficulty
  doubleSpeed: boolean
  music: boolean
  // Move and shoot independently: WASD + arrows, or two joysticks
  twinStick: boolean
}

export const NICKNAME_MAX_LENGTH = 12

// The first color is the original suit color of the player sprite
export const SUIT_COLORS = [
  '#8b8be3',
  '#e35d5d',
  '#f2a444',
  '#5fd38a',
  '#4fd1e0',
  '#ee7fd0',
  '#e8e8f0',
]

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

// Starting lives; medium keeps the original game balance
export const DIFFICULTY_HP: Record<Difficulty, number> = {
  easy: 5,
  medium: 3,
  hard: 2,
}

export const DEFAULT_SETTINGS: Settings = {
  nickname: '',
  suitColor: SUIT_COLORS[0],
  difficulty: 'medium',
  doubleSpeed: false,
  music: false,
  twinStick: false,
}

const STORAGE_KEY = 'astral-defender-settings'

export const loadSettings = (): Settings => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    const settings = { ...DEFAULT_SETTINGS, ...stored }

    return {
      nickname: String(settings.nickname).slice(0, NICKNAME_MAX_LENGTH),
      suitColor: SUIT_COLORS.includes(settings.suitColor)
        ? settings.suitColor
        : DEFAULT_SETTINGS.suitColor,
      difficulty: DIFFICULTIES.includes(settings.difficulty)
        ? settings.difficulty
        : DEFAULT_SETTINGS.difficulty,
      doubleSpeed: Boolean(settings.doubleSpeed),
      music: Boolean(settings.music),
      twinStick: Boolean(settings.twinStick),
    }
  } catch {
    // No storage (SSR, private mode) or corrupted value
    return DEFAULT_SETTINGS
  }
}

export const saveSettings = (settings: Settings) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Settings just stay unsaved when storage is unavailable
  }
}
