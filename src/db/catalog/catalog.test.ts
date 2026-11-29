import { describe, expect, it } from 'vitest'
import { CATALOG_INGREDIENTS, CATALOG_INGREDIENTS_BY_KEY, catalogNutrition } from './ingredients'
import { CATALOG_RECIPES } from './recipes'
import { calculateRecipeNutrition } from '../../lib/nutrition'
import { suggestGenericIngredient } from '../../lib/ingredientLinks'
import { buildSeedTools } from '../../lib/seedTools'
import type { Ingredient, IngredientCategory } from '../../types'

const catalog: Ingredient[] = CATALOG_INGREDIENTS.map((entry) => ({
  id: entry.key,
  name: entry.es,
  category: entry.category,
  nutritionPer100g: catalogNutrition(entry),
  defaultUnit: entry.unit,
  gramsPerUnit: entry.gramsPerUnit,
  diet: entry.diet,
  source: 'manual',
  createdAt: 0,
  seedKey: entry.key,
}))
const byId = new Map(catalog.map((i) => [i.id, i]))

function perServing(key: string) {
  const recipe = CATALOG_RECIPES.find((r) => r.key === key)!
  return calculateRecipeNutrition(
    {
      servings: recipe.servings,
      ingredients: recipe.ingredients.map(([ingredientId, quantity, unit, optional]) => ({ ingredientId, quantity, unit, optional: Boolean(optional) })),
    },
    byId,
  ).perServing
}

describe('catálogo de ingredientes', () => {
  it('tiene claves únicas y macros coherentes con las calorías', () => {
    expect(new Set(CATALOG_INGREDIENTS.map((i) => i.key)).size).toBe(CATALOG_INGREDIENTS.length)
    for (const entry of CATALOG_INGREDIENTS) {
      const n = catalogNutrition(entry)
      // Atwater con margen. Las tablas UE excluyen la fibra de los hidratos y las de EE. UU. la
      // incluyen; se acepta cualquiera de las dos convenciones.
      const euEstimate = n.protein * 4 + n.carbs * 4 + n.fat * 9 + n.fiber * 2
      const usEstimate = euEstimate - n.fiber * 4
      const tolerance = Math.max(40, n.calories * 0.2)
      const closest = Math.min(Math.abs(euEstimate - n.calories), Math.abs(usEstimate - n.calories))
      expect(closest, entry.key).toBeLessThanOrEqual(tolerance)
      expect(n.saturatedFat, entry.key).toBeLessThanOrEqual(n.fat)
      expect(n.sugars, entry.key).toBeLessThanOrEqual(n.carbs + 0.01)
      if (entry.unit === 'unit') expect(entry.gramsPerUnit, entry.key).toBeGreaterThan(0)
    }
  })
})

describe('recetario', () => {
  const toolKeys = new Set(buildSeedTools().map((tool) => tool.name))

  it('usa ingredientes y utensilios que existen, con textos en ambos idiomas', () => {
    expect(new Set(CATALOG_RECIPES.map((r) => r.key)).size).toBe(CATALOG_RECIPES.length)
    for (const recipe of CATALOG_RECIPES) {
      for (const [key] of recipe.ingredients) expect(CATALOG_INGREDIENTS_BY_KEY.has(key), `${recipe.key}: ${key}`).toBe(true)
      for (const tool of recipe.tools) expect(toolKeys.has(tool), `${recipe.key}: ${tool}`).toBe(true)
      expect(recipe.es.steps.length).toBe(recipe.en.steps.length)
      expect(recipe.tags.length).toBeGreaterThan(0)
    }
  })

  it('cubre todos los objetivos y momentos del día con variedad', () => {
    for (const tag of ['balanced', 'muscle_gain', 'weight_loss', 'vegetarian', 'vegan', 'cheat_day'] as const) {
      expect(CATALOG_RECIPES.filter((r) => r.tags.includes(tag)).length, tag).toBeGreaterThanOrEqual(6)
    }
    for (const category of ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drink'] as const) {
      expect(CATALOG_RECIPES.filter((r) => r.categories.includes(category)).length, category).toBeGreaterThanOrEqual(4)
    }
  })

  it('etiqueta como vegana o vegetariana solo lo que lo es', () => {
    for (const recipe of CATALOG_RECIPES) {
      const diets = recipe.ingredients.map(([key]) => CATALOG_INGREDIENTS_BY_KEY.get(key)!.diet)
      if (recipe.tags.includes('vegan')) expect(diets.every((d) => d === 'vegan'), recipe.key).toBe(true)
      if (recipe.tags.includes('vegetarian')) expect(diets.every((d) => d !== 'omnivore'), recipe.key).toBe(true)
      // Una receta vegana se etiqueta como vegana (no solo vegetariana) para que aparezca en ese filtro.
      if (diets.every((d) => d === 'vegan')) expect(recipe.tags.includes('vegan'), recipe.key).toBe(true)
    }
  })

  it('respeta los umbrales nutricionales de cada objetivo (por ración)', () => {
    for (const recipe of CATALOG_RECIPES) {
      const n = perServing(recipe.key)
      if (recipe.tags.includes('muscle_gain')) {
        expect(n.protein, `${recipe.key} proteína`).toBeGreaterThanOrEqual(25)
      }
      if (recipe.tags.includes('weight_loss')) {
        expect(n.calories, `${recipe.key} kcal`).toBeLessThanOrEqual(500)
      }
      if (recipe.tags.includes('cheat_day')) {
        expect(n.calories, `${recipe.key} kcal`).toBeGreaterThanOrEqual(450)
      }
      expect(n.calories, `${recipe.key} kcal plausibles`).toBeGreaterThan(80)
    }
  })
})

describe('vinculación de marcas al ingrediente genérico', () => {
  const cases: Array<[string, IngredientCategory, string | undefined]> = [
    ['Huevos camperos L Pazo', 'eggs', 'egg'],
    ['12 Huevos frescos clase M', 'eggs', 'egg'],
    ['Free range eggs', 'eggs', 'egg'],
    ['Oeufs bio', 'eggs', 'egg'],
    ['Huevos', 'other', 'egg'],
    ['Claras de huevo pasteurizadas', 'eggs', 'egg_white'],
    ['Macarrones Gallo', 'grains_pasta_rice', 'pasta'],
    ['Espaguetis integrales', 'grains_pasta_rice', 'wholewheat_pasta'],
    ['Aceite de oliva virgen extra Carbonell', 'sauces_oils', 'olive_oil'],
    ['Aceite de girasol', 'sauces_oils', undefined],
    ['Tomate frito Orlando', 'sauces_oils', 'fried_tomato'],
    ['Tomate triturado', 'canned', 'canned_tomato'],
    ['Leche semidesnatada Pascual', 'dairy', 'skimmed_milk'],
    ['Leche de coco', 'dairy', 'coconut_milk'],
    ['Bebida de avena sin azúcar', 'beverages', 'oat_drink'],
    ['Mantequilla de cacahuete', 'nuts_seeds', 'peanut_butter'],
    ['Atún claro en aceite', 'fish_seafood', 'canned_tuna'],
    ['Pechuga de pavo en lonchas', 'meat', 'turkey_slices'],
    ['Garbanzos cocidos Luengo', 'legumes', 'chickpeas'],
    ['Queso fresco batido 0% Hacendado', 'dairy', 'quark'],
    ['Nocilla original', 'snacks_sweets', 'hazelnut_spread'],
  ]
  it.each(cases)('%s → %s', (name, category, expected) => {
    expect(suggestGenericIngredient({ id: 'product', name, category }, catalog)?.seedKey).toBe(expected)
  })
})
