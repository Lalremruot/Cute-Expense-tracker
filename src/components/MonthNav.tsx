import { useExpenseStore } from '../hooks/useExpenseStore'
import { formatMonthLabel } from '../utils/month'

export function MonthNav() {
  const { selectedMonthKey, shiftMonth } = useExpenseStore()

  return (
    <nav className="month-nav" aria-label="Month navigation">
      <button
        type="button"
        className="month-nav__btn"
        onClick={() => shiftMonth(-1)}
        aria-label="Previous month"
      >
        ‹
      </button>
      <span className="month-nav__label">{formatMonthLabel(selectedMonthKey)}</span>
      <button
        type="button"
        className="month-nav__btn"
        onClick={() => shiftMonth(1)}
        aria-label="Next month"
      >
        ›
      </button>
    </nav>
  )
}