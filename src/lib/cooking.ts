import { db } from '../db/database'
import { canonicalIngredientId, convertQuantity, gramsPerUnitOf } from './ingredientLinks'
import { addDepletedToShoppingList, addToShoppingList } from './shoppingList'
import type { Ingredient, Recipe } from '../types'

/** Por debajo de esto un resto se considera agotado (evita "0,0001 g" por redondeos de conversión). */
const EPSILON = 0.01

export interface CookResult {
  /** Ingredientes que no había (o no del todo) en la despensa. */
  shortIngredientIds: string[]
}

/**
 * Descuenta de la despensa lo que usa una receta (escalada a `servings` raciones). Cuenta cualquier
 * producto vinculado al mismo ingrediente genérico (todas las marcas de huevos son "huevo") y
 * convierte unidades. Lo que se agota pasa a la lista de la compra.
 */
export async function cookRecipe(
  recipe: Recipe,
  servings: number,
  ingredientsById: Map<string, Ingredient>,
  displayName: (ingredientId: string) => string,
  addedBy: string,
): Promise<CookResult> {
  const scale = servings / (recipe.servings || 1)
  const shortIngredientIds: string[] = []
  const depleted: string[] = []

  await db.transaction('rw', db.pantryItems, async () => {
    const pantry = await db.pantryItems.toArray()
    for (const recipeIngredient of recipe.ingredients) {
      if (recipeIngredient.optional) continue
      const target = canonicalIngredientId(recipeIngredient.ingredientId, ingredientsById)
      let remaining = recipeIngredient.quantity * scale
      const recipeGpu = gramsPerUnitOf(recipeIngredient.ingredientId, ingredientsById)

      // Primero lo más antiguo, para gastar antes lo que lleva más tiempo en la despensa.
      const matches = pantry
        .filter((item) => item.quantity > 0 && canonicalIngredientId(item.ingredientId, ingredientsById) === target)
        .sort((a, b) => a.addedAt - b.addedAt)

      for (const item of matches) {
        if (remaining <= EPSILON) break
        const gpu = gramsPerUnitOf(item.ingredientId, ingredientsById) ?? recipeGpu
        const availableInRecipeUnit = convertQuantity(item.quantity, item.unit, recipeIngredient.unit, gpu)
        if (availableInRecipeUnit === undefined) continue
        const used = Math.min(availableInRecipeUnit, remaining)
        remaining -= used
        const usedInItemUnit = convertQuantity(used, recipeIngredient.unit, item.unit, gpu) ?? 0
        const left = item.quantity - usedInItemUnit
        item.quantity = left > EPSILON ? Math.round(left * 100) / 100 : 0
        if (item.quantity === 0) {
          await db.pantryItems.delete(item.id)
          depleted.push(item.ingredientId)
        } else {
          await db.pantryItems.update(item.id, { quantity: item.quantity })
        }
      }
      if (remaining > EPSILON) shortIngredientIds.push(recipeIngredient.ingredientId)
    }
  })

  for (const ingredientId of depleted) {
    await addDepletedToShoppingList(ingredientId, displayName(ingredientId), addedBy)
  }
  return { shortIngredientIds }
}

/** Apunta en la lista de la compra los ingredientes que faltan para una receta. */
export async function addMissingToShoppingList(
  ingredientIds: string[],
  displayName: (ingredientId: string) => string,
  addedBy: string,
): Promise<void> {
  for (const ingredientId of ingredientIds) {
    await addToShoppingList({ ingredientId, name: displayName(ingredientId), addedBy, source: 'manual' })
  }
}
