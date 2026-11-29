import type { DietPreference, GoalType } from './goals'
import type { RecipeMatch } from './matching'
import type { MealSlot } from '../types/health'
import type { DietTag, Ingredient, NutritionFacts, Recipe, RecipeCategoryTag } from '../types'

type Diet = NonNullable<Ingredient['diet']>

/** Dieta de un ingrediente: la del catálogo (o la de su genérico) o, si no, deducida de la categoría. */
function ingredientDiet(ingredient: Ingredient | undefined, ingredientsById: Map<string, Ingredient>): Diet {
  if (!ingredient) return 'omnivore'
  const generic = ingredient.genericId ? ingredientsById.get(ingredient.genericId) : undefined
  const known = ingredient.diet ?? generic?.diet
  if (known) return known
  const category = generic?.category ?? ingredient.category
  if (category === 'meat' || category === 'fish_seafood') return 'omnivore'
  if (category === 'eggs' || category === 'dairy') return 'vegetarian'
  // Productos sin categoría clara: no se puede garantizar que sean veganos.
  return category === 'other' || category === 'snacks_sweets' || category === 'frozen' ? 'vegetarian' : 'vegan'
}

/**
 * ¿Encaja la receta en la dieta de la persona? Las recetas del catálogo traen la etiqueta; para las
 * creadas por el usuario se deduce de sus ingredientes (los opcionales no cuentan).
 */
export function recipeFitsDiet(recipe: Recipe, preference: DietPreference, ingredientsById: Map<string, Ingredient>): boolean {
  if (preference === 'omnivore') return true
  if (recipe.dietTags?.length) {
    return preference === 'vegan' ? recipe.dietTags.includes('vegan') : recipe.dietTags.includes('vegan') || recipe.dietTags.includes('vegetarian')
  }
  return recipe.ingredients
    .filter((ri) => !ri.optional)
    .every((ri) => {
      const diet = ingredientDiet(ingredientsById.get(ri.ingredientId), ingredientsById)
      return preference === 'vegan' ? diet === 'vegan' : diet !== 'omnivore'
    })
}

const GOAL_TAG: Record<GoalType, DietTag> = { lose: 'weight_loss', maintain: 'balanced', gain: 'muscle_gain' }

const MEAL_CATEGORIES: Record<MealSlot, RecipeCategoryTag[]> = {
  breakfast: ['breakfast', 'brunch'],
  lunch: ['lunch', 'brunch'],
  dinner: ['dinner'],
  snack: ['snack', 'dessert', 'drink', 'appetizer'],
}

/** Comida que toca según la hora del día. */
export function currentMealSlot(date = new Date()): MealSlot {
  const hour = date.getHours()
  if (hour < 11) return 'breakfast'
  if (hour < 16) return 'lunch'
  if (hour < 19) return 'snack'
  return 'dinner'
}

export interface RecipeIdea {
  match: RecipeMatch
  perServing: NutritionFacts
}

/**
 * Sugiere recetas para lo que queda del día (al estilo del planificador de Fitia, pero a partir de
 * lo que ya tienes): que quepan en las calorías restantes, de tu dieta, priorizando las de tu
 * objetivo, las de la comida que toca y las que puedes cocinar ya con la despensa.
 */
export function suggestRecipes(
  candidates: Array<{ match: RecipeMatch; perServing: NutritionFacts }>,
  options: {
    remainingCalories: number
    remainingProtein: number
    goal: GoalType
    diet: DietPreference
    meal: MealSlot
    ingredientsById: Map<string, Ingredient>
    limit?: number
  },
): RecipeIdea[] {
  const { remainingCalories, remainingProtein, goal, diet, meal, ingredientsById, limit = 3 } = options
  if (remainingCalories < 120) return []
  const goalTag = GOAL_TAG[goal]
  const mealCategories = MEAL_CATEGORIES[meal]

  return candidates
    .filter(({ match, perServing }) => {
      const tags = match.recipe.dietTags ?? []
      return (
        !tags.includes('cheat_day') &&
        perServing.calories > 0 &&
        perServing.calories <= remainingCalories * 1.1 &&
        recipeFitsDiet(match.recipe, diet, ingredientsById)
      )
    })
    .map((candidate) => {
      const { match, perServing } = candidate
      const tags = match.recipe.dietTags ?? []
      let score = 0
      if (match.canMakeNow) score += 40
      else score -= (match.missingIngredientIds.length + match.insufficientIngredientIds.length) * 6
      if (tags.includes(goalTag)) score += 20
      if (match.recipe.categories.some((c) => mealCategories.includes(c))) score += 15
      // Cuanto mejor aprovecha lo que queda (sin pasarse), mejor; y premia cubrir la proteína pendiente.
      score += 15 * Math.min(1, perServing.calories / remainingCalories)
      if (remainingProtein > 0) score += 10 * Math.min(1, perServing.protein / remainingProtein)
      return { ...candidate, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
