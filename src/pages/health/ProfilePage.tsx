import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeftIcon } from '../../components/icons'
import { cardClass, chipClass, fieldClass, labelClass, primaryButtonClass } from '../../components/formClasses'
import { useI18n } from '../../lib/i18n/context'
import { usePersonId } from '../../lib/currentUser'
import { logWeight, saveProfile, useCurrentWeight, useProfile } from '../../lib/health'
import { toDayKey } from '../../lib/dates'
import {
  bodyMassIndex,
  calculateTargets,
  goalProgress,
  WEEKLY_RATE_OPTIONS,
  type ActivityLevel,
  type DietPreference,
  type ExerciseIntensity,
  type GoalType,
  type Profile,
  type Sex,
} from '../../lib/goals'

const ACTIVITY_LEVELS: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'high']
const INTENSITIES: ExerciseIntensity[] = ['light', 'moderate', 'intense']
const GOALS: GoalType[] = ['lose', 'maintain', 'gain']
const DIETS: DietPreference[] = ['omnivore', 'vegetarian', 'vegan']

interface FormState {
  sex: Sex
  birthYear: string
  heightCm: string
  weightKg: string
  activityLevel: ActivityLevel
  sessions: string
  minutes: string
  intensity: ExerciseIntensity
  goal: GoalType
  targetWeightKg: string
  weeklyRateKg: number
  diet: DietPreference
}

const DEFAULT_FORM: FormState = {
  sex: 'female',
  birthYear: '1990',
  heightCm: '',
  weightKg: '',
  activityLevel: 'light',
  sessions: '3',
  minutes: '45',
  intensity: 'moderate',
  goal: 'lose',
  targetWeightKg: '',
  weeklyRateKg: 0.5,
  diet: 'omnivore',
}

function formFromProfile(profile: Profile | null, currentWeight: number | undefined): FormState {
  if (!profile) return DEFAULT_FORM
  return {
        sex: profile.sex,
        birthYear: String(profile.birthYear),
        heightCm: String(profile.heightCm),
        weightKg: String(currentWeight ?? profile.startWeightKg),
        activityLevel: profile.activityLevel,
        sessions: String(profile.trainingSessionsPerWeek),
        minutes: String(profile.trainingMinutesPerSession),
        intensity: profile.trainingIntensity,
        goal: profile.goal,
        targetWeightKg: String(profile.targetWeightKg),
        weeklyRateKg: profile.weeklyRateKg,
        diet: profile.dietPreference,
  }
}

/** Espera a tener el perfil guardado (si existe) para inicializar el formulario con él. */
export function ProfilePage() {
  const person = usePersonId()
  const profile = useProfile(person)
  const currentWeight = useCurrentWeight(person, profile)
  if (profile === undefined) return null
  return <ProfileForm key={`${profile?.updatedAt ?? 'new'}-${currentWeight}`} person={person} profile={profile} currentWeight={currentWeight} />
}

function ProfileForm({ person, profile, currentWeight }: { person: string; profile: Profile | null; currentWeight: number | undefined }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(() => formFromProfile(profile, currentWeight))

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'goal' && value !== 'maintain') {
        const options = WEEKLY_RATE_OPTIONS[value as Exclude<GoalType, 'maintain'>]
        if (!options.includes(next.weeklyRateKg)) next.weeklyRateKg = options[1]
      }
      return next
    })
  }

  const weight = Number(form.weightKg)
  const draft: Profile | null = useMemo(() => {
    const height = Number(form.heightCm)
    const birthYear = Number(form.birthYear)
    const target = form.goal === 'maintain' ? weight : Number(form.targetWeightKg)
    if (!(weight > 20 && height > 100 && birthYear > 1900 && target > 20)) return null
    // El punto de partida se reinicia al cambiar de objetivo; si no, se conserva para medir el progreso.
    const keepStart = profile && profile.goal === form.goal && profile.targetWeightKg === target
    return {
      id: person,
      sex: form.sex,
      birthYear,
      heightCm: height,
      startWeightKg: keepStart ? profile.startWeightKg : weight,
      activityLevel: form.activityLevel,
      trainingSessionsPerWeek: Math.max(0, Number(form.sessions) || 0),
      trainingMinutesPerSession: Math.max(0, Number(form.minutes) || 0),
      trainingIntensity: form.intensity,
      goal: form.goal,
      targetWeightKg: target,
      weeklyRateKg: form.goal === 'maintain' ? 0 : form.weeklyRateKg,
      dietPreference: form.diet,
      updatedAt: 0, // Lo fija saveProfile.
    }
  }, [form, weight, person, profile])

  const targets = draft ? calculateTargets(draft, weight) : null
  const progress = draft ? goalProgress(draft, weight) : null

  async function handleSave() {
    if (!draft) return
    await saveProfile(draft)
    if (weight !== currentWeight) await logWeight(person, toDayKey(), weight)
    navigate('/today')
  }

  return (
    <div className="mx-auto max-w-3xl pt-2 pb-6">
      <header className="mb-2 flex items-center gap-1">
        <button
          onClick={() => navigate(-1)}
          aria-label={t('recipeDetail.backAria')}
          className="tap -ml-1.5 flex h-8 w-8 items-center justify-center rounded-full text-brand-600 dark:text-brand-400"
        >
          <ChevronLeftIcon className="h-5 w-5" strokeWidth={2.25} />
        </button>
        <h1 className="text-[19px] font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{t('profile.title')}</h1>
      </header>
      <p className="mb-5 px-1 text-sm text-zinc-500 dark:text-zinc-400">{t('profile.intro')}</p>

      <div className="space-y-4">
        <div>
          <span className={labelClass}>{t('profile.sex')}</span>
          <div className="flex gap-2">
            {(['female', 'male'] as Sex[]).map((sex) => (
              <button key={sex} type="button" onClick={() => update('sex', sex)} className={chipClass(form.sex === sex)}>
                {t(sex === 'male' ? 'profile.sexMale' : 'profile.sexFemale')}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <NumberField label={t('profile.birthYear')} value={form.birthYear} onChange={(v) => update('birthYear', v)} small />
          <NumberField label={t('profile.height')} value={form.heightCm} onChange={(v) => update('heightCm', v)} small />
          <NumberField label={t('profile.weight')} value={form.weightKg} onChange={(v) => update('weightKg', v)} decimal small />
        </div>

        <label className="block">
          <span className={labelClass}>{t('profile.activity')}</span>
          <select
            value={form.activityLevel}
            onChange={(e) => update('activityLevel', e.target.value as ActivityLevel)}
            className={fieldClass}
          >
            {ACTIVITY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {t(`profile.activity.${level}`)}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span className={labelClass}>{t('profile.training')}</span>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label={t('profile.sessions')} value={form.sessions} onChange={(v) => update('sessions', v)} small />
            <NumberField label={t('profile.minutes')} value={form.minutes} onChange={(v) => update('minutes', v)} small />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {INTENSITIES.map((intensity) => (
              <button key={intensity} type="button" onClick={() => update('intensity', intensity)} className={chipClass(form.intensity === intensity)}>
                {t(`profile.intensity.${intensity}`)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className={labelClass}>{t('profile.goal')}</span>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((goal) => (
              <button key={goal} type="button" onClick={() => update('goal', goal)} className={chipClass(form.goal === goal)}>
                {t(`profile.goal.${goal}`)}
              </button>
            ))}
          </div>
        </div>

        {form.goal !== 'maintain' && (
          <>
            <NumberField label={t('profile.targetWeight')} value={form.targetWeightKg} onChange={(v) => update('targetWeightKg', v)} decimal />
            <div>
              <span className={labelClass}>{t('profile.rate')}</span>
              <div className="flex flex-wrap gap-2">
                {WEEKLY_RATE_OPTIONS[form.goal].map((kg) => (
                  <button key={kg} type="button" onClick={() => update('weeklyRateKg', kg)} className={chipClass(form.weeklyRateKg === kg)}>
                    {t('profile.rateOption', { kg })}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div>
          <span className={labelClass}>{t('profile.diet')}</span>
          <div className="flex flex-wrap gap-2">
            {DIETS.map((diet) => (
              <button key={diet} type="button" onClick={() => update('diet', diet)} className={chipClass(form.diet === diet)}>
                {t(`profile.diet.${diet}`)}
              </button>
            ))}
          </div>
        </div>

        {targets && draft && (
          <section className={cardClass}>
            <h2 className="mb-2 font-semibold text-zinc-800 dark:text-zinc-100">{t('profile.summaryTitle')}</h2>
            <p className="text-[32px] font-bold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
              {targets.calories} <span className="text-base font-medium text-zinc-500">kcal</span>
            </p>
            <div className="mt-1 mb-3 flex gap-4 text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
              <span>P {targets.protein} g</span>
              <span>H {targets.carbs} g</span>
              <span>G {targets.fat} g</span>
            </div>
            <ul className="space-y-1 text-[13px] text-zinc-500 dark:text-zinc-400">
              <li>{t('profile.summaryBmr', { kcal: targets.bmr })}</li>
              <li>
                {targets.exerciseCaloriesPerDay > 0
                  ? t('profile.summaryMaintenanceSport', { kcal: targets.maintenanceCalories, sport: targets.exerciseCaloriesPerDay })
                  : t('profile.summaryMaintenance', { kcal: targets.maintenanceCalories })}
              </li>
              <li>{t('profile.bmi', { value: bodyMassIndex(weight, draft.heightCm) })}</li>
              {progress?.weeksToGoal && <li>{t('profile.summaryEta', { weeks: progress.weeksToGoal })}</li>}
            </ul>
            {targets.clampedToMinimum && (
              <p className="mt-3 rounded-xl bg-amber-50 p-2.5 text-[13px] text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                {t('profile.clampedWarning')}
              </p>
            )}
            <p className="mt-3 text-xs text-zinc-400 dark:text-zinc-500">{t('profile.disclaimer')}</p>
          </section>
        )}

        <button type="button" disabled={!draft} onClick={handleSave} className={primaryButtonClass}>
          {t('profile.save')}
        </button>
      </div>
    </div>
  )
}

function NumberField({
  label,
  value,
  onChange,
  decimal,
  small,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  decimal?: boolean
  small?: boolean
}) {
  return (
    <label className="block min-w-0">
      <span className={small ? 'mb-1 block px-1 text-xs text-zinc-500 dark:text-zinc-400' : labelClass}>{label}</span>
      <input
        type="number"
        inputMode={decimal ? 'decimal' : 'numeric'}
        min={0}
        step={decimal ? '0.1' : '1'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={fieldClass}
      />
    </label>
  )
}
