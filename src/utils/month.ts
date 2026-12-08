import type { MonthKey } from '../types'

export function monthKeyFromDate(date: Date = new Date()): MonthKey {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export function monthKeyFromIsoDate(iso: string): MonthKey {
  return iso.slice(0, 7) as MonthKey
}

export function parseMonthKey(key: MonthKey): { year: number; month: number } {
  const [ys, ms] = key.split('-')
  return { year: Number(ys), month: Number(ms) }
}

export function formatMonthLabel(key: MonthKey): string {
  const { year, month } = parseMonthKey(key)
  const date = new Date(year, month - 1, 1)
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

export function shiftMonthKey(key: MonthKey, delta: number): MonthKey {
  const { year, month } = parseMonthKey(key)
  const date = new Date(year, month - 1 + delta, 1)
  return monthKeyFromDate(date)
}

export function isDateInMonth(isoDate: string, key: MonthKey): boolean {
  return monthKeyFromIsoDate(isoDate) === key
}

export function defaultDateForMonth(key: MonthKey): string {
  const { year, month } = parseMonthKey(key)
  const now = new Date()
  const isCurrent =
    now.getFullYear() === year && now.getMonth() + 1 === month
  const day = isCurrent ? now.getDate() : 1
  const d = String(day).padStart(2, '0')
  const m = String(month).padStart(2, '0')
  return `${year}-${m}-${d}`
}

export function emptyMonthRecord(): {
  budget: number
  budgetConfigured: boolean
  expenses: []
} {
  return { budget: 0, budgetConfigured: false, expenses: [] }
}