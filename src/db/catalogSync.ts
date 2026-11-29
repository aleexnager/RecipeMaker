import { db } from './database'
import { CATALOG_INGREDIENTS, catalogNutrition } from './catalog/ingredients'
import { CATALOG_RECIPES } from './catalog/recipes'
import { newId } from '../lib/id'
import { isGenericIngredient, suggestGenericIngredient } from '../lib/ingredientLinks'
import type { Ingredient, Recipe } from '../types'

/** Subir este número cuando cambie el catálogo para que se aplique en los dispositivos existentes. */
export const CATALOG_VERSION = 2

/** Recetas de ejemplo que existían antes de llevar la cuenta en `meta.seeded_recipe_keys`. */
const LEGACY_SEED_RECIPE_KEYS = ['french_omelette', 'tomato_garlic_pasta', 'airfryer_chicken_rice']

/**
 * Mantiene al día el catálogo de ejemplo (ingredientes genéricos y recetas) sin pisar lo del usuario:
 * - Ingredientes de catálogo: se crean si faltan y se actualizan sus datos nutricionales.
 * - Recetas: se añaden las nuevas; las que el usuario borró no se vuelven a crear, y en las que ya
 *   existen solo se completan los objetivos/dietas si no los tenían.
 * - Productos escaneados sin vincular: se vuelven a intentar vincular con el catálogo ampliado.
 */
export async function syncCatalog(): Promise<void> {
  await db.transaction('rw', [db.meta, db.ingredients, db.recipes, db.tools], async () => {
    const version = (await db.meta.get('catalog_version'))?.value
    if (version === CATALOG_VERSION) return

    // 1. Ingredientes genéricos.
    const existingIngredients = await db.ingredients.toArray()
    const bySeedKey = new Map(existingIngredients.filter((i) => i.seedKey).map((i) => [i.seedKey!, i]))
    const idBySeedKey = new Map<string, string>()

    for (const entry of CATALOG_INGREDIENTS) {
      const data = {
        category: entry.category,
        nutritionPer100g: catalogNutrition(entry),
        gramsPerUnit: entry.gramsPerUnit,
        diet: entry.diet,
      }
      const existing = bySeedKey.get(entry.key)
      if (existing) {
        await db.ingredients.update(existing.id, data)
        idBySeedKey.set(entry.key, existing.id)
      } else {
        const ingredient: Ingredient = {
          id: newId(),
          name: entry.es,
          defaultUnit: entry.unit,
          source: 'manual',
          createdAt: Date.now(),
          seedKey: entry.key,
          ...data,
        }
        await db.ingredients.add(ingredient)
        idBySeedKey.set(entry.key, ingredient.id)
      }
    }

    // 2. Recetas.
    const tools = await db.tools.toArray()
    const toolIdByKey = new Map(tools.filter((tool) => !tool.custom).map((tool) => [tool.name, tool.id]))
    const existingRecipes = await db.recipes.toArray()
    const recipeBySeedKey = new Map(existingRecipes.filter((r) => r.seedKey).map((r) => [r.seedKey!, r]))
    const storedKeys = (await db.meta.get('seeded_recipe_keys'))?.value as string[] | undefined
    const alreadySeeded = (await db.meta.get('seeded'))?.value && !storedKeys
    const seededKeys = new Set(storedKeys ?? (alreadySeeded ? LEGACY_SEED_RECIPE_KEYS : []))

    for (const entry of CATALOG_RECIPES) {
      const existing = recipeBySeedKey.get(entry.key)
      if (existing) {
        if (!existing.dietTags) await db.recipes.update(existing.id, { dietTags: entry.tags })
        seededKeys.add(entry.key)
        continue
      }
      if (seededKeys.has(entry.key)) continue // El usuario la borró.

      const recipe: Recipe = {
        id: newId(),
        seedKey: entry.key,
        name: entry.es.name,
        description: entry.es.description,
        servings: entry.servings,
        prepTimeMinutes: entry.prep,
        cookTimeMinutes: entry.cook,
        ingredients: entry.ingredients.map(([key, quantity, unit, optional]) => ({
          ingredientId: idBySeedKey.get(key)!,
          quantity,
          unit,
          optional: Boolean(optional),
        })),
        steps: entry.es.steps.map((text, index) => ({ order: index + 1, text })),
        toolIds: entry.tools.map((key) => toolIdByKey.get(key)).filter((id): id is string => Boolean(id)),
        categories: entry.categories,
        dietTags: entry.tags,
        createdAt: Date.now(),
      }
      await db.recipes.add(recipe)
      seededKeys.add(entry.key)
    }

    // 3. Vincular productos con el catálogo ampliado.
    const catalog = await db.ingredients.toArray()
    for (const ingredient of catalog) {
      if (ingredient.genericId || isGenericIngredient(ingredient)) continue
      const generic = suggestGenericIngredient(ingredient, catalog)
      if (generic) await db.ingredients.update(ingredient.id, { genericId: generic.id })
    }

    await db.meta.put({ key: 'seeded_recipe_keys', value: Array.from(seededKeys) })
    await db.meta.put({ key: 'catalog_version', value: CATALOG_VERSION })
  })
}
