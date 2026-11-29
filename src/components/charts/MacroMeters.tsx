import { useI18n } from '../../lib/i18n/context'

const MACROS = [
  { key: 'protein', labelKey: 'nutrition.protein', color: 'var(--macro-protein)' },
  { key: 'carbs', labelKey: 'nutrition.carbs', color: 'var(--macro-carbs)' },
  { key: 'fat', labelKey: 'nutrition.fat', color: 'var(--macro-fat)' },
] as const

type MacroKey = (typeof MACROS)[number]['key']

/** Barras de progreso por macronutriente frente al objetivo diario. */
export function MacroMeters({ values, goals }: { values: Record<MacroKey, number>; goals: Record<MacroKey, number> }) {
  const { t } = useI18n()
  return (
    <div className="space-y-3.5">
      {MACROS.map(({ key, labelKey, color }) => {
        const value = values[key]
        const goal = goals[key]
        const ratio = goal > 0 ? Math.min(1, value / goal) : 0
        return (
          <div key={key}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
                {t(labelKey)}
              </span>
              <span className="text-[12px] font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
                {Math.round(value)} / {goal} g
              </span>
            </div>
            <div
              className="relative h-2 overflow-hidden rounded-full"
              role="meter"
              aria-label={t(labelKey)}
              aria-valuenow={Math.round(value)}
              aria-valuemin={0}
              aria-valuemax={goal}
            >
              <div className="absolute inset-0 opacity-20" style={{ background: color }} />
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out"
                style={{ width: `${ratio * 100}%`, background: color }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** Barra segmentada: reparto energético entre macros (proporción de kcal). */
export function MacroSplitBar({ split }: { split: Record<MacroKey, number> }) {
  const { t } = useI18n()
  const total = split.protein + split.carbs + split.fat
  if (total <= 0) return null
  const parts = MACROS.map((macro) => ({ ...macro, share: split[macro.key] / total })).filter((p) => p.share > 0)

  return (
    <div>
      <div
        className="flex h-7 gap-[2px] overflow-hidden"
        role="img"
        aria-label={parts.map((p) => `${t(p.labelKey)} ${Math.round(p.share * 100)}%`).join(', ')}
      >
        {parts.map((part) => (
          <div
            key={part.key}
            className="flex items-center rounded-[4px] px-2 text-[12px] font-bold text-white"
            style={{ width: `${part.share * 100}%`, background: part.color }}
            title={`${t(part.labelKey)}: ${Math.round(part.share * 100)}%`}
          >
            {part.share >= 0.14 ? `${Math.round(part.share * 100)}%` : ''}
          </div>
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {parts.map((part) => (
          <li key={part.key} className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-600 dark:text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: part.color }} aria-hidden="true" />
            {t(part.labelKey)}
            {part.share < 0.14 && <span className="tabular-nums text-zinc-400">{Math.round(part.share * 100)}%</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
