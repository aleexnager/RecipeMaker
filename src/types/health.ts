import type { NutritionFacts, Unit } from './index'

/** Comidas del día en el diario. Claves neutras; etiqueta vía i18n ("meal.*"). */
export const MEAL_SLOTS = ['breakfast', 'lunch', 'dinner', 'snack'] as const
export type MealSlot = (typeof MEAL_SLOTS)[number]

/** Fecha local en formato AAAA-MM-DD (clave de día del diario). */
export type DayKey = string

/**
 * Algo comido un día concreto. Guarda una "foto" de la nutrición en el momento de registrarlo,
 * para que el historial no cambie si después se edita la receta o el ingrediente.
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
