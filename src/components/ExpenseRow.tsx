import { CATEGORY_MAP } from '../constants/categories'
import type { Expense } from '../types'
import { formatDisplayDate, formatINR } from '../utils/format'

interface ExpenseRowProps {
  expense: Expense
  onEdit: () => void
  onDelete: () => void
}

export function ExpenseRow({ expense, onEdit, onDelete }: ExpenseRowProps) {
  const cat = CATEGORY_MAP[expense.categoryId]

  return (
    <article className="expense-row">
      <span className="expense-row__emoji" aria-hidden>
        {cat.emoji}
      </span>
      <div className="expense-row__body">
        <div className="expense-row__title">{expense.title}</div>
        <div className="expense-row__meta">
          {cat.label} · {formatDisplayDate(expense.date)}
        </div>
      </div>
      <span className="expense-row__amount">{formatINR(expense.amount)}</span>
      <div className="expense-row__actions">
        <button type="button" className="icon-btn" onClick={onEdit} aria-label="Edit expense">
          ✏️
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          onClick={onDelete}
          aria-label="Delete expense"
        >
          🗑️
        </button>
      </div>
    </article>
  )
}