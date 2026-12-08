import type { CSSProperties } from 'react'
import { CATEGORIES } from '../constants/categories'
import type { CategoryId } from '../types'

interface CategoryPickerProps {
  value: CategoryId
  onChange: (id: CategoryId) => void
}

export function CategoryPicker({ value, onChange }: CategoryPickerProps) {
  return (
    <div className="category-grid" role="radiogroup" aria-label="Category">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="radio"
          aria-checked={value === cat.id}
          className={`category-chip${value === cat.id ? ' category-chip--selected' : ''}`}
          style={{ '--chip-bg': cat.color } as CSSProperties}
          onClick={() => onChange(cat.id)}
        >
          <span>{cat.emoji}</span>
          <span>{cat.label}</span>
        </button>
      ))}
    </div>
  )
}