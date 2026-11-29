import { describe, expect, it } from 'vitest'
import { basalMetabolicRate, calculateTargets, goalProgress, type Profile } from './goals'

const now = new Date(2026, 10, 29)

const base: Profile = {
  id: 'test',
  sex: 'male',
  birthYear: 1996,
  heightCm: 180,
  startWeightKg: 85,
  activityLevel: 'sedentary',
  trainingSessionsPerWeek: 3,
  trainingMinutesPerSession: 60,
  trainingIntensity: 'moderate',
  goal: 'lose',
  targetWeightKg: 75,
  weeklyRateKg: 0.5,
  dietPreference: 'omnivore',
  updatedAt: 0,
}

describe('objetivos nutricionales', () => {
  it('calcula el metabolismo basal con Mifflin-St Jeor', () => {
    expect(basalMetabolicRate('male', 80, 180, 30)).toBe(1780)
    expect(basalMetabolicRate('female', 55, 160, 25)).toBe(1264)
  })

  it('suma el deporte planificado y resta el déficit del ritmo elegido', () => {
    const targets = calculateTargets({ ...base, activityLevel: 'moderate' }, 80, now)
    // 1780 × 1,4 + 5,5 MET × 80 kg × 1 h × 3 / 7 = 2492 + 189
    expect(targets.maintenanceCalories).toBe(2681)
    expect(targets.exerciseCaloriesPerDay).toBe(189)
    // −0,5 kg/semana ≈ −550 kcal/día
    expect(targets.calories).toBe(2131)
    expect(targets.clampedToMinimum).toBe(false)
    expect(targets.protein).toBe(150)
    expect(targets.fat).toBe(64)
    expect(Math.abs(targets.protein * 4 + targets.carbs * 4 + targets.fat * 9 - targets.calories)).toBeLessThan(10)
  })

  it('nunca propone comer por debajo del metabolismo basal', () => {
    const targets = calculateTargets(base, 80, now)
    expect(targets.calories).toBe(1780)
    expect(targets.clampedToMinimum).toBe(true)
  })

  it('no baja de un mínimo seguro aunque se pida un ritmo agresivo', () => {
    const targets = calculateTargets(
      { ...base, sex: 'female', birthYear: 2001, heightCm: 160, trainingSessionsPerWeek: 0, weeklyRateKg: 1, targetWeightKg: 50 },
      55,
      now,
    )
    expect(targets.clampedToMinimum).toBe(true)
    expect(targets.calories).toBe(1264)
  })

  it('añade superávit al ganar peso', () => {
    const targets = calculateTargets({ ...base, goal: 'gain', targetWeightKg: 85, weeklyRateKg: 0.25 }, 80, now)
    expect(targets.calories).toBe(2325 + 275)
  })
})

describe('progreso hacia el objetivo', () => {
  it('mide el porcentaje recorrido y estima las semanas restantes', () => {
    expect(goalProgress(base, 80)).toEqual({ percent: 50, remainingKg: -5, weeksToGoal: 10, reached: false })
    expect(goalProgress(base, 74).reached).toBe(true)
    expect(goalProgress(base, 86).percent).toBe(0)
  })
})
