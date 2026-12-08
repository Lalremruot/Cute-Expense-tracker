import { BubuMascot } from './BubuMascot'

interface ScreenHeaderProps {
  title: string
  subtitle?: string
  showMascot?: boolean
}

export function ScreenHeader({ title, subtitle, showMascot }: ScreenHeaderProps) {
  return (
    <header className={`screen-header${showMascot ? ' screen-header--home' : ''}`}>
      {showMascot ? (
        <div className="screen-header__mascot-wrap">
          <BubuMascot size="hero" className="screen-header__mascot" />
        </div>
      ) : null}
      <h1 className="screen-header__title">{title}</h1>
      {subtitle ? <p className="screen-header__subtitle">{subtitle}</p> : null}
    </header>
  )
}