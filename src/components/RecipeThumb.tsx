import type { Recipe, RecipeCategoryTag } from '../types'
import { recipeDisplayName } from '../lib/i18n/labels'
import { useI18n } from '../lib/i18n/context'

/** Tono suave por categoría principal: da color a las listas sin necesidad de fotos. */
const TINTS: Record<RecipeCategoryTag | 'default', string> = {
  breakfast: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200',
  brunch: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-200',
  lunch: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200',
  dinner: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200',
  appetizer: 'bg-lime-100 text-lime-700 dark:bg-lime-500/20 dark:text-lime-200',
  dessert: 'bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-200',
  snack: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-200',
  drink: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200',
  default: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
}

function recipeTint(recipe: Pick<Recipe, 'categories'>): string {
  return TINTS[recipe.categories[0] ?? 'default']
}

export function RecipeThumb({ recipe, size = 'md' }: { recipe: Recipe; size?: 'sm' | 'md' | 'lg' }) {
  const { language } = useI18n()
  const name = recipeDisplayName(recipe, language)
  const initial = name.trim().charAt(0).toUpperCase() || '·'
  const dims = { sm: 'h-10 w-10 rounded-xl text-[16px]', md: 'h-16 w-16 rounded-[18px] text-[24px]', lg: 'h-20 w-20 rounded-[22px] text-[32px]' }[size]

  if (recipe.imageUrl) {
    return <img src={recipe.imageUrl} alt="" className={`${dims} shrink-0 object-cover`} />
  }
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center font-extrabold ${dims} ${recipeTint(recipe)}`}>
      {initial}
    </span>
  )
}
