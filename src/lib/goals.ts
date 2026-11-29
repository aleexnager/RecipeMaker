/**
 * Cálculo de objetivos nutricionales a partir del perfil (sexo, edad, altura, peso, actividad,
 * deporte y objetivo), al estilo de Fitia / MyFitnessPal / MacroFactor.
 *
 * Método:
 * 1. Metabolismo basal (BMR) con Mifflin-St Jeor, la ecuación con mejor precisión validada en
 *    adultos (Frankenfield et al., 2005).
 * 2. Gasto diario = BMR × factor de actividad de la vida diaria (sin contar el deporte) + gasto medio
 *    diario del deporte planificado (MET × peso × horas a la semana / 7). Separar ambos evita contar
 *    dos veces el ejercicio y da un objetivo estable cada día (como hace MacroFactor): los días de
 *    descanso y los de entreno se compensan en la semana.
 * 3. Ajuste por objetivo: ±7.700 kcal por kg de grasa, repartido en la semana según el ritmo elegido.
 *    Nunca por debajo de un mínimo seguro (1.200 kcal mujeres / 1.500 hombres, ni del BMR).
 * 4. Macros: proteína por kg de peso (más alta en déficit y en volumen para preservar/ganar músculo),
 *    grasa ~27 % de las calorías y el resto en hidratos.
 */

import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { usePersonId } from './currentUser'
import { DEFAULT_GOALS, type NutritionGoals } from '../types'

export type Sex = 'male' | 'female'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high'
export type GoalType = 'lose' | 'maintain' | 'gain'
export type ExerciseIntensity = 'light' | 'moderate' | 'intense'
export type DietPreference = 'omnivore' | 'vegetarian' | 'vegan'

export interface Profile {
  /** Persona a la que pertenece el perfil (nombre de usuario o 'local'). */
  id: string
  sex: Sex
  birthYear: number
  heightCm: number
  /** Peso al crear el objetivo: punto de partida para el % de progreso. */
  startWeightKg: number
  activityLevel: ActivityLevel
  trainingSessionsPerWeek: number
  trainingMinutesPerSession: number
  trainingIntensity: ExerciseIntensity
  goal: GoalType
  targetWeightKg: number
  /** kg por semana (solo para perder o ganar peso). */
  weeklyRateKg: number
  dietPreference: DietPreference
  updatedAt: number
}

/** Factor de actividad de la vida diaria, excluyendo el deporte (que se suma aparte). */
export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2, // trabajo sentado, < 5.000 pasos
  light: 1.3, // 5.000–7.500 pasos
  moderate: 1.4, // de pie buena parte del día, 7.500–10.000 pasos
  high: 1.55, // trabajo físico, > 10.000 pasos
}

/** MET medio de una sesión de entreno según su intensidad (Compendium of Physical Activities). */
export const INTENSITY_MET: Record<ExerciseIntensity, number> = {
  light: 3.5, // yoga, pilates, caminar rápido
  moderate: 5.5, // pesas, bici suave, pádel
  intense: 8, // correr, HIIT, crossfit
}

export const WEEKLY_RATE_OPTIONS: Record<Exclude<GoalType, 'maintain'>, number[]> = {
  lose: [0.25, 0.5, 0.75, 1],
  gain: [0.1, 0.25, 0.5],
}

const KCAL_PER_KG = 7700

export interface NutritionTargets {
  bmr: number
  maintenanceCalories: number
  exerciseCaloriesPerDay: number
  calories: number
  protein: number
  carbs: number
  fat: number
  /** true si el mínimo seguro ha recortado el déficit pedido. */
  clampedToMinimum: boolean
  waterMl: number
}

export function ageFromBirthYear(birthYear: number, now = new Date()): number {
  return now.getFullYear() - birthYear
}

export function basalMetabolicRate(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161)
}

/** kcal gastadas en una actividad: MET × kg × horas. */
export function exerciseCalories(met: number, weightKg: number, minutes: number): number {
  return met * weightKg * (minutes / 60)
}

export function calculateTargets(profile: Profile, currentWeightKg: number, now = new Date()): NutritionTargets {
  const age = ageFromBirthYear(profile.birthYear, now)
  const bmr = basalMetabolicRate(profile.sex, currentWeightKg, profile.heightCm, age)
  const weeklyExercise =
    exerciseCalories(INTENSITY_MET[profile.trainingIntensity], currentWeightKg, profile.trainingMinutesPerSession) *
    profile.trainingSessionsPerWeek
  const exerciseCaloriesPerDay = weeklyExercise / 7
  const maintenanceCalories = bmr * ACTIVITY_FACTORS[profile.activityLevel] + exerciseCaloriesPerDay

  const dailyAdjustment = profile.goal === 'maintain' ? 0 : (profile.weeklyRateKg * KCAL_PER_KG) / 7
  const desired = maintenanceCalories + (profile.goal === 'lose' ? -dailyAdjustment : dailyAdjustment)
  const minimum = Math.max(profile.sex === 'male' ? 1500 : 1200, bmr)
  const clampedToMinimum = profile.goal === 'lose' && desired < minimum
  const calories = Math.round(clampedToMinimum ? minimum : desired)

  // Proteína: en déficit o volumen se sube para conservar/ganar músculo (ISSN, 1,6–2,2 g/kg).
  // Con sobrepeso se calcula sobre el peso objetivo para no disparar la cifra.
  const proteinPerKg = profile.goal === 'maintain' ? 1.6 : 2
  const referenceWeight = profile.goal === 'lose' ? Math.min(currentWeightKg, Math.max(profile.targetWeightKg, currentWeightKg * 0.85)) : currentWeightKg
  const protein = Math.round(Math.min(proteinPerKg * referenceWeight, 250))
  const fat = Math.round((calories * 0.27) / 9)
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4))

  return {
    bmr: Math.round(bmr),
    maintenanceCalories: Math.round(maintenanceCalories),
    exerciseCaloriesPerDay: Math.round(exerciseCaloriesPerDay),
    calories,
    protein,
    carbs,
    fat,
    clampedToMinimum,
    // EFSA: ~35 ml/kg como referencia razonable de agua total de bebida.
    waterMl: Math.round((currentWeightKg * 35) / 250) * 250,
  }
}

export interface GoalProgress {
  /** 0–100: cuánto camino hacia el peso objetivo se ha recorrido. */
  percent: number
  remainingKg: number
  /** Semanas estimadas al ritmo elegido, o undefined si el objetivo es mantener o ya se alcanzó. */
  weeksToGoal?: number
  reached: boolean
}

export function goalProgress(profile: Profile, currentWeightKg: number): GoalProgress {
  const remainingKg = Math.round((profile.targetWeightKg - currentWeightKg) * 10) / 10
  if (profile.goal === 'maintain') {
    const withinRange = Math.abs(remainingKg) <= 1
    return { percent: withinRange ? 100 : 0, remainingKg, reached: withinRange }
  }
  const total = profile.targetWeightKg - profile.startWeightKg
  const done = currentWeightKg - profile.startWeightKg
  const reached = profile.goal === 'lose' ? currentWeightKg <= profile.targetWeightKg : currentWeightKg >= profile.targetWeightKg
  const percent = reached ? 100 : total === 0 ? 0 : Math.max(0, Math.min(100, Math.round((done / total) * 100)))
  const weeksToGoal = reached || profile.weeklyRateKg <= 0 ? undefined : Math.ceil(Math.abs(remainingKg) / profile.weeklyRateKg)
  return { percent, remainingKg, weeksToGoal, reached }
}

export function bodyMassIndex(weightKg: number, heightCm: number): number {
  const meters = heightCm / 100
  return Math.round((weightKg / (meters * meters)) * 10) / 10
}

const GOALS_KEY = 'nutritionGoals'

/**
 * Objetivos diarios que usan el panel y el diario. Si la persona ha rellenado su perfil, se calculan
 * a partir de él (peso más reciente incluido); si no, se usan los objetivos manuales guardados en
 * `meta` desde Ajustes, o los valores por defecto.
 */
export function useGoals(): NutritionGoals & { fromProfile: boolean } {
  const person = usePersonId()
  const data = useLiveQuery(async () => {
    const [manual, profile, weights] = await Promise.all([
      db.meta.get(GOALS_KEY),
      db.profiles.get(person),
      db.weightEntries.where('person').equals(person).sortBy('date'),
    ])
    return { manual: manual?.value as Partial<NutritionGoals> | undefined, profile, weight: weights.at(-1)?.weightKg }
  }, [person])

  if (data?.profile) {
    const targets = calculateTargets(data.profile, data.weight ?? data.profile.startWeightKg)
    return { calories: targets.calories, protein: targets.protein, carbs: targets.carbs, fat: targets.fat, fromProfile: true }
  }
  return { ...DEFAULT_GOALS, ...(data?.manual ?? {}), fromProfile: false }
}

export async function saveGoals(goals: NutritionGoals): Promise<void> {
  await db.meta.put({ key: GOALS_KEY, value: goals })
}
