import Dexie, { type EntityTable } from 'dexie'
import type { Ingredient, KitchenTool, MealEntry, PantryItem, Recipe, ShoppingItem } from '../types'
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
  meta!: EntityTable<MetaEntry, 'key'>
  mealEntries!: EntityTable<MealEntry, 'id'>
  shoppingItems!: EntityTable<ShoppingItem, 'id'>
  profiles!: EntityTable<Profile, 'id'>
  diaryEntries!: EntityTable<DiaryEntry, 'id'>
  exerciseEntries!: EntityTable<ExerciseEntry, 'id'>
  weightEntries!: EntityTable<WeightEntry, 'id'>
  waterLogs!: EntityTable<WaterLog, 'id'>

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

    // v3: lista de la compra y vínculo producto → ingrediente genérico.
    this.version(3).stores({
      ingredients: 'id, name, barcode, category, source, genericId',
      shoppingItems: 'id, ingredientId, checked, addedAt',
    })

    // v4: seguimiento de salud: perfil y diario (alimentos sueltos, ejercicio, peso y agua) por persona.
    // Las recetas comidas se registran en `mealEntries`, compartido con el calendario del panel.
    this.version(4).stores({
      profiles: 'id',
      diaryEntries: 'id, [person+date], person, date',
      exerciseEntries: 'id, [person+date], person',
      weightEntries: 'id, [person+date], person',
      waterLogs: 'id, person',
    })
  }
}

export const db = new RecipeMakerDB()
