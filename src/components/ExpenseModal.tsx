import { useEffect, useState } from 'react'
import { DEFAULT_CATEGORY } from '../constants/categories'
import { useExpenseStore } from '../hooks/useExpenseStore'
import type { CategoryId, ExpenseInput } from '../types'
import { defaultDateForMonth } from '../utils/month'
import { CategoryPicker } from './CategoryPicker'
import { ModalPortal } from './ModalPortal'

interface ExpenseModalProps {
  open: boolean
  editId: string | null
  onClose: () => void
}

function validate(input: ExpenseInput): string | null {
  if (!input.title.trim()) return 'Give your expense a cute name.'
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return 'Amount must be greater than zero.'
  }
  if (!input.date) return 'Pick a date.'
  return null
}

export function ExpenseModal({ open, editId, onClose }: ExpenseModalProps) {
  const { selectedMonthKey, findExpense, addExpense, updateExpense } = useExpenseStore()
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState<CategoryId>(DEFAULT_CATEGORY)
  const [date, setDate] = useState(defaultDateForMonth(selectedMonthKey))
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    if (editId) {
      const found = findExpense(editId)
      if (found) {
        setTitle(found.expense.title)
        setAmount(String(found.expense.amount))
        setCategoryId(found.expense.categoryId)
        setDate(found.expense.date)
        setNote(found.expense.note ?? '')
      }
    } else {
      setTitle('')
      setAmount('')
      setCategoryId(DEFAULT_CATEGORY)
      setDate(defaultDateForMonth(selectedMonthKey))
      setNote('')
    }
    setError('')
  }, [open, editId, findExpense, selectedMonthKey])

  if (!open) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const input: ExpenseInput = {
      title: title.trim(),
      amount: Number(amount),
      categoryId,
      date,
      note: note.trim() || undefined,
    }
    const err = validate(input)
    if (err) {
      setError(err)
      return
    }
    if (editId) {
      updateExpense(editId, input)
    } else {
      addExpense(input)
    }
    onClose()
  }

  return (
    <ModalPortal>
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="expense-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="expense-modal-title" className="modal__title">
          {editId ? 'Edit expense' : 'Add expense'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="expense-title">What was it?</label>
            <input
              id="expense-title"
              type="text"
              placeholder="Cute café date"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>
          <div className="form-field">
            <label htmlFor="expense-amount">Amount (₹)</label>
            <input
              id="expense-amount"
              type="number"
              min={0.01}
              step={1}
              inputMode="decimal"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="form-field">
            <span id="category-label">Category</span>
            <CategoryPicker value={categoryId} onChange={setCategoryId} />
          </div>
          <div className="form-field">
            <label htmlFor="expense-date">Date</label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="expense-note">Note (optional)</label>
            <textarea
              id="expense-note"
              rows={2}
              placeholder="Anything extra to remember…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          {error ? <p className="form-error">{error}</p> : null}
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              {editId ? 'Save changes' : 'Add to Bubu bank'}
            </button>
          </div>
        </form>
      </div>
    </div>
    </ModalPortal>
  )
}