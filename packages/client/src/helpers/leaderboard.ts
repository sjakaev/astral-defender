import { Difficulty } from './settings'

export interface ScoreRecord {
  id: number
  nickname: string
  time: number
  diedEnemies: number
  level: number
  difficulty: Difficulty
  doubleSpeed: boolean
}

export const LEADERBOARD_SIZE = 5
export const DEFAULT_NICKNAME = 'Player'

const STORAGE_KEY = 'astral-defender-leaderboard'

// Longest survival first, killed monsters break ties
const byScore = (a: ScoreRecord, b: ScoreRecord) =>
  b.time - a.time || b.diedEnemies - a.diedEnemies

export const loadLeaderboard = (): ScoreRecord[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')

    return Array.isArray(stored) ? stored : []
  } catch {
    // No storage (SSR, private mode) or corrupted value
    return []
  }
}

// Saves the result if it fits the table and returns its id
export const addScoreRecord = (result: Omit<ScoreRecord, 'id'>) => {
  const record = { ...result, id: Date.now() }
  const leaderboard = [...loadLeaderboard(), record]
    .sort(byScore)
    .slice(0, LEADERBOARD_SIZE)

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leaderboard))
  } catch {
    // The result just stays unsaved when storage is unavailable
  }

  return record.id
}
