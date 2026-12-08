import { BUBU_MASCOT_ALT, BUBU_MASCOT_SRC } from '../constants/brand'

interface BubuMascotProps {
  size?: 'sm' | 'md' | 'lg' | 'hero'
  className?: string
}

const SIZE_CLASS: Record<NonNullable<BubuMascotProps['size']>, string> = {
  sm: 'bubu-mascot--sm',
  md: 'bubu-mascot--md',
  lg: 'bubu-mascot--lg',
  hero: 'bubu-mascot--hero',
}

export function BubuMascot({ size = 'md', className = '' }: BubuMascotProps) {
  return (
    <img
      src={BUBU_MASCOT_SRC}
      alt={BUBU_MASCOT_ALT}
      className={`bubu-mascot ${SIZE_CLASS[size]}${className ? ` ${className}` : ''}`}
      width={size === 'hero' ? 120 : size === 'lg' ? 72 : size === 'sm' ? 28 : 44}
      height={size === 'hero' ? 120 : size === 'lg' ? 72 : size === 'sm' ? 28 : 44}
      decoding="async"
    />
  )
}