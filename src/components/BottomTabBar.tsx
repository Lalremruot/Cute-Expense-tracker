import { BUBU_MASCOT_ALT, BUBU_MASCOT_SRC } from '../constants/brand'

export type TabId = 'home' | 'expenses' | 'guide' | 'insights' | 'wallet'

interface BottomTabBarProps {
  active: TabId
  onSelect: (tab: TabId) => void
  onAdd: () => void
}

type TabDef = {
  id: TabId
  label: string
  icon?: string
  mascot?: boolean
}

const TABS: TabDef[] = [
  { id: 'home', label: 'Home', mascot: true },
  { id: 'expenses', label: 'Spend', icon: '📒' },
  { id: 'guide', label: 'Guide', icon: '✨' },
  { id: 'insights', label: 'Stats', icon: '💖' },
  { id: 'wallet', label: 'Bubu', mascot: true },
]

function TabIcon({ tab }: { tab: TabDef }) {
  if (tab.mascot) {
    return (
      <img
        src={BUBU_MASCOT_SRC}
        alt=""
        className="bottom-tab-bar__mascot"
        width={32}
        height={32}
        decoding="async"
      />
    )
  }
  return (
    <span className="bottom-tab-bar__icon" aria-hidden>
      {tab.icon}
    </span>
  )
}

export function BottomTabBar({ active, onSelect, onAdd }: BottomTabBarProps) {
  const left = TABS.slice(0, 2)
  const right = TABS.slice(2)

  return (
    <nav className="bottom-tab-bar" aria-label="Main navigation">
      <div className="bottom-tab-bar__inner">
        {left.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`bottom-tab-bar__item${active === tab.id ? ' bottom-tab-bar__item--active' : ''}`}
            onClick={() => onSelect(tab.id)}
            aria-current={active === tab.id ? 'page' : undefined}
          >
            <TabIcon tab={tab} />
            <span className="bottom-tab-bar__label">{tab.label}</span>
          </button>
        ))}

        <button
          type="button"
          className="bottom-tab-bar__add"
          onClick={onAdd}
          aria-label="Add expense"
        >
          <img
            src={BUBU_MASCOT_SRC}
            alt={BUBU_MASCOT_ALT}
            className="bottom-tab-bar__add-mascot"
            width={40}
            height={40}
            decoding="async"
          />
          <span className="bottom-tab-bar__add-plus" aria-hidden>
            ＋
          </span>
        </button>

        {right.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`bottom-tab-bar__item${active === tab.id ? ' bottom-tab-bar__item--active' : ''}`}
            onClick={() => onSelect(tab.id)}
            aria-current={active === tab.id ? 'page' : undefined}
          >
            <TabIcon tab={tab} />
            <span className="bottom-tab-bar__label">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}