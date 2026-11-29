import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { Meter } from '../../components/Meter'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DropIcon,
  FlameIcon,
  MinusIcon,
  PlusIcon,
  UserIcon,
} from '../../components/icons'
import { cardClass, fieldBase } from '../../components/formClasses'
import { useI18n } from '../../lib/i18n/context'
import { ingredientDisplayName, recipeDisplayName } from '../../lib/i18n/labels'
import { usePersonId } from '../../lib/currentUser'
import { addDaysToKey as addDays, fromDateKey as fromDayKey, toDayKey } from '../../lib/dates'
import { calculateTargets, goalProgress } from '../../lib/goals'
import { logExercise, logWeight, loggingStreak, setWater, sumNutrition, useCurrentWeight, useProfile } from '../../lib/health'
import { EXERCISE_ACTIVITIES } from '../../lib/exercises'
import { buildPantryTotals, matchRecipe } from '../../lib/matching'
import { calculateRecipeNutrition } from '../../lib/nutrition'
import { currentMealSlot, suggestRecipes } from '../../lib/recipeFit'
import { formatQuantity } from '../../lib/units'
import { MEAL_SLOTS, type MealSlot } from '../../types/health'
import { roundNutrition, scaleNutrition } from '../../lib/nutrition'
import type { NutritionFacts } from '../../types'

interface DayRow {
  id: string
  meal: MealSlot
  name: string
  detail?: string
  nutrition: NutritionFacts
  remove: () => unknown
}

const GLASS_ML = 250

export function TodayPage() {
  const { t, language } = useI18n()
  const person = usePersonId()
  const today = toDayKey()
  const [date, setDate] = useState(today)
  const profile = useProfile(person)
  const currentWeight = useCurrentWeight(person, profile)

  const entries = useLiveQuery(() => db.diaryEntries.where('[person+date]').equals([person, date]).sortBy('createdAt'), [person, date])
  const recipeEntries = useLiveQuery(() => db.mealEntries.where('date').equals(date).sortBy('createdAt'), [date])
  const exercises = useLiveQuery(() => db.exerciseEntries.where('[person+date]').equals([person, date]).toArray(), [person, date])
  const weekExercises = useLiveQuery(
    () => db.exerciseEntries.where('[person+date]').between([person, addDays(date, -6)], [person, date], true, true).toArray(),
    [person, date],
  )
  const water = useLiveQuery(() => db.waterLogs.get(`${person}|${date}`), [person, date])
  const loggedDays = useLiveQuery(async () => {
    const [foods, meals] = await Promise.all([db.diaryEntries.where('person').equals(person).toArray(), db.mealEntries.toArray()])
    return new Set([...foods.map((e) => e.date), ...meals.map((e) => e.date)])
  }, [person])
  const recipes = useLiveQuery(() => db.recipes.toArray(), [])
  const ingredients = useLiveQuery(() => db.ingredients.toArray(), [])
  const pantryItems = useLiveQuery(() => db.pantryItems.toArray(), [])
  const tools = useLiveQuery(() => db.tools.toArray(), [])

  const ingredientsById = useMemo(() => new Map(ingredients?.map((i) => [i.id, i]) ?? []), [ingredients])
  const recipesById = useMemo(() => new Map(recipes?.map((r) => [r.id, r]) ?? []), [recipes])

  const targets = profile && currentWeight ? calculateTargets(profile, currentWeight) : null
  const progress = profile && currentWeight ? goalProgress(profile, currentWeight) : null
  // Una fila por cosa comida: recetas (del calendario compartido con el panel) y alimentos sueltos.
  const rows: DayRow[] = useMemo(() => {
    const fromRecipes = (recipeEntries ?? []).flatMap((entry) => {
      const recipe = recipesById.get(entry.recipeId)
      if (!recipe) return []
      const perServing = calculateRecipeNutrition(recipe, ingredientsById).perServing
      return [{
        id: entry.id,
        meal: entry.slot,
        name: recipeDisplayName(recipe, language),
        detail: `${entry.servings} × ${t('diaryAdd.servings').toLowerCase()}`,
        nutrition: roundNutrition(scaleNutrition(perServing, entry.servings)),
        remove: () => db.mealEntries.delete(entry.id),
      }]
    })
    const fromFoods = (entries ?? []).map((entry) => {
      const ingredient = entry.ingredientId ? ingredientsById.get(entry.ingredientId) : undefined
      return {
        id: entry.id,
        meal: entry.meal,
        name: ingredient ? ingredientDisplayName(ingredient, language) : entry.name,
        detail: entry.kind === 'ingredient' && entry.quantity && entry.unit ? formatQuantity(entry.quantity, entry.unit, t) : undefined,
        nutrition: entry.nutrition,
        remove: () => db.diaryEntries.delete(entry.id),
      }
    })
    return [...fromRecipes, ...fromFoods]
  }, [recipeEntries, entries, recipesById, ingredientsById, language, t])
  const totals = sumNutrition(rows)
  const burned = (exercises ?? []).reduce((sum, e) => sum + e.calories, 0)
  const remaining = targets ? targets.calories - totals.calories : 0
  const streak = loggedDays ? loggingStreak(loggedDays, today) : 0

  const ideas = useMemo(() => {
    if (!targets || !profile || !recipes || !pantryItems || !tools || date !== today) return []
    const pantryTotals = buildPantryTotals(pantryItems, ingredientsById)
    const ownedToolIds = new Set(tools.filter((tool) => tool.owned).map((tool) => tool.id))
    const candidates = recipes.map((recipe) => ({
      match: matchRecipe(recipe, pantryTotals, ownedToolIds, ingredientsById),
      perServing: calculateRecipeNutrition(recipe, ingredientsById).perServing,
    }))
    return suggestRecipes(candidates, {
      remainingCalories: remaining,
      remainingProtein: targets.protein - totals.protein,
      goal: profile.goal,
      diet: profile.dietPreference,
      meal: currentMealSlot(),
      ingredientsById,
    })
  }, [targets, profile, recipes, pantryItems, tools, ingredientsById, remaining, totals.protein, date, today])

  const dateLabel =
    date === today
      ? t('today.title')
      : date === addDays(today, -1)
        ? t('today.yesterday')
        : fromDayKey(date).toLocaleDateString(language, { weekday: 'long', day: 'numeric', month: 'short' })

  return (
    <div className="mx-auto max-w-3xl pt-2 pb-4">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setDate(addDays(date, -1))}
            aria-label="−1"
            className="tap -ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-brand-600 dark:text-brand-400"
          >
            <ChevronLeftIcon className="h-5 w-5" strokeWidth={2.25} />
          </button>
          <h1 className="text-[28px] font-bold capitalize tracking-tight text-zinc-900 dark:text-zinc-100">{dateLabel}</h1>
          {date !== today && (
            <button
              onClick={() => setDate(addDays(date, 1))}
              aria-label="+1"
              className="tap flex h-8 w-8 items-center justify-center rounded-full text-brand-600 dark:text-brand-400"
            >
              <ChevronRightIcon className="h-5 w-5" strokeWidth={2.25} />
            </button>
          )}
        </div>
        <Link
          to="/profile"
          aria-label={t('profile.title')}
          className="tap flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400"
        >
          <UserIcon className="h-5 w-5" strokeWidth={2} />
        </Link>
      </header>

      {streak > 1 && (
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-[13px] font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
          <FlameIcon className="h-4 w-4" strokeWidth={2} />
          {t('today.streak', { days: streak })}
        </p>
      )}

      {profile === null && (
        <section className={`${cardClass} mb-4`}>
          <p className="mb-1 font-semibold text-zinc-800 dark:text-zinc-100">{t('today.setupTitle')}</p>
          <p className="mb-3 text-sm text-zinc-500 dark:text-zinc-400">{t('today.setupHint')}</p>
          <Link to="/profile" className="tap inline-block rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white">
            {t('today.setupCta')}
          </Link>
        </section>
      )}

      {targets && (
        <section className={`${cardClass} mb-4`}>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              <p className="text-[48px] font-semibold leading-none tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
                {Math.abs(Math.round(remaining)).toLocaleString(language)}
              </p>
              <p className={`mt-1 text-sm font-medium ${remaining < 0 ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
                {remaining < 0 ? t('today.caloriesOver') : t('today.caloriesLeft')}
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-3 text-right text-[13px]">
              <Stat label={t('today.eaten')} value={Math.round(totals.calories)} />
              <Stat label={t('today.goal')} value={targets.calories} />
              <Stat label={t('today.burned')} value={burned} />
            </dl>
          </div>
          <div className="mt-3">
            <Meter value={totals.calories} max={targets.calories} over={remaining < 0} height={10} />
          </div>
          <div className="mt-4 space-y-2.5">
            <MacroRow label={t('today.protein')} value={totals.protein} goal={targets.protein} />
            <MacroRow label={t('today.carbs')} value={totals.carbs} goal={targets.carbs} />
            <MacroRow label={t('today.fat')} value={totals.fat} goal={targets.fat} />
          </div>
        </section>
      )}

      {profile && progress && currentWeight && (
        <WeightCard
          key={`${person}-${date}-${currentWeight}`}
          currentWeight={currentWeight}
          percent={progress.percent}
          remainingKg={Math.abs(progress.remainingKg)}
          reached={progress.reached}
          showProgress={profile.goal !== 'maintain'}
          onSave={(kg) => logWeight(person, date, kg)}
        />
      )}

      <div className="space-y-3">
        {MEAL_SLOTS.map((meal) => {
          const mealEntries = rows.filter((row) => row.meal === meal)
          const mealCalories = Math.round(mealEntries.reduce((sum, e) => sum + e.nutrition.calories, 0))
          return (
            <section key={meal} className="overflow-hidden rounded-2xl bg-white shadow-sm shadow-black/[0.03] dark:bg-zinc-900">
              <div className="flex items-center justify-between px-3.5 py-3">
                <h2 className="font-semibold text-zinc-800 dark:text-zinc-100">
                  {t(`slot.${meal}`)}
                  {mealCalories > 0 && <span className="ml-2 text-sm font-normal tabular-nums text-zinc-400">{mealCalories} kcal</span>}
                </h2>
                <Link
                  to={`/today/add?meal=${meal}&date=${date}`}
                  aria-label={t('today.addTo', { meal: t(`slot.${meal}`) })}
                  className="tap flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400"
                >
                  <PlusIcon className="h-4 w-4" strokeWidth={2.25} />
                </Link>
              </div>
              {mealEntries.map((entry) => (
                <div key={entry.id} className="flex items-center gap-2 border-t border-black/[0.06] px-3.5 py-2.5 dark:border-white/[0.06]">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] text-zinc-800 dark:text-zinc-200">{entry.name}</p>
                    <p className="text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                      {[entry.detail, `P ${entry.nutrition.protein} · H ${entry.nutrition.carbs} · G ${entry.nutrition.fat}`]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm tabular-nums text-zinc-600 dark:text-zinc-300">{Math.round(entry.nutrition.calories)}</span>
                  <button
                    onClick={entry.remove}
                    aria-label={t('today.remove')}
                    className="tap flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-300 hover:text-red-500 dark:text-zinc-600"
                  >
                    <CloseIcon className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              ))}
            </section>
          )
        })}
      </div>

      {ideas.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-1 px-1 text-[13px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{t('today.ideas')}</h2>
          <p className="mb-2 px-1 text-xs text-zinc-400 dark:text-zinc-500">{t('today.ideasHint')}</p>
          <ul className="overflow-hidden rounded-2xl bg-white shadow-sm shadow-black/[0.03] dark:bg-zinc-900">
            {ideas.map(({ match, perServing }, index) => (
              <li key={match.recipe.id} className={index > 0 ? 'border-t border-black/[0.06] dark:border-white/[0.06]' : ''}>
                <Link to={`/recipes/${match.recipe.id}`} className="tap flex items-center justify-between gap-3 px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-800 dark:text-zinc-100">{recipeDisplayName(match.recipe, language)}</p>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500">
                      {t('recipes.perServingShort', { kcal: Math.round(perServing.calories), protein: Math.round(perServing.protein) })}
                    </p>
                  </div>
                  {match.canMakeNow && (
                    <span className="shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                      {t('today.canMake')}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-6 grid gap-3">
        <ExerciseCard
          entries={exercises ?? []}
          weekMinutes={(weekExercises ?? []).reduce((sum, e) => sum + e.minutes, 0)}
          plannedMinutes={profile ? profile.trainingSessionsPerWeek * profile.trainingMinutesPerSession : 0}
          onAdd={(activity, minutes) => logExercise(person, date, activity, minutes, currentWeight ?? 70)}
        />
        <WaterCard ml={water?.ml ?? 0} goal={targets?.waterMl ?? 2000} onChange={(ml) => setWater(person, date, ml)} />
      </div>

      {profile && (
        <Link to="/progress" className="tap mt-4 block text-center text-[15px] font-medium text-brand-600 dark:text-brand-400">
          {t('today.seeProgress')}
        </Link>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-zinc-400 dark:text-zinc-500">{label}</dt>
      <dd className="font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">{value.toLocaleString()}</dd>
    </div>
  )
}

function MacroRow({ label, value, goal }: { label: string; value: number; goal: number }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-[13px]">
      <span className="text-zinc-600 dark:text-zinc-300">{label}</span>
      <Meter value={value} max={goal} over={value > goal * 1.1} />
      <span className="w-20 text-right tabular-nums text-zinc-500 dark:text-zinc-400">
        {Math.round(value)} / {goal} g
      </span>
    </div>
  )
}

function SmallCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className={cardClass}>
      <h2 className="mb-2 flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-100">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  )
}

function WeightCard({
  currentWeight,
  percent,
  remainingKg,
  reached,
  showProgress,
  onSave,
}: {
  currentWeight: number
  percent: number
  remainingKg: number
  reached: boolean
  showProgress: boolean
  onSave: (kg: number) => void
}) {
  const { t } = useI18n()
  const [draft, setDraft] = useState(String(currentWeight))

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const kg = Number(draft)
    if (kg > 20) onSave(Math.round(kg * 10) / 10)
  }

  return (
    <section className={`${cardClass} mb-4`}>
      {showProgress && (
        <div className="mb-3">
          <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
            <span className="font-semibold text-zinc-800 dark:text-zinc-100">{t('today.progress')}</span>
            <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
              {reached ? t('today.goalReached') : t('today.progressDetail', { percent, remaining: remainingKg })}
            </span>
          </div>
          <Meter value={percent} max={100} />
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <span className="text-[15px] text-zinc-600 dark:text-zinc-300">{t('today.weight')}</span>
        <input
          type="number"
          inputMode="decimal"
          step="0.1"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t('today.weightPlaceholder')}
          className={`${fieldBase} ml-auto w-24 px-3 py-1.5 text-right`}
        />
        <span className="text-sm text-zinc-500">kg</span>
        <button type="submit" className="tap rounded-full bg-brand-600 px-3.5 py-1.5 text-sm font-semibold text-white">
          {t('today.logWeight')}
        </button>
      </form>
    </section>
  )
}

function ExerciseCard({
  entries,
  weekMinutes,
  plannedMinutes,
  onAdd,
}: {
  entries: Array<{ id: string; activity: string; minutes: number; calories: number }>
  weekMinutes: number
  plannedMinutes: number
  onAdd: (activity: string, minutes: number) => void
}) {
  const { t } = useI18n()
  const [activity, setActivity] = useState('strength')
  const [minutes, setMinutes] = useState('45')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const value = Number(minutes)
    if (value > 0) onAdd(activity, value)
  }

  return (
    <SmallCard title={t('today.exercise')} icon={<FlameIcon className="h-4 w-4 text-orange-500" strokeWidth={2} />}>
      {plannedMinutes > 0 && (
        <div className="mb-3">
          <p className="mb-1.5 text-[13px] tabular-nums text-zinc-500 dark:text-zinc-400">
            {t('today.exerciseWeek', { done: weekMinutes, planned: plannedMinutes })}
          </p>
          <Meter value={weekMinutes} max={plannedMinutes} />
        </div>
      )}
      {entries.map((entry) => (
        <div key={entry.id} className="flex items-center justify-between py-1 text-[15px]">
          <span className="text-zinc-700 dark:text-zinc-200">
            {t(`exercise.${entry.activity}`)} · {entry.minutes} min
          </span>
          <span className="flex items-center gap-1">
            <span className="tabular-nums text-zinc-500">{entry.calories} kcal</span>
            <button
              onClick={() => db.exerciseEntries.delete(entry.id)}
              aria-label={t('today.remove')}
              className="tap flex h-7 w-7 items-center justify-center rounded-full text-zinc-300 hover:text-red-500 dark:text-zinc-600"
            >
              <CloseIcon className="h-4 w-4" strokeWidth={2} />
            </button>
          </span>
        </div>
      ))}
      <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
        <select value={activity} onChange={(e) => setActivity(e.target.value)} className={`${fieldBase} min-w-0 flex-1 px-3 py-2`}>
          {EXERCISE_ACTIVITIES.map(({ key }) => (
            <option key={key} value={key}>
              {t(`exercise.${key}`)}
            </option>
          ))}
        </select>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          aria-label={t('today.minutes')}
          className={`${fieldBase} w-20 px-3 py-2 text-right`}
        />
        <button type="submit" aria-label={t('today.addExercise')} className="tap flex w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
          <PlusIcon className="h-5 w-5" strokeWidth={2} />
        </button>
      </form>
      <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">{t('today.exerciseHint')}</p>
    </SmallCard>
  )
}

function WaterCard({ ml, goal, onChange }: { ml: number; goal: number; onChange: (ml: number) => void }) {
  const { t } = useI18n()
  const glasses = Math.ceil(goal / GLASS_ML)
  const filled = Math.floor(ml / GLASS_ML)
  return (
    <SmallCard title={t('today.water')} icon={<DropIcon className="h-4 w-4 text-sky-500" strokeWidth={2} />}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1" aria-hidden>
          {Array.from({ length: glasses }, (_, i) => (
            <DropIcon
              key={i}
              className={`h-5 w-5 ${i < filled ? 'fill-sky-400 text-sky-500' : 'text-zinc-300 dark:text-zinc-600'}`}
              strokeWidth={1.75}
            />
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 p-1 dark:bg-zinc-800">
          <button
            onClick={() => onChange(ml - GLASS_ML)}
            aria-label="−250 ml"
            className="tap flex h-7 w-7 items-center justify-center rounded-full bg-white text-zinc-600 shadow-sm dark:bg-zinc-700 dark:text-zinc-200"
          >
            <MinusIcon className="h-3.5 w-3.5" strokeWidth={2.25} />
          </button>
          <button
            onClick={() => onChange(ml + GLASS_ML)}
            aria-label="+250 ml"
            className="tap flex h-7 w-7 items-center justify-center rounded-full bg-white text-zinc-600 shadow-sm dark:bg-zinc-700 dark:text-zinc-200"
          >
            <PlusIcon className="h-3.5 w-3.5" strokeWidth={2.25} />
          </button>
        </div>
      </div>
      <p className="mt-1.5 text-[13px] tabular-nums text-zinc-500 dark:text-zinc-400">{t('today.waterAmount', { ml, goal })}</p>
    </SmallCard>
  )
}

