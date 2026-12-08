export type CategoryId =
  | 'food'
  | 'shopping'
  | 'beauty'
  | 'fun'
  | 'work'
  | 'gifts'
  | 'transport'
  | 'other'

export type MonthKey = string

export interface Expense {
  id: string
  title: string
  amount: number
  categoryId: CategoryId
  date: string
  note?: string
}

export interface MonthRecord {
  budget: number
  budgetConfigured: boolean
  expenses: Expense[]
}

export interface AppData {
  version: 1
  selectedMonthKey: MonthKey
  months: Record<MonthKey, MonthRecord>
}

export interface MonthStats {
  budget: number
  spent: number
  remaining: number
  byCategory: Record<CategoryId, number>
}

export interface ExpenseInput {
  title: string
  amount: number
  categoryId: CategoryId
  date: string
  note?: string
}