import { CATEGORY_MAP, CATEGORIES } from '../constants/categories'
import type { ExpenseStore } from '../hooks/useExpenseStore'
import { formatINR } from './format'
import { formatMonthLabel } from './month'

export function buildExpenseContext(store: ExpenseStore): string {
  const { stats, expensesForMonth, selectedMonthKey, currentMonthRecord } = store
  const monthLabel = formatMonthLabel(selectedMonthKey)

  const categoryLines = CATEGORIES.map((c) => {
    const amt = stats.byCategory[c.id]
    if (amt <= 0) return null
    return `- ${c.emoji} ${c.label}: ${formatINR(amt)}`
  })
    .filter(Boolean)
    .join('\n')

  const recent = expensesForMonth.slice(0, 6).map((e) => {
    const cat = CATEGORY_MAP[e.categoryId]
    return `- ${e.date} | ${e.title} | ${cat.label} | ${formatINR(e.amount)}`
  })

  return [
    `Month: ${monthLabel} (${selectedMonthKey})`,
    `Budget configured: ${currentMonthRecord.budgetConfigured ? 'yes' : 'no'}`,
    `Monthly budget: ${formatINR(stats.budget)}`,
    `Total spent: ${formatINR(stats.spent)}`,
    `Remaining: ${formatINR(stats.remaining)}`,
    categoryLines ? `Spending by category:\n${categoryLines}` : 'Spending by category: (none yet)',
    recent.length
      ? `Recent expenses (newest first):\n${recent.join('\n')}`
      : 'Recent expenses: (none this month)',
  ].join('\n')
}