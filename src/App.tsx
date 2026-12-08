import { useState } from 'react'
import { AppShell } from './components/AppShell'
import { BottomTabBar, type TabId } from './components/BottomTabBar'
import { BudgetHero } from './components/BudgetHero'
import { BudgetModal } from './components/BudgetModal'
import { CategoryBreakdown } from './components/CategoryBreakdown'
import { ExpenseList } from './components/ExpenseList'
import { ExpenseModal } from './components/ExpenseModal'
import { MonthNav } from './components/MonthNav'
import { ScreenHeader } from './components/ScreenHeader'
import { AiGuideTab } from './components/AiGuideTab'
import { WalletTab } from './components/WalletTab'
import { ExpenseProvider, useExpenseStore } from './hooks/useExpenseStore'
import './styles/components.css'
import './styles/globals.css'

const TAB_HEADERS: Record<TabId, { title: string; subtitle: string }> = {
  home: { title: 'Bubu Bank', subtitle: 'Your sparkly expense buddy' },
  expenses: { title: 'Spending', subtitle: 'Everything you tracked' },
  guide: { title: 'Bubu Guide', subtitle: 'AI tips from your real spending' },
  insights: { title: 'Cute stats', subtitle: 'Where your money went' },
  wallet: { title: 'My Bubu', subtitle: 'Budget & balance' },
}

function AppContent() {
  const { currentMonthRecord } = useExpenseStore()
  const [tab, setTab] = useState<TabId>('home')
  const [budgetOpen, setBudgetOpen] = useState(false)
  const [expenseOpen, setExpenseOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)

  const needsBudgetSetup = !currentMonthRecord.budgetConfigured
  const header = TAB_HEADERS[tab]

  function openAddExpense() {
    setEditId(null)
    setExpenseOpen(true)
  }

  return (
    <AppShell
      tabBar={<BottomTabBar active={tab} onSelect={setTab} onAdd={openAddExpense} />}
    >
      <ScreenHeader
        title={header.title}
        subtitle={header.subtitle}
        showMascot={tab === 'home'}
      />
      {tab !== 'guide' ? <MonthNav /> : null}

      <div className="tab-panel" role="tabpanel" aria-label={header.title}>
        {tab === 'home' && (
          <>
            <BudgetHero onEditBudget={() => setBudgetOpen(true)} />
            <CategoryBreakdown variant="scroll" />
          </>
        )}
        {tab === 'expenses' && (
          <ExpenseList
            onEdit={(id) => {
              setEditId(id)
              setExpenseOpen(true)
            }}
          />
        )}
        {tab === 'guide' && <AiGuideTab />}
        {tab === 'insights' && <CategoryBreakdown variant="grid" showAll />}
        {tab === 'wallet' && <WalletTab onEditBudget={() => setBudgetOpen(true)} />}
      </div>

      <BudgetModal
        open={budgetOpen || needsBudgetSetup}
        forceFocus={needsBudgetSetup && !budgetOpen}
        onClose={() => setBudgetOpen(false)}
      />
      <ExpenseModal
        open={expenseOpen}
        editId={editId}
        onClose={() => {
          setExpenseOpen(false)
          setEditId(null)
        }}
      />
    </AppShell>
  )
}

export default function App() {
  return (
    <ExpenseProvider>
      <AppContent />
    </ExpenseProvider>
  )
}