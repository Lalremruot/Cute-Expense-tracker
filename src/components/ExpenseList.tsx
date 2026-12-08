import { useState } from 'react'
import { useExpenseStore } from '../hooks/useExpenseStore'
import { BubuMascot } from './BubuMascot'
import { ConfirmDialog } from './ConfirmDialog'
import { ExpenseRow } from './ExpenseRow'

interface ExpenseListProps {
  onEdit: (id: string) => void
}

export function ExpenseList({ onEdit }: ExpenseListProps) {
  const { expensesForMonth, deleteExpense } = useExpenseStore()
  const [deleteId, setDeleteId] = useState<string | null>(null)

  if (expensesForMonth.length === 0) {
    return (
      <div className="empty-state">
        <BubuMascot size="lg" className="empty-state__mascot" />
        <p>No expenses yet — treat yourself responsibly!</p>
      </div>
    )
  }

  return (
    <>
      <h2 className="section-title">Recent expenses</h2>
      <div className="expense-list">
        {expensesForMonth.map((expense) => (
          <ExpenseRow
            key={expense.id}
            expense={expense}
            onEdit={() => onEdit(expense.id)}
            onDelete={() => setDeleteId(expense.id)}
          />
        ))}
      </div>
      {deleteId ? (
        <ConfirmDialog
          title="Delete this expense?"
          message="This little entry will hop out of your Bubu bank forever."
          onCancel={() => setDeleteId(null)}
          onConfirm={() => {
            deleteExpense(deleteId)
            setDeleteId(null)
          }}
        />
      ) : null}
    </>
  )
}