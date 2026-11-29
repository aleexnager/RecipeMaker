import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { newId } from './id'
import { addNutrition, calculateRecipeNutrition, ingredientNutrition, roundNutrition, scaleNutrition } from './nutrition'
import { EXERCISE_MET } from './exercises'
import { exerciseCalories, type Profile } from './goals'
import { addDaysToKey } from './dates'
import { EMPTY_NUTRITION, type Ingredient, type MealEntry, type NutritionFacts, type Recipe, type Unit } from '../types'
import type { DayKey, DiaryEntry, MealSlot } from '../types/health'

export function useProfile(person: string): Profile | null | undefined {
  return useLiveQuery(async () => (await db.profiles.get(person)) ?? null, [person])
}

/** Último peso registrado, o el de partida del perfil si aún no hay registros. */
export function useCurrentWeight(person: string, profile: Profile | null | undefined): number | undefined {
  const latest = useLiveQuery(
    () => db.weightEntries.where('person').equals(person).sortBy('date').then((entries) => entries.at(-1)),
    [person],
  )
  return latest?.weightKg ?? profile?.startWeightKg
}

export async function saveProfile(profile: Profile): Promise<void> {
  await db.profiles.put({ ...profile, updatedAt: Date.now() })
}

/** Un registro de peso por persona y día: si ya existe, se sustituye. */
export async function logWeight(person: string, date: DayKey, weightKg: number): Promise<void> {
  const existing = await db.weightEntries.where('[person+date]').equals([person, date]).first()
  if (existing) await db.weightEntries.update(existing.id, { weightKg })
  else await db.weightEntries.add({ id: newId(), person, date, weightKg, createdAt: Date.now() })
}

interface LogBase {
  person: string
  date: DayKey
  meal: MealSlot
}

/**
 * Las recetas comidas se guardan como `MealEntry`, el mismo registro que usa el calendario del panel,
 * para que panel, diario y progreso cuenten exactamente lo mismo.
 */
export async function logRecipe(base: LogBase, recipe: Recipe, servings: number): Promise<void> {
  await db.mealEntries.add({ id: newId(), date: base.date, slot: base.meal, recipeId: recipe.id, servings, createdAt: Date.now() })
}

/**
 * Nutrición total por día: recetas del calendario (`MealEntry`, calculadas con la receta actual) más
 * alimentos sueltos y registros rápidos del diario de la persona.
 */
export function intakeByDay(
  mealEntries: MealEntry[],
  diaryEntries: DiaryEntry[],
  recipesById: Map<string, Recipe>,
  ingredientsById: Map<string, Ingredient>,
): Map<DayKey, NutritionFacts> {
  const perServing = new Map<string, NutritionFacts>()
  const byDay = new Map<DayKey, NutritionFacts>()
  for (const entry of mealEntries) {
    const recipe = recipesById.get(entry.recipeId)
    if (!recipe) continue
    if (!perServing.has(recipe.id)) perServing.set(recipe.id, calculateRecipeNutrition(recipe, ingredientsById).perServing)
    byDay.set(entry.date, addNutrition(byDay.get(entry.date) ?? EMPTY_NUTRITION, scaleNutrition(perServing.get(recipe.id)!, entry.servings)))
  }
  for (const entry of diaryEntries) {
    byDay.set(entry.date, addNutrition(byDay.get(entry.date) ?? EMPTY_NUTRITION, entry.nutrition))
  }
  for (const [day, facts] of byDay) byDay.set(day, roundNutrition(facts))
  return byDay
}

export async function logIngredient(
  base: LogBase,
  ingredient: Ingredient,
  quantity: number,
  unit: Unit,
  ingredientsById: Map<string, Ingredient>,
): Promise<void> {
  const nutrition = ingredientNutrition(ingredient.id, quantity, unit, ingredientsById) ?? EMPTY_NUTRITION
  await db.diaryEntries.add({
    id: newId(),
    ...base,
    kind: 'ingredient',
    ingredientId: ingredient.id,
    quantity,
    unit,
    name: ingredient.name,
    nutrition: roundNutrition(nutrition),
    createdAt: Date.now(),
  })
}

export async function logQuick(base: LogBase, name: string, nutrition: Partial<NutritionFacts>): Promise<void> {
  await db.diaryEntries.add({
    id: newId(),
    ...base,
    kind: 'quick',
    name,
    nutrition: { ...EMPTY_NUTRITION, ...nutrition },
    createdAt: Date.now(),
  })
}

export async function logExercise(person: string, date: DayKey, activity: string, minutes: number, weightKg: number): Promise<void> {
  const met = EXERCISE_MET.get(activity) ?? 4
  await db.exerciseEntries.add({
    id: newId(),
    person,
    date,
    activity,
    minutes,
    calories: Math.round(exerciseCalories(met, weightKg, minutes)),
    createdAt: Date.now(),
  })
}

export async function setWater(person: string, date: DayKey, ml: number): Promise<void> {
  await db.waterLogs.put({ id: `${person}|${date}`, person, date, ml: Math.max(0, ml) })
}

export function sumNutrition(entries: Array<Pick<DiaryEntry, 'nutrition'>>): NutritionFacts {
  return roundNutrition(entries.reduce((total, entry) => addNutrition(total, entry.nutrition), EMPTY_NUTRITION))
}

/** Días seguidos con algo registrado en el diario, contando hacia atrás desde hoy (o ayer). */
export function loggingStreak(daysWithEntries: Set<DayKey>, today: DayKey): number {
  let cursor = daysWithEntries.has(today) ? today : addDaysToKey(today, -1)
  let streak = 0
  while (daysWithEntries.has(cursor)) {
    streak++
    cursor = addDaysToKey(cursor, -1)
  }
  return streak
}
