import { useState } from 'react'
import { db } from '../../db/database'
import { newId } from '../../lib/id'
import { fromDateKey, formatLongDay } from '../../lib/dates'
import { entryNutrition, sumNutrition } from '../../lib/mealPlan'
import { useI18n } from '../../lib/i18n/context'
import { recipeDisplayName } from '../../lib/i18n/labels'
import { MEAL_SLOTS, type MealEntry, type MealSlot, type NutritionFacts, type Recipe } from '../../types'
import { NumberStepper, Sheet } from '../ui'
import { CloseIcon, PlusIcon } from '../icons'
import { RecipeThumb } from '../RecipeThumb'
import { RecipePickerSheet } from './RecipePickerSheet'

/** Planificador de un día: comidas por franja, raciones y total de kcal y macros. */
export function DayPlannerSheet({
  dateKey,
  entries,
  recipesById,
  perServing,
  goalCalories,
  onClose,
}: {
  dateKey: string | null
  entries: MealEntry[]
  recipesById: Map<string, Recipe>
  perServing: Map<string, NutritionFacts>
  goalCalories: number
  onClose: () => void
}) {
  const { t, language } = useI18n()
  const [pickerSlot, setPickerSlot] = useState<MealSlot | null>(null)

  const dayEntries = entries.filter((entry) => entry.date === dateKey && recipesById.has(entry.recipeId))
  const totals = sumNutrition(dayEntries.map((entry) => entryNutrition(entry, perServing)))

  async function addEntry(recipe: Recipe) {
    if (!dateKey || !pickerSlot) return
    await db.mealEntries.add({
      id: newId(),
      date: dateKey,
      slot: pickerSlot,
      recipeId: recipe.id,
      servings: 1,
      createdAt: Date.now(),
    })
    setPickerSlot(null)
  }

  const title = dateKey ? formatLongDay(fromDateKey(dateKey), language) : ''

  return (
    <>
      <Sheet open={dateKey !== null && pickerSlot === null} onClose={onClose} title={title}>
        <div className="card mb-5 grid grid-cols-4 divide-x divide-black/[0.05] py-3 text-center dark:divide-white/[0.06]">
          <Stat label="kcal" value={Math.round(totals.calories)} sub={`/ ${goalCalories}`} />
          <Stat label={t('nutrition.protein')} value={`${Math.round(totals.protein)} g`} />
          <Stat label={t('nutrition.carbsShort')} value={`${Math.round(totals.carbs)} g`} />
          <Stat label={t('nutrition.fat')} value={`${Math.round(totals.fat)} g`} />
        </div>

        <div className="space-y-4">
          {MEAL_SLOTS.map((slot) => {
            const slotEntries = dayEntries.filter((entry) => entry.slot === slot)
            return (
              <section key={slot}>
                <div className="mb-2 flex items-center justify-between px-1">
                  <h3 className="eyebrow">{t(`slot.${slot}`)}</h3>
                  <button
                    onClick={() => setPickerSlot(slot)}
                    className="tap flex items-center gap-1 text-[13px] font-semibold text-brand-700 dark:text-brand-300"
                  >
                    <PlusIcon className="h-4 w-4" strokeWidth={2.25} />
                    {t('plan.add')}
                  </button>
                </div>
                {slotEntries.length === 0 ? (
                  <button
                    onClick={() => setPickerSlot(slot)}
                    className="tap w-full rounded-[20px] border border-dashed border-zinc-300 py-3.5 text-[13px] font-medium text-zinc-400 dark:border-zinc-700 dark:text-zinc-500"
                  >
                    {t('plan.emptySlot')}
                  </button>
                ) : (
                  <ul className="card divide-y divide-black/[0.05] overflow-hidden dark:divide-white/[0.06]">
                    {slotEntries.map((entry) => {
                      const recipe = recipesById.get(entry.recipeId)!
                      const kcal = Math.round(entryNutrition(entry, perServing).calories)
                      return (
                        <li key={entry.id} className="flex items-center gap-3 px-3.5 py-3">
                          <RecipeThumb recipe={recipe} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14.5px] font-semibold text-zinc-900 dark:text-white">
                              {recipeDisplayName(recipe, language)}
                            </p>
                            <p className="text-[12.5px] tabular-nums text-zinc-500 dark:text-zinc-400">{kcal} kcal</p>
                          </div>
                          <NumberStepper
                            value={entry.servings}
                            min={0.5}
                            step={0.5}
                            onChange={(servings) => db.mealEntries.update(entry.id, { servings })}
                            format={(v) => `${v}×`}
                            ariaLess={t('recipeDetail.lessServingsAria')}
                            ariaMore={t('recipeDetail.moreServingsAria')}
                          />
                          <button
                            onClick={() => db.mealEntries.delete(entry.id)}
                            aria-label={t('common.remove')}
                            className="tap flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:text-red-500"
                          >
                            <CloseIcon className="h-4 w-4" strokeWidth={2} />
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </section>
            )
          })}
        </div>
      </Sheet>

      <RecipePickerSheet
        open={pickerSlot !== null}
        title={pickerSlot ? t('plan.pickFor', { slot: t(`slot.${pickerSlot}`).toLowerCase() }) : ''}
        recipes={Array.from(recipesById.values())}
        perServing={perServing}
        onPick={addEntry}
        onClose={() => setPickerSlot(null)}
      />
    </>
  )
}

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="px-1">
      <p className="text-[16px] font-extrabold tabular-nums text-zinc-900 dark:text-white">{value}</p>
      <p className="truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        {label}
        {sub && <span className="text-zinc-400"> {sub}</span>}
      </p>
    </div>
  )
}
