import { useExpenseStore } from '../hooks/useExpenseStore'
import { formatINR } from '../utils/format'
import { BubuMascot } from './BubuMascot'

interface WalletTabProps {
  onEditBudget: () => void
}

export function WalletTab({ onEditBudget }: WalletTabProps) {
  const { stats, currentMonthRecord } = useExpenseStore()
  const usedPercent =
    stats.budget > 0 ? Math.min(100, Math.round((stats.spent / stats.budget) * 100)) : 0

  return (
    <section className="wallet-tab" aria-labelledby="wallet-title">
      <h2 id="wallet-title" className="visually-hidden">
        Bubu bank
      </h2>
      <div className="wallet-tab__card card">
        <BubuMascot size="lg" className="wallet-tab__mascot" />
        <p className="wallet-tab__hint">Your monthly Bubu bank</p>
        <p className="wallet-tab__budget">{formatINR(stats.budget)}</p>
        {currentMonthRecord.budgetConfigured ? (
          <p className="wallet-tab__configured">Budget saved for this month</p>
        ) : (
          <p className="wallet-tab__configured wallet-tab__configured--warn">
            Tap below to set your budget
          </p>
        )}
        <button type="button" className="btn btn--primary wallet-tab__btn" onClick={onEditBudget}>
          {currentMonthRecord.budgetConfigured ? 'Change budget' : 'Set my Bubu bank'}
        </button>
      </div>

      <div className="wallet-tab__stats">
        <StatTile label="Spent" value={formatINR(stats.spent)} />
        <StatTile label="Left" value={formatINR(stats.remaining)} warn={stats.remaining < 0} />
        <StatTile label="Used" value={`${usedPercent}%`} />
      </div>
    </section>
  )
}

function StatTile({
  label,
  value,
  warn,
}: {
  label: string
  value: string
  warn?: boolean
}) {
  return (
    <div className="stat-tile">
      <span className="stat-tile__label">{label}</span>
      <span className={`stat-tile__value${warn ? ' stat-tile__value--warn' : ''}`}>{value}</span>
    </div>
  )
}