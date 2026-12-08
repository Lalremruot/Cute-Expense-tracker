import { useExpenseStore } from '../hooks/useExpenseStore'
import { formatINR } from '../utils/format'

interface BudgetHeroProps {
  onEditBudget: () => void
}

export function BudgetHero({ onEditBudget }: BudgetHeroProps) {
  const { stats } = useExpenseStore()
  const spentPercent =
    stats.budget > 0 ? Math.min(100, (stats.spent / stats.budget) * 100) : 0
  const heartLeft = `${Math.min(98, Math.max(2, spentPercent))}%`
  const isOver = stats.remaining < 0

  return (
    <section className="card budget-hero" aria-labelledby="remaining-label">
      <p id="remaining-label" className="budget-hero__label">
        Money left this month
      </p>
      <p
        className={`budget-hero__remaining${isOver ? ' budget-hero__remaining--warn' : ''}`}
      >
        {formatINR(stats.remaining)}
      </p>
      <div className="budget-hero__row">
        <span>
          Spent: <strong>{formatINR(stats.spent)}</strong>
        </span>
        <span>
          Budget: <strong>{formatINR(stats.budget)}</strong>
        </span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={Math.round(spentPercent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Spending progress"
      >
        <div className="progress__fill" style={{ width: `${spentPercent}%` }} />
        <span className="progress__heart" style={{ left: heartLeft }} aria-hidden>
          ♥
        </span>
      </div>
      <button type="button" className="budget-hero__edit" onClick={onEditBudget}>
        Set or change my Bubu bank
      </button>
    </section>
  )
}