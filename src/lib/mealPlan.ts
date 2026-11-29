import { EMPTY_NUTRITION, type Ingredient, type MealEntry, type NutritionFacts, type Recipe } from '../types'
import { calculateRecipeNutrition } from './nutrition'

function add(a: NutritionFacts, b: NutritionFacts): NutritionFacts {
  const out = { ...a }
  for (const key of Object.keys(out) as Array<keyof NutritionFacts>) out[key] = a[key] + b[key]
  return out
}

function scale(facts: NutritionFacts, factor: number): NutritionFacts {
  const out = { ...facts }
  for (const key of Object.keys(out) as Array<keyof NutritionFacts>) out[key] = facts[key] * factor
  return out
}

/** Calcula, una sola vez por receta, la nutrición por ración. */
export function buildPerServingIndex(
  recipes: Recipe[],
  ingredientsById: Map<string, Ingredient>,
): Map<string, NutritionFacts> {
  const index = new Map<string, NutritionFacts>()
  for (const recipe of recipes) index.set(recipe.id, calculateRecipeNutrition(recipe, ingredientsById).perServing)
  return index
}

export function entryNutrition(entry: MealEntry, perServing: Map<string, NutritionFacts>): NutritionFacts {
  const base = perServing.get(entry.recipeId)
  return base ? scale(base, entry.servings) : EMPTY_NUTRITION
}

/** Suma la nutrición por día (clave YYYY-MM-DD) de las comidas planificadas. */
export function nutritionByDay(entries: MealEntry[], perServing: Map<string, NutritionFacts>): Map<string, NutritionFacts> {
  const byDay = new Map<string, NutritionFacts>()
  for (const entry of entries) {
    if (!perServing.has(entry.recipeId)) continue
    byDay.set(entry.date, add(byDay.get(entry.date) ?? EMPTY_NUTRITION, entryNutrition(entry, perServing)))
  }
  return byDay
}

export function sumNutrition(list: NutritionFacts[]): NutritionFacts {
  return list.reduce(add, EMPTY_NUTRITION)
}

/** Kcal aportadas por cada macro (4/4/9 kcal por gramo), para el reparto energético. */
export function macroEnergySplit(facts: NutritionFacts): { protein: number; carbs: number; fat: number } {
  const protein = facts.protein * 4
  const carbs = facts.carbs * 4
  const fat = facts.fat * 9
  return { protein, carbs, fat }
}
