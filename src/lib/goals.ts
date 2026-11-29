import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { DEFAULT_GOALS, type NutritionGoals } from '../types'

const GOALS_KEY = 'nutritionGoals'

/** Objetivos diarios guardados en `meta`; si no existen, se usan los valores por defecto. */
export function useGoals(): NutritionGoals {
  const entry = useLiveQuery(() => db.meta.get(GOALS_KEY), [])
  return { ...DEFAULT_GOALS, ...((entry?.value as Partial<NutritionGoals> | undefined) ?? {}) }
}

export async function saveGoals(goals: NutritionGoals): Promise<void> {
  await db.meta.put({ key: GOALS_KEY, value: goals })
}
