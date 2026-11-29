import Dexie, { type EntityTable } from 'dexie'
import type { Ingredient, KitchenTool, MealEntry, PantryItem, Recipe } from '../types'

export interface MetaEntry {
  key: string
  value: unknown
}

class RecipeMakerDB extends Dexie {
  ingredients!: EntityTable<Ingredient, 'id'>
  pantryItems!: EntityTable<PantryItem, 'id'>
  tools!: EntityTable<KitchenTool, 'id'>
  recipes!: EntityTable<Recipe, 'id'>
  meta!: EntityTable<MetaEntry, 'key'>
  mealEntries!: EntityTable<MealEntry, 'id'>

  constructor() {
    super('recipemaker')

    this.version(1).stores({
      ingredients: 'id, name, barcode, category, source',
      pantryItems: 'id, ingredientId',
      tools: 'id, name, category, owned',
      recipes: 'id, name, *categories, *toolIds',
      meta: 'key',
    })

    // v2: calendario de comidas para el panel de control y la planificación.
    this.version(2).stores({
      mealEntries: 'id, date, recipeId',
    })
  }
}

export const db = new RecipeMakerDB()
