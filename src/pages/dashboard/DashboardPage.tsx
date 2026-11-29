import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { useGoals } from '../../lib/goals'
import { usePersonId } from '../../lib/currentUser'
import { addNutrition } from '../../lib/nutrition'
import { EMPTY_NUTRITION } from '../../types'
import { buildPerServingIndex, entryNutrition, macroEnergySplit, nutritionByDay, sumNutrition } from '../../lib/mealPlan'
import {
  addDays,
  addMonths,
  formatLongDay,
  formatMonthYear,
  fromDateKey,
  monthGrid,
  startOfMonth,
  startOfWeek,
  toDateKey,
  todayKey,
  weekdayInitials,
  weekdayShort,
} from '../../lib/dates'
import { useI18n } from '../../lib/i18n/context'
import { recipeDisplayName } from '../../lib/i18n/labels'
import { MEAL_SLOTS, type MealEntry, type Recipe } from '../../types'
import { CalorieRing } from '../../components/charts/CalorieRing'
import { MacroMeters, MacroSplitBar } from '../../components/charts/MacroMeters'
import { DailyBarChart } from '../../components/charts/DailyBarChart'
import { DayPlannerSheet } from '../../components/plan/DayPlannerSheet'
import { RecipeThumb } from '../../components/RecipeThumb'
import { PageHeader } from '../../components/ui'
import { btnPrimary } from '../../components/uiClasses'
import { ArrowRightIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '../../components/icons'

export function DashboardPage() {
  const { t, language } = useI18n()
  const goals = useGoals()
  const entries = useLiveQuery(() => db.mealEntries.toArray(), [])
  const person = usePersonId()
  const foodEntries = useLiveQuery(() => db.diaryEntries.where('person').equals(person).toArray(), [person])
  const recipes = useLiveQuery(() => db.recipes.toArray(), [])
  const ingredients = useLiveQuery(() => db.ingredients.toArray(), [])

  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [openDay, setOpenDay] = useState<string | null>(null)

  const recipesById = useMemo(() => new Map((recipes ?? []).map((r) => [r.id, r])), [recipes])
  const perServing = useMemo(() => {
    const ingredientsById = new Map((ingredients ?? []).map((i) => [i.id, i]))
    return buildPerServingIndex(recipes ?? [], ingredientsById)
  }, [recipes, ingredients])
  const validEntries = useMemo(() => (entries ?? []).filter((e) => recipesById.has(e.recipeId)), [entries, recipesById])
  // Recetas del calendario + alimentos sueltos registrados en el diario ("Hoy").
  const byDay = useMemo(() => {
    const totals = nutritionByDay(validEntries, perServing)
    for (const food of foodEntries ?? []) totals.set(food.date, addNutrition(totals.get(food.date) ?? EMPTY_NUTRITION, food.nutrition))
    return totals
  }, [validEntries, perServing, foodEntries])

  const today = todayKey()
  const todayTotals = byDay.get(today)
  const todayEntries = validEntries.filter((e) => e.date === today)

  const week = useMemo(() => {
    const start = startOfWeek(new Date())
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i)
      const key = toDateKey(date)
      return {
        key,
        label: weekdayShort(date, language).slice(0, 3),
        fullLabel: formatLongDay(date, language),
        value: byDay.get(key)?.calories ?? 0,
        highlight: key === today,
      }
    })
  }, [byDay, language, today])

  const monthStats = useMemo(() => {
    const prefix = toDateKey(month).slice(0, 7)
    const monthEntries = validEntries.filter((e) => e.date.startsWith(prefix))
    const days = Array.from(byDay.entries()).filter(([key]) => key.startsWith(prefix))
    const totals = sumNutrition(days.map(([, facts]) => facts))
    const onTarget = days.filter(([, f]) => Math.abs(f.calories - goals.calories) <= goals.calories * 0.1).length
    const counts = new Map<string, number>()
    for (const e of monthEntries) counts.set(e.recipeId, (counts.get(e.recipeId) ?? 0) + 1)
    const top = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, count]) => ({ recipe: recipesById.get(id)!, count }))
    return {
      daysPlanned: days.length,
      meals: monthEntries.length,
      avgCalories: days.length ? totals.calories / days.length : 0,
      onTarget,
      split: macroEnergySplit(totals),
      top,
    }
  }, [month, validEntries, byDay, goals.calories, recipesById])

  if (!entries || !recipes) return null

  const consumed = todayTotals?.calories ?? 0
  const remaining = Math.round(goals.calories - consumed)

  return (
    <div>
      <PageHeader title={t('dashboard.title')} subtitle={formatLongDay(new Date(), language)} />

      <div className="grid gap-4 xl:grid-cols-2">
      {/* Hoy */}
      <section className="card @container p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">{t('dashboard.today')}</h2>
          <button
            onClick={() => setOpenDay(today)}
            className="tap flex items-center gap-1 text-[13px] font-semibold text-brand-700 dark:text-brand-300"
          >
            {t('dashboard.planToday')}
            <ChevronRightIcon className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>
        <div className="flex flex-col items-center gap-5 @md:flex-row @md:items-center @md:gap-7">
          <CalorieRing
            value={consumed}
            goal={goals.calories}
            label={t('dashboard.today')}
            sublabel={t('dashboard.ofGoal', { goal: goals.calories.toLocaleString() })}
          />
          <div className="w-full flex-1">
            <p className="mb-4 text-[14px] text-zinc-500 dark:text-zinc-400">
              {remaining >= 0
                ? t('dashboard.remaining', { kcal: remaining.toLocaleString() })
                : t('dashboard.over', { kcal: Math.abs(remaining).toLocaleString() })}
            </p>
            <MacroMeters
              values={{ protein: todayTotals?.protein ?? 0, carbs: todayTotals?.carbs ?? 0, fat: todayTotals?.fat ?? 0 }}
              goals={goals}
            />
          </div>
        </div>

        <Link
          to="/today"
          className="tap mt-4 flex items-center justify-between rounded-2xl bg-zinc-900/[0.04] px-4 py-3 text-[14px] font-semibold text-zinc-800 dark:bg-white/[0.06] dark:text-zinc-100"
        >
          {t('dashboard.openDiary')}
          <ChevronRightIcon className="h-4 w-4" strokeWidth={2.25} />
        </Link>

        <div className="mt-5 border-t hairline pt-4">
          {todayEntries.length === 0 ? (
            <button onClick={() => setOpenDay(today)} className={`${btnPrimary} w-full`}>
              <PlusIcon className="h-4.5 w-4.5" strokeWidth={2.25} />
              {t('dashboard.planFirst')}
            </button>
          ) : (
            <TodayMeals entries={todayEntries} recipesById={recipesById} perServing={perServing} />
          )}
        </div>
      </section>

      {/* Semana */}
      <section className="card flex flex-col p-5">
        <div className="mb-1 flex items-baseline justify-between">
          <h2 className="text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">{t('dashboard.thisWeek')}</h2>
          <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">{t('dashboard.kcalPerDay')}</span>
        </div>
        <p className="mb-5 text-[13px] text-zinc-500 dark:text-zinc-400">
          {t('dashboard.weekAvg', {
            kcal: Math.round(
              week.filter((d) => d.value > 0).reduce((s, d) => s + d.value, 0) / Math.max(1, week.filter((d) => d.value > 0).length),
            ).toLocaleString(),
          })}
        </p>
        <div className="flex flex-1 flex-col pt-2">
          <DailyBarChart
            data={week}
            goal={goals.calories}
            unit="kcal"
            goalLabel={t('dashboard.goalLine', { kcal: goals.calories.toLocaleString() })}
            onSelect={setOpenDay}
          />
        </div>
      </section>

      {/* Calendario */}
      <section className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">
            <CalendarIcon className="h-5 w-5 text-zinc-400" />
            {formatMonthYear(month, language)}
          </h2>
          <div className="flex gap-1.5">
            <button
              onClick={() => setMonth(addMonths(month, -1))}
              aria-label={t('dashboard.prevMonth')}
              className="tap flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900/[0.05] text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300"
            >
              <ChevronLeftIcon className="h-4.5 w-4.5" strokeWidth={2.25} />
            </button>
            <button
              onClick={() => setMonth(addMonths(month, 1))}
              aria-label={t('dashboard.nextMonth')}
              className="tap flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900/[0.05] text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300"
            >
              <ChevronRightIcon className="h-4.5 w-4.5" strokeWidth={2.25} />
            </button>
          </div>
        </div>
        <MonthCalendar
          month={month}
          entries={validEntries}
          byDayCalories={(key) => byDay.get(key)?.calories ?? 0}
          goal={goals.calories}
          onSelect={setOpenDay}
        />
        <p className="mt-3 text-center text-[12px] text-zinc-400 dark:text-zinc-500">{t('dashboard.calendarHint')}</p>
      </section>

      {/* Resumen del mes */}
      <section className="card p-5">
        <h2 className="mb-4 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">
          {t('dashboard.monthSummary')}
        </h2>
        <div className="mb-5 grid grid-cols-3 gap-2.5">
          <StatTile label={t('dashboard.avgKcal')} value={Math.round(monthStats.avgCalories).toLocaleString()} />
          <StatTile label={t('dashboard.daysPlanned')} value={monthStats.daysPlanned} />
          <StatTile label={t('dashboard.onTarget')} value={monthStats.onTarget} />
        </div>
        {monthStats.meals === 0 ? (
          <p className="text-[14px] text-zinc-500 dark:text-zinc-400">{t('dashboard.monthEmpty')}</p>
        ) : (
          <>
            <p className="eyebrow mb-2.5">{t('dashboard.energySplit')}</p>
            <MacroSplitBar split={monthStats.split} />
            <p className="eyebrow mb-2 mt-6">{t('dashboard.topRecipes')}</p>
            <ul className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {monthStats.top.map(({ recipe, count }) => (
                <li key={recipe.id}>
                  <Link to={`/recipes/${recipe.id}`} className="tap flex items-center gap-3 py-2.5">
                    <RecipeThumb recipe={recipe} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-zinc-800 dark:text-zinc-100">
                      {recipeDisplayName(recipe, language)}
                    </span>
                    <span className="text-[13px] font-medium tabular-nums text-zinc-500">{t('dashboard.timesPlanned', { count })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      </div>

      <Link
        to="/recipes"
        className="tap mb-4 mt-4 flex items-center justify-between rounded-[20px] bg-zinc-900 px-5 py-4 text-white dark:bg-white dark:text-zinc-900"
      >
        <span className="text-[14px] font-semibold">{t('dashboard.browseRecipes')}</span>
        <ArrowRightIcon className="h-4.5 w-4.5" strokeWidth={2} />
      </Link>

      <DayPlannerSheet
        dateKey={openDay}
        entries={validEntries}
        recipesById={recipesById}
        perServing={perServing}
        goalCalories={goals.calories}
        onClose={() => setOpenDay(null)}
      />
    </div>
  )
}

function TodayMeals({
  entries,
  recipesById,
  perServing,
}: {
  entries: MealEntry[]
  recipesById: Map<string, Recipe>
  perServing: ReturnType<typeof buildPerServingIndex>
}) {
  const { t, language } = useI18n()
  const sorted = entries.slice().sort((a, b) => MEAL_SLOTS.indexOf(a.slot) - MEAL_SLOTS.indexOf(b.slot))
  return (
    <ul className="space-y-1">
      {sorted.map((entry) => {
        const recipe = recipesById.get(entry.recipeId)!
        return (
          <li key={entry.id}>
            <Link to={`/recipes/${recipe.id}`} className="tap flex items-center gap-3 rounded-2xl py-1.5">
              <RecipeThumb recipe={recipe} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block text-[11.5px] font-semibold uppercase tracking-wide text-zinc-400">{t(`slot.${entry.slot}`)}</span>
                <span className="block truncate text-[14.5px] font-semibold text-zinc-900 dark:text-white">
                  {recipeDisplayName(recipe, language)}
                </span>
              </span>
              <span className="text-[13px] font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">
                {Math.round(entryNutrition(entry, perServing).calories)} kcal
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[18px] bg-zinc-900/[0.03] p-3 dark:bg-white/[0.04]">
      <p className="text-[22px] font-extrabold leading-none tracking-tight text-zinc-900 dark:text-white">{value}</p>
      <p className="mt-1.5 text-[11.5px] font-medium leading-tight text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  )
}

function MonthCalendar({
  month,
  entries,
  byDayCalories,
  goal,
  onSelect,
}: {
  month: Date
  entries: MealEntry[]
  byDayCalories: (key: string) => number
  goal: number
  onSelect: (key: string) => void
}) {
  const { language } = useI18n()
  const cells = monthGrid(month)
  const today = todayKey()
  const mealsPerDay = useMemo(() => {
    const counts = new Map<string, number>()
    for (const e of entries) counts.set(e.date, (counts.get(e.date) ?? 0) + 1)
    return counts
  }, [entries])

  return (
    <div className="@container">
      <div className="mb-1.5 grid grid-cols-7 text-center">
        {weekdayInitials(language).map((d, i) => (
          <span key={i} className="text-[11px] font-semibold text-zinc-400">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, i) => {
          if (!date) return <span key={i} />
          const key = toDateKey(date)
          const kcal = byDayCalories(key)
          const meals = mealsPerDay.get(key) ?? 0
          const isToday = key === today
          const isPast = key < today
          const ratio = goal > 0 ? Math.min(1, kcal / goal) : 0
          return (
            <button
              key={key}
              onClick={() => onSelect(key)}
              title={meals ? `${Math.round(kcal)} kcal` : undefined}
              aria-label={`${formatLongDay(fromDateKey(key), language)}${meals ? `, ${Math.round(kcal)} kcal` : ''}`}
              className={`tap flex aspect-[0.92] flex-col items-center justify-between rounded-[14px] px-1 pb-1.5 pt-1.5 @md:aspect-auto @md:h-[60px] ${
                isToday
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : meals
                    ? 'bg-brand-50 text-zinc-900 dark:bg-brand-900/25 dark:text-white'
                    : 'text-zinc-700 hover:bg-zinc-900/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.05]'
              } ${isPast && !meals && !isToday ? 'opacity-50' : ''}`}
            >
              <span className="text-[13px] font-bold tabular-nums">{date.getDate()}</span>
              {meals > 0 ? (
                <span className="flex w-full flex-col items-center gap-0.5">
                  <span className={`text-[9px] font-semibold tabular-nums ${isToday ? 'opacity-70' : 'text-zinc-500 dark:text-zinc-400'}`}>
                    {kcal >= 1000 ? `${(kcal / 1000).toFixed(1)}k` : Math.round(kcal)}
                  </span>
                  <span className={`h-1 w-4/5 overflow-hidden rounded-full ${isToday ? 'bg-white/25 dark:bg-zinc-900/20' : 'bg-brand-200/70 dark:bg-brand-900/60'}`}>
                    <span className="block h-full rounded-full bg-brand-500" style={{ width: `${ratio * 100}%` }} />
                  </span>
                </span>
              ) : (
                <span className="h-1" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
