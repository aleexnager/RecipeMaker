import { useMemo, useState } from 'react'
import { useI18n } from '../../lib/i18n/context'
import { recipeDisplayName } from '../../lib/i18n/labels'
import type { NutritionFacts, Recipe } from '../../types'
import { Sheet } from '../ui'
import { SearchIcon } from '../icons'
import { RecipeThumb } from '../RecipeThumb'

/** Lista buscable de recetas para añadir a una franja del calendario. */
export function RecipePickerSheet({
  open,
  title,
  recipes,
  perServing,
  onPick,
  onClose,
}: {
  open: boolean
  title: string
  recipes: Recipe[]
  perServing: Map<string, NutritionFacts>
  onPick: (recipe: Recipe) => void
  onClose: () => void
}) {
  const { t, language } = useI18n()
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    const list = recipes.map((recipe) => ({ recipe, name: recipeDisplayName(recipe, language) }))
    list.sort((a, b) => a.name.localeCompare(b.name))
    return needle ? list.filter((item) => item.name.toLowerCase().includes(needle)) : list
  }, [recipes, search, language])

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="relative mb-3">
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" strokeWidth={2} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('recipes.searchPlaceholder')}
          className="field pl-10"
        />
      </div>
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">{t('plan.noRecipes')}</p>
      ) : (
        <ul className="card divide-y divide-black/[0.05] overflow-hidden dark:divide-white/[0.06]">
          {filtered.map(({ recipe, name }) => (
            <li key={recipe.id}>
              <button
                onClick={() => {
                  onPick(recipe)
                  setSearch('')
                }}
                className="tap flex w-full items-center gap-3 px-3.5 py-3 text-left hover:bg-zinc-900/[0.02] dark:hover:bg-white/[0.03]"
              >
                <RecipeThumb recipe={recipe} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-zinc-900 dark:text-white">{name}</span>
                  <span className="text-[12.5px] text-zinc-500 dark:text-zinc-400">
                    {t('plan.kcalPerServing', { kcal: Math.round(perServing.get(recipe.id)?.calories ?? 0) })}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  )
}
