import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeftIcon, CloseIcon } from './icons'
import { useI18n } from '../lib/i18n/context'
import { iconBtn } from './uiClasses'

/** Cabecera de pantalla principal: título grande, subtítulo opcional y acción a la derecha. */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3 pt-2 md:mb-7">
      <div className="min-w-0">
        <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-zinc-900 md:text-[34px] dark:text-white">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[14px] text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

/** Cabecera de pantalla secundaria: botón volver, título compacto y acciones. */
export function SubHeader({ title, actions }: { title?: string; actions?: ReactNode }) {
  const navigate = useNavigate()
  const { t } = useI18n()
  return (
    <header className="mb-4 flex items-center gap-3 pt-2">
      <button onClick={() => navigate(-1)} aria-label={t('recipeDetail.backAria')} className={iconBtn}>
        <ChevronLeftIcon className="h-5 w-5" strokeWidth={2} />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">{title}</h1>
      {actions}
    </header>
  )
}

/** Panel inferior modal (bottom sheet): para elecciones rápidas sin abandonar la pantalla. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  footer?: ReactNode
}) {
  const { t } = useI18n()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade-in bg-black/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative flex max-h-[88dvh] w-full max-w-xl animate-sheet-in flex-col rounded-t-[28px] bg-canvas shadow-2xl md:max-h-[82dvh] md:animate-pop-in md:rounded-[28px] dark:bg-canvas-dark">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-zinc-300 md:hidden dark:bg-zinc-700" />
        <div className="flex items-center justify-between px-5 pb-2 pt-3 md:pt-5">
          <h2 className="text-[18px] font-bold tracking-tight text-zinc-900 dark:text-white">{title}</h2>
          <button onClick={onClose} aria-label={t('common.close')} className={iconBtn}>
            <CloseIcon className="h-4.5 w-4.5" strokeWidth={2} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <div className="safe-bottom border-t hairline px-5 pt-3 md:pb-4">{footer}</div>}
      </div>
    </div>
  )
}

/** Control segmentado (2 a 4 opciones excluyentes). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T
  options: Array<{ value: T; label: ReactNode }>
  onChange: (value: T) => void
  ariaLabel?: string
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex rounded-full bg-zinc-900/[0.05] p-1 dark:bg-white/[0.07]">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={`tap flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold ${
              active
                ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-white'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

/** Barra de progreso por pasos, para los flujos guiados. */
export function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex gap-1.5" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
            i <= current ? 'bg-brand-500' : 'bg-zinc-900/[0.08] dark:bg-white/[0.1]'
          }`}
        />
      ))}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon: ReactNode
  title: string
  hint?: string
  action?: ReactNode
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
        {icon}
      </div>
      <p className="font-bold text-zinc-900 dark:text-white">{title}</p>
      {hint && <p className="mt-1 max-w-[30ch] text-sm text-zinc-500 dark:text-zinc-400">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Selector numérico compacto con botones − / +. */
export function NumberStepper({
  value,
  onChange,
  min = 0,
  step = 1,
  format,
  ariaLess,
  ariaMore,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  step?: number
  format?: (value: number) => ReactNode
  ariaLess: string
  ariaMore: string
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-zinc-900/[0.05] p-1 dark:bg-white/[0.07]">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - step))}
        aria-label={ariaLess}
        disabled={value <= min}
        className="tap flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-semibold leading-none text-zinc-700 shadow-sm disabled:opacity-40 dark:bg-zinc-700 dark:text-zinc-100"
      >
        −
      </button>
      <span className="min-w-12 text-center text-[14px] font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">
        {format ? format(value) : value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + step)}
        aria-label={ariaMore}
        className="tap flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg font-semibold leading-none text-zinc-700 shadow-sm dark:bg-zinc-700 dark:text-zinc-100"
      >
        +
      </button>
    </div>
  )
}
