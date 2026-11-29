import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { ChevronLeftIcon } from '../../components/icons'
import { cardClass } from '../../components/formClasses'
import { ColumnChart, LineChart, type ChartPoint } from '../../components/charts/TrendCharts'
import { Meter } from '../../components/Meter'
import { useI18n } from '../../lib/i18n/context'
import { usePersonId } from '../../lib/currentUser'
import { fromDateKey, lastDays, toDayKey } from '../../lib/dates'
import { calculateTargets, goalProgress } from '../../lib/goals'
import { intakeByDay, useCurrentWeight, useProfile } from '../../lib/health'

export function ProgressPage() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const person = usePersonId()
  const profile = useProfile(person)
  const currentWeight = useCurrentWeight(person, profile)
  const weights = useLiveQuery(() => db.weightEntries.where('person').equals(person).sortBy('date'), [person])
  const days = useMemo(() => lastDays(toDayKey(), 14), [])
  const entries = useLiveQuery(
    () => db.diaryEntries.where('[person+date]').between([person, days[0]], [person, days.at(-1)!], true, true).toArray(),
    [person, days],
  )

  const shortDate = (key: string) => fromDateKey(key).toLocaleDateString(language, { day: 'numeric', month: 'short' })
  const targets = profile && currentWeight ? calculateTargets(profile, currentWeight) : null
  const progress = profile && currentWeight ? goalProgress(profile, currentWeight) : null

  const weightPoints: ChartPoint[] = (weights ?? []).slice(-60).map((w) => ({
    label: shortDate(w.date),
    value: w.weightKg,
    tooltip: `${shortDate(w.date)} · ${w.weightKg} kg`,
  }))

  const recipeEntries = useLiveQuery(() => db.mealEntries.where('date').between(days[0], days.at(-1)!, true, true).toArray(), [days])
  const recipes = useLiveQuery(() => db.recipes.toArray(), [])
  const ingredients = useLiveQuery(() => db.ingredients.toArray(), [])
  const byDay = useMemo(
    () =>
      intakeByDay(
        recipeEntries ?? [],
        entries ?? [],
        new Map((recipes ?? []).map((r) => [r.id, r])),
        new Map((ingredients ?? []).map((i) => [i.id, i])),
      ),
    [recipeEntries, entries, recipes, ingredients],
  )
  const dailyTotals = days.map((day) => ({ day, totals: byDay.get(day) ?? null }))
  const logged = dailyTotals.filter((d) => d.totals)
  const average = (key: 'calories' | 'protein' | 'carbs' | 'fat') =>
    logged.length ? Math.round(logged.reduce((sum, d) => sum + d.totals![key], 0) / logged.length) : 0
  const caloriePoints: ChartPoint[] = dailyTotals.map(({ day, totals }) => ({
    label: shortDate(day),
    value: totals ? Math.round(totals.calories) : null,
    tooltip: totals ? `${shortDate(day)} · ${Math.round(totals.calories)} kcal` : shortDate(day),
  }))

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
        <h1 className="text-[19px] font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{t('progress.title')}</h1>
      </header>

      <div className="space-y-4">
        {profile && progress && currentWeight && (
          <section className={cardClass}>
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="font-semibold text-zinc-800 dark:text-zinc-100">{t('progress.goalCard')}</h2>
              <span className="text-[28px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">{progress.percent} %</span>
            </div>
            <Meter value={progress.percent} max={100} height={10} />
            <div className="mt-2 flex justify-between text-[13px] tabular-nums text-zinc-500 dark:text-zinc-400">
              <span>{t('progress.startWeight', { kg: profile.startWeightKg })}</span>
              <span>{t('progress.currentWeight', { kg: currentWeight })}</span>
              <span>{t('progress.targetWeight', { kg: profile.targetWeightKg })}</span>
            </div>
          </section>
        )}

        <section className={cardClass}>
          <h2 className="mb-2 font-semibold text-zinc-800 dark:text-zinc-100">{t('progress.weightChart')}</h2>
          {weightPoints.length >= 2 ? (
            <LineChart
              points={weightPoints}
              reference={profile?.goal !== 'maintain' ? profile?.targetWeightKg : undefined}
              referenceLabel={t('progress.target')}
              ariaLabel={t('progress.weightChart')}
            />
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('progress.weightEmpty')}</p>
          )}
        </section>

        <section className={cardClass}>
          <h2 className="font-semibold text-zinc-800 dark:text-zinc-100">{t('progress.caloriesChart')}</h2>
          {logged.length > 0 ? (
            <>
              <p className="mb-2 text-[13px] tabular-nums text-zinc-500 dark:text-zinc-400">
                {t('progress.caloriesAvg', { avg: average('calories'), goal: targets?.calories ?? '—' })}
              </p>
              <ColumnChart
                points={caloriePoints}
                reference={targets?.calories}
                referenceLabel={t('progress.target')}
                ariaLabel={t('progress.caloriesChart')}
              />
            </>
          ) : (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{t('progress.noData')}</p>
          )}
        </section>

        {logged.length > 0 && targets && (
          <section className={cardClass}>
            <h2 className="mb-3 font-semibold text-zinc-800 dark:text-zinc-100">{t('progress.macrosAvg')}</h2>
            <div className="space-y-2.5">
              {(
                [
                  ['protein', t('today.protein'), targets.protein],
                  ['carbs', t('today.carbs'), targets.carbs],
                  ['fat', t('today.fat'), targets.fat],
                ] as const
              ).map(([key, label, goal]) => (
                <div key={key} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-[13px]">
                  <span className="text-zinc-600 dark:text-zinc-300">{label}</span>
                  <Meter value={average(key)} max={goal} over={average(key) > goal * 1.1} />
                  <span className="w-20 text-right tabular-nums text-zinc-500 dark:text-zinc-400">
                    {average(key)} / {goal} g
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
