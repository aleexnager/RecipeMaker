import type { NutritionFacts } from '../types'
import { NUTRITION_FIELDS } from '../lib/i18n/nutritionFields'
import { useI18n } from '../lib/i18n/context'

interface NutritionFieldsEditorProps {
  value: NutritionFacts
  onChange: (value: NutritionFacts) => void
}

export function NutritionFieldsEditor({ value, onChange }: NutritionFieldsEditorProps) {
  const { t } = useI18n()

  return (
    <div>
      <p className="eyebrow mb-2.5 px-1">
        {t('nutrition.per100g')}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {NUTRITION_FIELDS.map(({ key, labelKey, unit }) => (
          <label key={key} className="text-sm">
            <span className="mb-1.5 block px-1 text-zinc-600 dark:text-zinc-300">
              {t(labelKey)} <span className="text-zinc-400 dark:text-zinc-500">({unit})</span>
            </span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              step="0.1"
              value={Number.isFinite(value[key]) ? value[key] : 0}
              onChange={(e) => onChange({ ...value, [key]: Number(e.target.value) || 0 })}
              className="field"
            />
          </label>
        ))}
      </div>
    </div>
  )
}
