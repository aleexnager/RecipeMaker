import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { BasketIcon, BookIcon, HomeIcon, SettingsIcon, ToolIcon } from './icons'
import { useI18n } from '../lib/i18n/context'
import { useTheme } from '../lib/theme'
import { SettingsSheet } from './SettingsSheet'
import { iconBtn } from './uiClasses'

export function Layout({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const { theme, setTheme } = useTheme()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { pathname } = useLocation()
  // Los flujos de creación y edición ocupan toda la pantalla: sin barra de pestañas que distraiga.
  const focused = /\/(new|edit|add)$/.test(pathname)

  const tabs = [
    { to: '/', label: t('nav.dashboard'), icon: HomeIcon, end: true },
    { to: '/recipes', label: t('nav.recipes'), icon: BookIcon, end: false },
    { to: '/pantry', label: t('nav.pantry'), icon: BasketIcon, end: false },
    { to: '/tools', label: t('nav.tools'), icon: ToolIcon, end: false },
  ]

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col">
      <header className="safe-top sticky top-0 z-30 flex items-center justify-between bg-canvas/85 px-4 py-2 backdrop-blur-xl dark:bg-canvas-dark/85">
        <span className="flex items-center gap-2 text-[15px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-brand-600 text-white">
            <BookIcon className="h-4 w-4" strokeWidth={2} />
          </span>
          RecipeMaker
        </span>
        <button onClick={() => setSettingsOpen(true)} aria-label={t('settings.title')} className={iconBtn}>
          <SettingsIcon className="h-5 w-5" />
        </button>
      </header>

      <main className={`flex-1 ${focused ? 'pb-6' : 'pb-28'}`}>{children}</main>

      {!focused && (
      <nav className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-2xl justify-center px-4">
        <div className="pointer-events-auto flex w-full max-w-md gap-1 rounded-full bg-white/90 p-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.10),0_0_0_1px_rgb(0_0_0/0.04)] backdrop-blur-xl dark:bg-zinc-900/90 dark:shadow-[0_8px_30px_rgb(0_0_0/0.5),0_0_0_1px_rgb(255_255_255/0.08)]">
          {tabs.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `tap flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[10.5px] font-semibold ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`
              }
            >
              <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      )}

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} theme={theme} onThemeChange={setTheme} />
    </div>
  )
}
