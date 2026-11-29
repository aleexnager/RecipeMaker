import { CATALOG_INGREDIENTS } from '../../db/catalog/ingredients'
import { CATALOG_RECIPES } from '../../db/catalog/recipes'
import type { Language } from './types'

export interface SeedIngredientTranslation {
  name: string
}

export interface SeedRecipeTranslation {
  name: string
  description: string
  steps: string[]
}

/** Traducciones del catálogo de ingredientes de ejemplo (ver src/db/catalog), por `seedKey`. */
export const seedIngredientTranslations: Record<Language, Record<string, SeedIngredientTranslation>> = {
  es: Object.fromEntries(CATALOG_INGREDIENTS.map((entry) => [entry.key, { name: entry.es }])),
  en: Object.fromEntries(CATALOG_INGREDIENTS.map((entry) => [entry.key, { name: entry.en }])),
}

/** Traducciones de las recetas de ejemplo (ver src/db/catalog), por `seedKey`. */
export const seedRecipeTranslations: Record<Language, Record<string, SeedRecipeTranslation>> = {
  es: Object.fromEntries(CATALOG_RECIPES.map((recipe) => [recipe.key, recipe.es])),
  en: Object.fromEntries(CATALOG_RECIPES.map((recipe) => [recipe.key, recipe.en])),
}
