import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { ChevronLeftIcon } from '../../components/icons'
import { fieldBase, fieldClass, labelClass, primaryButtonClass } from '../../components/formClasses'
import { useI18n } from '../../lib/i18n/context'
import { ingredientDisplayName, ingredientSearchText, recipeDisplayName, unitLabel } from '../../lib/i18n/labels'
import { usePersonId } from '../../lib/currentUser'
import { toDayKey } from '../../lib/dates'
import { logIngredient, logQuick, logRecipe } from '../../lib/health'
import { calculateRecipeNutrition, ingredientNutrition, roundNutrition, scaleNutrition } from '../../lib/nutrition'
import { isGenericIngredient } from '../../lib/ingredientLinks'
import { EMPTY_NUTRITION, type NutritionFacts, type Unit } from '../../types'
import { MEAL_SLOTS, type MealSlot } from '../../types/health'

type Tab = 'recipes' | 'foods' | 'quick'

export function DiaryAddPage() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const person = usePersonId()
  const meal = (MEAL_SLOTS as readonly string[]).includes(params.get('meal') ?? '') ? (params.get('meal') as MealSlot) : 'lunch'
  const date = params.get('date') ?? toDayKey()

  const recipes = useLiveQuery(() => db.recipes.toArray(), [])
  const ingredients = useLiveQuery(() => db.ingredients.toArray(), [])
  const ingredientsById = useMemo(() => new Map(ingredients?.map((i) => [i.id, i]) ?? []), [ingredients])

  const [tab, setTab] = useState<Tab>('recipes')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [servings, setServings] = useState('1')
  const [quantity, setQuantity] = useState('100')
  const [unit, setUnit] = useState<Unit>('g')
  const [quickName, setQuickName] = useState('')
  const [quick, setQuick] = useState({ calories: '', protein: '', carbs: '', fat: '' })

  const needle = search.trim().toLowerCase()
  const recipeList = useMemo(
    () =>
      (recipes ?? [])
        .filter((r) => !needle || `${r.name} ${recipeDisplayName(r, language)}`.toLowerCase().includes(needle))
        .sort((a, b) => recipeDisplayName(a, language).localeCompare(recipeDisplayName(b, language))),
    [recipes, needle, language],
  )
  const foodList = useMemo(
    () =>
      (ingredients ?? [])
        .filter((i) => !needle || ingredientSearchText(i, language).includes(needle))
        // Genéricos primero; los productos de marca después.
        .sort((a, b) => Number(isGenericIngredient(b)) - Number(isGenericIngredient(a)) || ingredientDisplayName(a, language).localeCompare(ingredientDisplayName(b, language))),
    [ingredients, needle, language],
  )

  const selectedRecipe = tab === 'recipes' ? recipes?.find((r) => r.id === selectedId) : undefined
  const selectedFood = tab === 'foods' ? ingredientsById.get(selectedId ?? '') : undefined

  const preview: NutritionFacts | undefined = useMemo(() => {
    if (selectedRecipe) {
      const { perServing } = calculateRecipeNutrition(selectedRecipe, ingredientsById)
      return roundNutrition(scaleNutrition(perServing, Number(servings) || 0))
    }
    if (selectedFood) {
      const facts = ingredientNutrition(selectedFood.id, Number(quantity) || 0, unit, ingredientsById)
      return facts ? roundNutrition(facts) : undefined
    }
    if (tab === 'quick') {
      return { ...EMPTY_NUTRITION, calories: Number(quick.calories) || 0, protein: Number(quick.protein) || 0, carbs: Number(quick.carbs) || 0, fat: Number(quick.fat) || 0 }
    }
    return undefined
  }, [selectedRecipe, selectedFood, servings, quantity, unit, ingredientsById, tab, quick])

  const canAdd =
    (selectedRecipe && Number(servings) > 0) || (selectedFood && Number(quantity) > 0) || (tab === 'quick' && quickName.trim() && Number(quick.calories) > 0)

  async function handleAdd() {
    const base = { person, date, meal }
    if (selectedRecipe) await logRecipe(base, selectedRecipe, Number(servings))
    else if (selectedFood) await logIngredient(base, selectedFood, Number(quantity), unit, ingredientsById)
    else if (tab === 'quick' && preview) await logQuick(base, quickName.trim(), preview)
    navigate('/today')
  }

  function switchTab(next: Tab) {
    setTab(next)
    setSelectedId(null)
  }

  const tabs: Array<[Tab, string]> = [
    ['recipes', t('diaryAdd.tabRecipes')],
    ['foods', t('diaryAdd.tabFoods')],
    ['quick', t('diaryAdd.tabQuick')],
  ]

  return (
    <div className="mx-auto max-w-3xl pt-2 pb-6">
      <header className="mb-4 flex items-center gap-1">
        <button
          onClick={() => navigate(-1)}
          aria-label={t('recipeDetail.backAria')}
          className="tap -ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-brand-600 dark:text-brand-400"
        >
          <ChevronLeftIcon className="h-5 w-5" strokeWidth={2.25} />
        </button>
        <h1 className="text-[19px] font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          {t('diaryAdd.title', { meal: t(`slot.${meal}`).toLowerCase() })}
        </h1>
      </header>

      <div className="mb-4 flex rounded-xl bg-zinc-200/60 p-1 text-sm font-medium dark:bg-zinc-800/70">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => switchTab(key)}
            className={`tap flex-1 rounded-lg py-2 ${tab === key ? 'bg-white shadow-sm dark:bg-zinc-700 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab !== 'quick' ? (
        <>
          <input
            type="text"
            placeholder={t('diaryAdd.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${fieldClass} mb-3`}
          />
          <div className="mb-4 max-h-72 overflow-y-auto rounded-2xl bg-white shadow-sm shadow-black/[0.03] dark:bg-zinc-900">
            {(tab === 'recipes' ? recipeList : foodList).map((item, index) => {
              const isRecipe = tab === 'recipes'
              const label = isRecipe
                ? recipeDisplayName(item as (typeof recipeList)[number], language)
                : ingredientDisplayName(item as (typeof foodList)[number], language)
              const brand = !isRecipe ? (item as (typeof foodList)[number]).brand : undefined
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedId(item.id)
                    if (!isRecipe) {
                      const food = item as (typeof foodList)[number]
                      setUnit(food.defaultUnit)
                      setQuantity(food.defaultUnit === 'unit' ? '1' : '100')
                    }
                  }}
                  className={`block w-full px-3.5 py-2.5 text-left ${index > 0 ? 'border-t border-black/[0.06] dark:border-white/[0.06]' : ''} ${
                    selectedId === item.id ? 'bg-brand-50 dark:bg-brand-900/30' : ''
                  }`}
                >
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">{label}</span>
                  {brand && <span className="ml-1 text-zinc-400 dark:text-zinc-500">· {brand}</span>}
                </button>
              )
            })}
          </div>

          {selectedRecipe && (
            <label className="mb-4 block">
              <span className={labelClass}>{t('diaryAdd.servings')}</span>
              <input type="number" inputMode="decimal" min={0.25} step={0.25} value={servings} onChange={(e) => setServings(e.target.value)} className={fieldClass} />
            </label>
          )}
          {selectedFood && (
            <div className="mb-4 flex items-end gap-2">
              <label className="flex-1">
                <span className={labelClass}>{t('diaryAdd.amount')}</span>
                <input type="number" inputMode="decimal" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} className={fieldClass} />
              </label>
              <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)} className={`${fieldBase} w-24 px-3 py-2.5`} aria-label={t('field.unit')}>
                {(['g', 'ml', 'unit'] as Unit[]).map((u) => (
                  <option key={u} value={u}>
                    {unitLabel(u, t)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </>
      ) : (
        <div className="mb-4 space-y-3">
          <input type="text" value={quickName} onChange={(e) => setQuickName(e.target.value)} placeholder={t('diaryAdd.quickName')} className={fieldClass} />
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                ['calories', 'kcal'],
                ['protein', 'P (g)'],
                ['carbs', 'H (g)'],
                ['fat', 'G (g)'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block px-1 text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  value={quick[key]}
                  onChange={(e) => setQuick((prev) => ({ ...prev, [key]: e.target.value }))}
                  className={`${fieldClass} px-2.5`}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {preview && canAdd && (
        <p className="mb-3 text-center text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
          {t('diaryAdd.preview', { kcal: Math.round(preview.calories), protein: preview.protein, carbs: preview.carbs, fat: preview.fat })}
        </p>
      )}
      <button type="button" disabled={!canAdd} onClick={handleAdd} className={primaryButtonClass}>
        {t('diaryAdd.add')}
      </button>
    </div>
  )
}
