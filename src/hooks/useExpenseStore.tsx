import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react'
import { CATEGORY_MAP } from '../constants/categories'
import type {
  AppData,
  CategoryId,
  Expense,
  ExpenseInput,
  MonthKey,
  MonthRecord,
  MonthStats,
} from '../types'
import {
  emptyMonthRecord,
  isDateInMonth,
  monthKeyFromDate,
  monthKeyFromIsoDate,
  shiftMonthKey,
} from '../utils/month'

const STORAGE_KEY = 'expense-tracker-v1'

function createDefaultData(): AppData {
  return {
    version: 1,
    selectedMonthKey: monthKeyFromDate(),
    months: {},
  }
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultData()
    const parsed = JSON.parse(raw) as AppData
    if (parsed.version !== 1) return createDefaultData()
    return parsed
  } catch {
    return createDefaultData()
  }
}

function ensureMonth(months: Record<MonthKey, MonthRecord>, key: MonthKey): MonthRecord {
  return months[key] ?? emptyMonthRecord()
}

function computeStats(record: MonthRecord, monthKey: MonthKey): MonthStats {
  const byCategory = Object.keys(CATEGORY_MAP) as CategoryId[]
  const totals = Object.fromEntries(byCategory.map((id) => [id, 0])) as Record<
    CategoryId,
    number
  >

  let spent = 0
  for (const e of record.expenses) {
    if (!isDateInMonth(e.date, monthKey)) continue
    spent += e.amount
    totals[e.categoryId] = (totals[e.categoryId] ?? 0) + e.amount
  }

  return {
    budget: record.budget,
    spent,
    remaining: record.budget - spent,
    byCategory: totals,
  }
}

type Action =
  | { type: 'HYDRATE'; data: AppData }
  | { type: 'SET_SELECTED_MONTH'; key: MonthKey }
  | { type: 'SET_BUDGET'; key: MonthKey; amount: number }
  | { type: 'ADD_EXPENSE'; expense: Expense }
  | { type: 'UPDATE_EXPENSE'; expense: Expense; previousKey: MonthKey }
  | { type: 'DELETE_EXPENSE'; id: string; monthKey: MonthKey }

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'HYDRATE':
      return action.data
    case 'SET_SELECTED_MONTH':
      return { ...state, selectedMonthKey: action.key }
    case 'SET_BUDGET': {
      const months = { ...state.months }
      const rec = { ...ensureMonth(months, action.key) }
      rec.budget = Math.max(0, action.amount)
      rec.budgetConfigured = true
      months[action.key] = rec
      return { ...state, months }
    }
    case 'ADD_EXPENSE': {
      const key = monthKeyFromIsoDate(action.expense.date)
      const months = { ...state.months }
      const rec = { ...ensureMonth(months, key) }
      rec.expenses = [action.expense, ...rec.expenses]
      months[key] = rec
      return { ...state, months }
    }
    case 'UPDATE_EXPENSE': {
      const newKey = monthKeyFromIsoDate(action.expense.date)
      const months = { ...state.months }

      if (action.previousKey !== newKey) {
        const oldRec = { ...ensureMonth(months, action.previousKey) }
        oldRec.expenses = oldRec.expenses.filter((e) => e.id !== action.expense.id)
        months[action.previousKey] = oldRec
      } else {
        const rec = { ...ensureMonth(months, newKey) }
        rec.expenses = rec.expenses.filter((e) => e.id !== action.expense.id)
        months[newKey] = rec
      }

      const newRec = { ...ensureMonth(months, newKey) }
      newRec.expenses = [
        action.expense,
        ...newRec.expenses.filter((e) => e.id !== action.expense.id),
      ]
      months[newKey] = newRec
      return { ...state, months }
    }
    case 'DELETE_EXPENSE': {
      const months = { ...state.months }
      const rec = { ...ensureMonth(months, action.monthKey) }
      rec.expenses = rec.expenses.filter((e) => e.id !== action.id)
      months[action.monthKey] = rec
      return { ...state, months }
    }
    default:
      return state
  }
}

export interface ExpenseStore {
  data: AppData
  selectedMonthKey: MonthKey
  currentMonthRecord: MonthRecord
  stats: MonthStats
  expensesForMonth: Expense[]
  setSelectedMonth: (key: MonthKey) => void
  shiftMonth: (delta: number) => void
  setBudget: (amount: number) => void
  addExpense: (input: ExpenseInput) => void
  updateExpense: (id: string, input: ExpenseInput) => void
  deleteExpense: (id: string) => void
  findExpense: (id: string) => { expense: Expense; monthKey: MonthKey } | null
}

const ExpenseContext = createContext<ExpenseStore | null>(null)

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, undefined, () => loadData())
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }, 300)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [data])

  const selectedMonthKey = data.selectedMonthKey
  const currentMonthRecord = useMemo(
    () => ensureMonth(data.months, selectedMonthKey),
    [data.months, selectedMonthKey],
  )

  const stats = useMemo(
    () => computeStats(currentMonthRecord, selectedMonthKey),
    [currentMonthRecord, selectedMonthKey],
  )

  const expensesForMonth = useMemo(() => {
    return currentMonthRecord.expenses
      .filter((e) => isDateInMonth(e.date, selectedMonthKey))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
  }, [currentMonthRecord.expenses, selectedMonthKey])

  const setSelectedMonth = useCallback((key: MonthKey) => {
    dispatch({ type: 'SET_SELECTED_MONTH', key })
  }, [])

  const shiftMonth = useCallback(
    (delta: number) => {
      dispatch({
        type: 'SET_SELECTED_MONTH',
        key: shiftMonthKey(selectedMonthKey, delta),
      })
    },
    [selectedMonthKey],
  )

  const setBudget = useCallback(
    (amount: number) => {
      dispatch({ type: 'SET_BUDGET', key: selectedMonthKey, amount })
    },
    [selectedMonthKey],
  )

  const addExpense = useCallback((input: ExpenseInput) => {
    const expense: Expense = {
      id: crypto.randomUUID(),
      ...input,
    }
    dispatch({ type: 'ADD_EXPENSE', expense })
  }, [])

  const findExpense = useCallback(
    (id: string): { expense: Expense; monthKey: MonthKey } | null => {
      for (const [key, record] of Object.entries(data.months)) {
        const expense = record.expenses.find((e) => e.id === id)
        if (expense) return { expense, monthKey: key as MonthKey }
      }
      return null
    },
    [data.months],
  )

  const updateExpense = useCallback(
    (id: string, input: ExpenseInput) => {
      const found = findExpense(id)
      if (!found) return
      const expense: Expense = { id, ...input }
      dispatch({
        type: 'UPDATE_EXPENSE',
        expense,
        previousKey: found.monthKey,
      })
    },
    [findExpense],
  )

  const deleteExpense = useCallback(
    (id: string) => {
      const found = findExpense(id)
      if (!found) return
      dispatch({
        type: 'DELETE_EXPENSE',
        id,
        monthKey: found.monthKey,
      })
    },
    [findExpense],
  )

  const value: ExpenseStore = useMemo(
    () => ({
      data,
      selectedMonthKey,
      currentMonthRecord,
      stats,
      expensesForMonth,
      setSelectedMonth,
      shiftMonth,
      setBudget,
      addExpense,
      updateExpense,
      deleteExpense,
      findExpense,
    }),
    [
      data,
      selectedMonthKey,
      currentMonthRecord,
      stats,
      expensesForMonth,
      setSelectedMonth,
      shiftMonth,
      setBudget,
      addExpense,
      updateExpense,
      deleteExpense,
      findExpense,
    ],
  )

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  )
}

export function useExpenseStore(): ExpenseStore {
  const ctx = useContext(ExpenseContext)
  if (!ctx) throw new Error('useExpenseStore must be used within ExpenseProvider')
  return ctx
}