import type { MealSlot, NutritionFacts, Unit } from './index'

export { MEAL_SLOTS, type MealSlot } from './index'

/** Fecha local en formato AAAA-MM-DD (clave de día del diario). */
export type DayKey = string

/**
 * Un alimento suelto o un registro rápido comido un día concreto (las recetas se registran en
 * `MealEntry`, compartido con el calendario del panel). Guarda una "foto" de la nutrición en el
 * momento de registrarlo, para que el historial no cambie si después se edita el ingrediente.
 */
export interface DiaryEntry {
  id: string
  person: string
  date: DayKey
  meal: MealSlot
  kind: 'recipe' | 'ingredient' | 'quick'
  recipeId?: string
  ingredientId?: string
  servings?: number
  quantity?: number
  unit?: Unit
  /** Nombre literal (para registros rápidos o si el original se borra). */
  name: string
  nutrition: NutritionFacts
  createdAt: number
}

export interface ExerciseEntry {
  id: string
  person: string
  date: DayKey
  /** Clave de actividad (ver src/lib/exercises.ts). */
  activity: string
  minutes: number
  calories: number
  createdAt: number
}

export interface WeightEntry {
  id: string
  person: string
  date: DayKey
  weightKg: number
  createdAt: number
}

export interface WaterLog {
  /** `${person}|${date}` */
  id: string
  person: string
  date: DayKey
  ml: number
}
