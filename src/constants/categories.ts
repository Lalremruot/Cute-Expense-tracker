import type { CategoryId } from '../types'

export interface CategoryDef {
  id: CategoryId
  label: string
  emoji: string
  color: string
}

export const CATEGORIES: CategoryDef[] = [
  { id: 'food', label: 'Food & treats', emoji: '🧁', color: '#FFD1DC' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️', color: '#E8D5FF' },
  { id: 'beauty', label: 'Beauty', emoji: '💅', color: '#FFE0F0' },
  { id: 'fun', label: 'Fun & games', emoji: '🎀', color: '#D4F5E9' },
  { id: 'work', label: 'School / work', emoji: '📚', color: '#D6EBFF' },
  { id: 'gifts', label: 'Gifts', emoji: '🎁', color: '#FFF0B3' },
  { id: 'transport', label: 'Transport', emoji: '🚲', color: '#C9F0FF' },
  { id: 'other', label: 'Other', emoji: '✨', color: '#F5F5F5' },
]

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryDef>

export const DEFAULT_CATEGORY: CategoryId = 'other'