import Dexie, { type EntityTable } from 'dexie'
import type { Ingredient, KitchenTool, PantryItem, Recipe, ShoppingItem } from '../types'
import type { DiaryEntry, ExerciseEntry, WaterLog, WeightEntry } from '../types/health'
import type { Profile } from '../lib/goals'

export interface MetaEntry {
  key: string
  value: unknown
}

class RecipeMakerDB extends Dexie {
  ingredients!: EntityTable<Ingredient, 'id'>
  pantryItems!: EntityTable<PantryItem, 'id'>
  tools!: EntityTable<KitchenTool, 'id'>
  recipes!: EntityTable<Recipe, 'id'>
  shoppingItems!: EntityTable<ShoppingItem, 'id'>
  profiles!: EntityTable<Profile, 'id'>
  diaryEntries!: EntityTable<DiaryEntry, 'id'>
  exerciseEntries!: EntityTable<ExerciseEntry, 'id'>
  weightEntries!: EntityTable<WeightEntry, 'id'>
  waterLogs!: EntityTable<WaterLog, 'id'>
  meta!: EntityTable<MetaEntry, 'key'>

  constructor() {
    super('recipemaker')

    this.version(1).stores({
      ingredients: 'id, name, barcode, category, source',
      pantryItems: 'id, ingredientId',
      tools: 'id, name, category, owned',
      recipes: 'id, name, *categories, *toolIds',
      meta: 'key',
    })

    this.version(2).stores({
      ingredients: 'id, name, barcode, category, source, genericId',
      shoppingItems: 'id, ingredientId, checked, addedAt',
    })

    // Seguimiento de salud: perfil y diario por persona.
    this.version(3).stores({
      profiles: 'id',
      diaryEntries: 'id, [person+date], person, date',
      exerciseEntries: 'id, [person+date], person',
      weightEntries: 'id, [person+date], person',
      waterLogs: 'id, person',
    })
  }
}

export const db = new RecipeMakerDB()
