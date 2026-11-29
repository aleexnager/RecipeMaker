import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { BasketIcon, BookIcon, CartIcon, HomeIcon, SettingsIcon, ToolIcon } from './icons'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { useI18n } from '../lib/i18n/context'
import { useTheme } from '../lib/theme'
import { SettingsSheet } from './SettingsSheet'
import { iconBtn } from './uiClasses'

/**
 * Estructura adaptable:
 * - Móvil (< 768 px): cabecera superior y barra de pestañas flotante abajo.
 * - Tablet (768 a 1023 px): barra lateral compacta (iconos con etiqueta debajo).
 * - Escritorio (>= 1024 px): barra lateral completa y contenido centrado con ancho máximo.
 */
export function Layout({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const { theme, setTheme } = useTheme()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { pathname } = useLocation()
  // Los flujos de creación y edición ocupan toda la pantalla en móvil: sin barra de pestañas que distraiga.
  const focused = /\/(new|edit|add)$/.test(pathname)
  const pendingShopping = useLiveQuery(() => db.shoppingItems.filter((item) => !item.checked).count(), []) ?? 0

  const tabs = [
    { to: '/', label: t('nav.dashboard'), icon: HomeIcon, end: true },
    { to: '/recipes', label: t('nav.recipes'), icon: BookIcon, end: false },
    { to: '/pantry', label: t('nav.pantry'), icon: BasketIcon, end: false },
    { to: '/shopping', label: t('nav.shopping'), icon: CartIcon, end: false, badge: pendingShopping },
    { to: '/tools', label: t('nav.tools'), icon: ToolIcon, end: false },
  ]

  const brandMark = (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-brand-600 text-white">
      <BookIcon className="h-4.5 w-4.5" strokeWidth={2} />
    </span>
  )

  return (
    <div className="min-h-screen">
      {/* Barra lateral: tablet y escritorio */}
      <aside className="no-scrollbar fixed inset-y-0 left-0 z-30 hidden w-[92px] flex-col overflow-y-auto border-r hairline bg-canvas/80 px-3 pb-5 pt-6 backdrop-blur-xl md:flex lg:w-[248px] lg:px-4 dark:bg-canvas-dark/80">
        <div className="mb-8 flex shrink-0 items-center justify-center gap-2.5 lg:justify-start lg:px-2">
          {brandMark}
          <span className="hidden text-[16px] font-extrabold tracking-tight text-zinc-900 lg:inline dark:text-white">
            RecipeMaker
          </span>
        </div>
        <nav className="flex flex-col gap-1.5" aria-label={t('nav.main')}>
          {tabs.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `tap flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] font-semibold lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-[14.5px] ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'text-zinc-500 hover:bg-zinc-900/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white'
                }`
              }
            >
              <IconWithBadge badge={badge}>
                <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={1.9} />
              </IconWithBadge>
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => setSettingsOpen(true)}
          className="tap mt-auto flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-[11px] font-semibold text-zinc-500 hover:bg-zinc-900/[0.04] hover:text-zinc-900 lg:flex-row lg:gap-3 lg:px-3 lg:text-[14.5px] dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
        >
          <SettingsIcon className="h-[22px] w-[22px] shrink-0" />
          {t('settings.title')}
        </button>
      </aside>

      <div className="md:pl-[92px] lg:pl-[248px]">
        {/* Cabecera: solo móvil */}
        <header className="safe-top sticky top-0 z-30 flex items-center justify-between bg-canvas/85 px-4 py-2 backdrop-blur-xl md:hidden dark:bg-canvas-dark/85">
          <span className="flex items-center gap-2 text-[15px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {brandMark}
            RecipeMaker
          </span>
          <button onClick={() => setSettingsOpen(true)} aria-label={t('settings.title')} className={iconBtn}>
            <SettingsIcon className="h-5 w-5" />
          </button>
        </header>

        <main className={`page-x mx-auto w-full max-w-6xl md:pb-12 md:pt-6 ${focused ? 'pb-6' : 'pb-28'}`}>{children}</main>
      </div>

      {/* Barra de pestañas flotante: solo móvil */}
      {!focused && (
        <nav className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 md:hidden" aria-label={t('nav.main')}>
          <div className="pointer-events-auto flex w-full max-w-md gap-1 rounded-full bg-white/90 p-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.10),0_0_0_1px_rgb(0_0_0/0.04)] backdrop-blur-xl dark:bg-zinc-900/90 dark:shadow-[0_8px_30px_rgb(0_0_0/0.5),0_0_0_1px_rgb(255_255_255/0.08)]">
            {tabs.map(({ to, label, icon: Icon, end, badge }) => (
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
                <IconWithBadge badge={badge}>
                  <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
                </IconWithBadge>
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

/** Icono de pestaña con un contador opcional (p.ej. elementos pendientes en la lista de la compra). */
function IconWithBadge({ badge, children }: { badge?: number; children: ReactNode }) {
  return (
    <span className="relative inline-flex">
      {children}
      {!!badge && (
        <span className="absolute -right-2 -top-1 min-w-4 rounded-full bg-red-500 px-1 text-center text-[10px] font-bold leading-4 text-white">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </span>
  )
}
