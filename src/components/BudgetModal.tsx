import { useEffect, useState } from 'react'
import { useExpenseStore } from '../hooks/useExpenseStore'
import { ModalPortal } from './ModalPortal'

interface BudgetModalProps {
  open: boolean
  onClose: () => void
  forceFocus?: boolean
}

export function BudgetModal({ open, onClose, forceFocus }: BudgetModalProps) {
  const { currentMonthRecord, setBudget } = useExpenseStore()
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setAmount(
        currentMonthRecord.budgetConfigured
          ? String(currentMonthRecord.budget)
          : '',
      )
      setError('')
    }
  }, [open, currentMonthRecord.budget, currentMonthRecord.budgetConfigured])

  if (!open) return null

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const num = Number(amount)
    if (!amount.trim() || Number.isNaN(num) || num < 0) {
      setError('Please enter a valid amount (0 or more).')
      return
    }
    setBudget(num)
    onClose()
  }

  return (
    <ModalPortal>
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={forceFocus ? undefined : onClose}
    >
      <div
        className="modal"
        role="dialog"
        aria-labelledby="budget-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="budget-modal-title" className="modal__title">
          {forceFocus ? 'Set your monthly Bubu bank' : 'My Bubu bank budget'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="budget-amount">Monthly salary / budget (₹)</label>
            <input
              id="budget-amount"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              placeholder="e.g. 50000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
            />
            {error ? <p className="form-error">{error}</p> : null}
          </div>
          <div className="modal-actions">
            {!forceFocus ? (
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setBudget(0)
                  onClose()
                }}
              >
                Skip for now
              </button>
            )}
            <button type="submit" className="btn btn--primary">
              Save my Bubu bank
            </button>
          </div>
        </form>
      </div>
    </div>
    </ModalPortal>
  )
}