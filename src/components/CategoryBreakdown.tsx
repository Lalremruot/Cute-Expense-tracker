import { CATEGORIES } from '../constants/categories'
import { useExpenseStore } from '../hooks/useExpenseStore'
import { formatINR } from '../utils/format'

interface CategoryBreakdownProps {
  variant?: 'scroll' | 'grid'
  showAll?: boolean
  hideTitle?: boolean
}

export function CategoryBreakdown({
  variant = 'scroll',
  showAll = false,
  hideTitle = false,
}: CategoryBreakdownProps) {
  const { stats } = useExpenseStore()
  const maxSpent = Math.max(...CATEGORIES.map((c) => stats.byCategory[c.id]), 1)

  const items = showAll
    ? CATEGORIES
    : CATEGORIES.filter((c) => stats.byCategory[c.id] > 0)

  if (items.length === 0) {
    if (showAll) {
      return (
        <div className="empty-state empty-state--compact">
          <div className="empty-state__emoji">💖</div>
          <p>No spending in any category yet!</p>
        </div>
      )
    }
    return null
  }

  const list = items.map((cat) => {
    const amount = stats.byCategory[cat.id]
    const barWidth = `${maxSpent > 0 ? (amount / maxSpent) * 100 : 0}%`
    return (
      <div
        key={cat.id}
        className={`category-pill${variant === 'grid' ? ' category-pill--grid' : ''}`}
        style={{ background: cat.color }}
      >
        <div className="category-pill__emoji">{cat.emoji}</div>
        <div className="category-pill__label">{cat.label}</div>
        <div className="category-pill__amount">{formatINR(amount)}</div>
        <div className="category-pill__bar">
          <div className="category-pill__bar-fill" style={{ width: barWidth }} />
        </div>
      </div>
    )
  })

  return (
    <section aria-labelledby="category-breakdown-title">
      {!hideTitle ? (
        <h2 id="category-breakdown-title" className="section-title">
          {variant === 'grid' ? 'All categories' : 'By category'}
        </h2>
      ) : null}
      <div className={variant === 'grid' ? 'category-grid-stats' : 'category-scroll'}>
        {list}
      </div>
    </section>
  )
}