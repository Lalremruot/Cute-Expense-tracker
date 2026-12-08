import type { ReactNode } from 'react'

interface AppShellProps {
  children: ReactNode
  tabBar: ReactNode
}

export function AppShell({ children, tabBar }: AppShellProps) {
  return (
    <div className="app-frame">
      <main className="app-shell">{children}</main>
      {tabBar}
    </div>
  )
}