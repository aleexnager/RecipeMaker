import { useState } from 'react'
import { db } from '../../db/database'
import { newId } from '../../lib/id'
import { addDays, toDateKey, weekdayShort } from '../../lib/dates'
import { useI18n } from '../../lib/i18n/context'
import { MEAL_SLOTS, type MealSlot, type Recipe } from '../../types'
import { NumberStepper, Sheet } from '../ui'
import { btnPrimary, chipClass } from '../uiClasses'

/** Añadir una receta al calendario desde su ficha: día, franja y raciones en tres toques. */
export function PlanMealSheet({
  open,
  recipe,
  defaultServings,
  onClose,
  onSaved,
}: {
  open: boolean
  recipe: Recipe
  defaultServings: number
  onClose: () => void
  onSaved: (dateKey: string) => void
}) {
  const { t, language } = useI18n()
  const today = new Date()
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i))
  const [dateKey, setDateKey] = useState(toDateKey(today))
  const [slot, setSlot] = useState<MealSlot>(guessSlot(recipe))
  const [servings, setServings] = useState(Math.max(1, Math.min(defaultServings, 2)))

  async function save() {
    await db.mealEntries.add({ id: newId(), date: dateKey, slot, recipeId: recipe.id, servings, createdAt: Date.now() })
    onSaved(dateKey)
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('plan.addToPlan')}
      footer={
        <button onClick={save} className={`${btnPrimary} mb-1 w-full`}>
          {t('plan.saveToPlan')}
        </button>
      }
    >
      <p className="eyebrow mb-2.5 px-1">{t('plan.whichDay')}</p>
      <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1">
        {days.map((day, i) => {
          const key = toDateKey(day)
          const active = key === dateKey
          return (
            <button
              key={key}
              onClick={() => setDateKey(key)}
              className={`tap flex w-[58px] shrink-0 flex-col items-center rounded-[18px] py-2.5 ${
                active
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'bg-white text-zinc-700 shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:bg-surface-dark dark:text-zinc-200 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)]'
              }`}
            >
              <span className={`text-[11px] font-semibold ${active ? 'opacity-70' : 'text-zinc-400'}`}>
                {i === 0 ? t('plan.today') : weekdayShort(day, language)}
              </span>
              <span className="text-[18px] font-extrabold tabular-nums">{day.getDate()}</span>
            </button>
          )
        })}
      </div>

      <p className="eyebrow mb-2.5 px-1">{t('plan.whichMeal')}</p>
      <div className="mb-6 flex flex-wrap gap-2">
        {MEAL_SLOTS.map((value) => (
          <button key={value} onClick={() => setSlot(value)} className={chipClass(slot === value)}>
            {t(`slot.${value}`)}
          </button>
        ))}
      </div>

      <div className="card flex items-center justify-between px-4 py-3">
        <span className="text-[15px] font-semibold text-zinc-800 dark:text-zinc-100">{t('plan.servingsToEat')}</span>
        <NumberStepper
          value={servings}
          min={0.5}
          step={0.5}
          onChange={setServings}
          ariaLess={t('recipeDetail.lessServingsAria')}
          ariaMore={t('recipeDetail.moreServingsAria')}
        />
      </div>
    </Sheet>
  )
}

function guessSlot(recipe: Recipe): MealSlot {
  if (recipe.categories.includes('breakfast')) return 'breakfast'
  if (recipe.categories.includes('snack') || recipe.categories.includes('dessert')) return 'snack'
  if (recipe.categories.includes('dinner') && !recipe.categories.includes('lunch')) return 'dinner'
  const hour = new Date().getHours()
  if (hour < 11) return 'breakfast'
  if (hour < 16) return 'lunch'
  if (hour < 19) return 'snack'
  return 'dinner'
}
