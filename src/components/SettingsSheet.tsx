import { useEffect, useState } from 'react'
import type { ThemePreference } from '../lib/theme'
import { saveGoals, useGoals } from '../lib/goals'
import { useI18n } from '../lib/i18n/context'
import type { NutritionGoals } from '../types'
import { Segmented, Sheet } from './ui'
import { ChevronRightIcon, LogoutIcon, MonitorIcon, MoonIcon, SunIcon } from './icons'
import { Link } from 'react-router-dom'
import { useCurrentUser } from '../lib/currentUser'

/** Ajustes agrupados en un único panel: apariencia, idioma y objetivos diarios. */
export function SettingsSheet({
  open,
  onClose,
  theme,
  onThemeChange,
}: {
  open: boolean
  onClose: () => void
  theme: ThemePreference
  onThemeChange: (theme: ThemePreference) => void
}) {
  const { t, language, setLanguage } = useI18n()
  const goals = useGoals()
  const currentUser = useCurrentUser()
  const [draft, setDraft] = useState<NutritionGoals>(goals)

  useEffect(() => {
    // Al abrir, el borrador parte de los objetivos guardados.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) setDraft(goals)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function update(key: keyof NutritionGoals, value: string) {
    const next = { ...draft, [key]: Math.max(0, Math.round(Number(value) || 0)) }
    setDraft(next)
    void saveGoals(next)
  }

  const goalFields: Array<{ key: keyof NutritionGoals; label: string; unit: string }> = [
    { key: 'calories', label: t('nutrition.calories'), unit: 'kcal' },
    { key: 'protein', label: t('nutrition.protein'), unit: 'g' },
    { key: 'carbs', label: t('nutrition.carbs'), unit: 'g' },
    { key: 'fat', label: t('nutrition.fat'), unit: 'g' },
  ]

  return (
    <Sheet open={open} onClose={onClose} title={t('settings.title')}>
      <div className="space-y-6 pb-2">
        <section>
          <p className="eyebrow mb-2.5 px-1">{t('settings.appearance')}</p>
          <Segmented
            value={theme}
            onChange={onThemeChange}
            ariaLabel={t('settings.appearance')}
            options={[
              { value: 'light', label: <><SunIcon className="h-4 w-4" />{t('settings.light')}</> },
              { value: 'dark', label: <><MoonIcon className="h-4 w-4" />{t('settings.dark')}</> },
              { value: 'system', label: <><MonitorIcon className="h-4 w-4" />{t('settings.system')}</> },
            ]}
          />
        </section>

        <section>
          <p className="eyebrow mb-2.5 px-1">{t('settings.language')}</p>
          <Segmented
            value={language}
            onChange={setLanguage}
            ariaLabel={t('settings.language')}
            options={[
              { value: 'es', label: t('language.spanish') },
              { value: 'en', label: t('language.english') },
            ]}
          />
        </section>

        <section>
          <p className="eyebrow mb-1 px-1">{t('settings.goals')}</p>
          <p className="mb-3 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
            {goals.fromProfile ? t('settings.goalsFromProfile', { kcal: goals.calories }) : t('settings.goalsHint')}
          </p>
          <Link
            to="/profile"
            onClick={onClose}
            className="card tap mb-3 flex items-center justify-between px-4 py-3 text-[15px] font-semibold text-brand-700 dark:text-brand-300"
          >
            {goals.fromProfile ? t('settings.editProfile') : t('settings.calculateFromProfile')}
            <ChevronRightIcon className="h-4 w-4" strokeWidth={2.25} />
          </Link>
          {!goals.fromProfile && (
          <div className="card divide-y divide-black/[0.05] overflow-hidden dark:divide-white/[0.06]">
            {goalFields.map(({ key, label, unit }) => (
              <label key={key} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="text-[15px] font-semibold text-zinc-800 dark:text-zinc-100">{label}</span>
                <span className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={draft[key]}
                    onChange={(e) => update(key, e.target.value)}
                    className="w-20 rounded-xl bg-zinc-900/[0.05] px-2.5 py-1.5 text-right text-[15px] font-semibold tabular-nums outline-none focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.07] dark:text-white"
                  />
                  <span className="w-8 text-[13px] text-zinc-400">{unit}</span>
                </span>
              </label>
            ))}
          </div>
          )}
        </section>

        {currentUser.authenticated && (
          <section>
            {/* Enlace normal (no del router): el cierre de sesión lo resuelve el servidor. */}
            <a
              href="/auth/logout"
              className="card tap flex items-center justify-between px-4 py-3 text-[15px] font-semibold text-red-600 dark:text-red-400"
            >
              <span>
                {t('auth.logout')}
                <span className="ml-2 font-normal text-zinc-400">{t('auth.signedInAs', { name: currentUser.name ?? '' })}</span>
              </span>
              <LogoutIcon className="h-4.5 w-4.5" />
            </a>
          </section>
        )}
      </div>
    </Sheet>
  )
}
