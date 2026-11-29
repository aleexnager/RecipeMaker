import type { NutritionFacts } from '../types'
import { NUTRITION_FIELDS } from '../lib/i18n/nutritionFields'
import { useI18n } from '../lib/i18n/context'

export function NutritionLabel({ facts, title }: { facts: NutritionFacts; title: string }) {
  const { t } = useI18n()

  return (
    <div className="rounded-[20px] bg-zinc-900/[0.03] p-4 dark:bg-white/[0.04]">
      <h3 className="eyebrow mb-2">{title}</h3>
      <dl className="divide-y divide-black/[0.05] text-sm dark:divide-white/[0.06]">
        {NUTRITION_FIELDS.map(({ key, labelKey, unit, indent }) => (
          <div key={key} className="flex justify-between py-1.5">
            <dt className={indent ? 'pl-3 text-zinc-500 dark:text-zinc-400' : 'text-zinc-700 dark:text-zinc-300'}>{t(labelKey)}</dt>
            <dd className="font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">
              {facts[key]} {unit}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
