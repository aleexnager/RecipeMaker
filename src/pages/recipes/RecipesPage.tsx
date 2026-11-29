import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { matchAndFilterRecipes, type RecipeMatch } from '../../lib/matching'
import { buildPerServingIndex } from '../../lib/mealPlan'
import { CheckCircleIcon, ClockIcon, FlameIcon, PlusIcon, SearchIcon, SettingsIcon } from '../../components/icons'
import { RecipeThumb } from '../../components/RecipeThumb'
import { PageHeader, Sheet } from '../../components/ui'
import { btnPrimary, chipClass } from '../../components/uiClasses'
import { useI18n } from '../../lib/i18n/context'
import { recipeCategoryLabel, recipeDisplayDescription, recipeDisplayName } from '../../lib/i18n/labels'
import { DIET_TAGS, RECIPE_CATEGORIES, type DietTag, type NutritionFacts, type RecipeCategoryTag } from '../../types'
import { recipeFitsDiet } from '../../lib/recipeFit'
import { usePersonId } from '../../lib/currentUser'
import { useProfile } from '../../lib/health'

const TIME_OPTIONS = [undefined, 15, 30, 45, 60] as const

export function RecipesPage() {
  const { t, language } = useI18n()
  const recipes = useLiveQuery(() => db.recipes.toArray(), [])
  const pantryItems = useLiveQuery(() => db.pantryItems.toArray(), [])
  const tools = useLiveQuery(() => db.tools.toArray(), [])
  const ingredients = useLiveQuery(() => db.ingredients.toArray(), [])

  const [search, setSearch] = useState('')
  const [maxTime, setMaxTime] = useState<number | undefined>(undefined)
  const [onlyMakeableNow, setOnlyMakeableNow] = useState(false)
  const [requireOwnedTools, setRequireOwnedTools] = useState(false)
  const [activeCategories, setActiveCategories] = useState<RecipeCategoryTag[]>([])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [activeDietTags, setActiveDietTags] = useState<DietTag[]>([])
  const [onlyMyDiet, setOnlyMyDiet] = useState(true)
  const profile = useProfile(usePersonId())
  const dietPreference = profile?.dietPreference ?? 'omnivore'

  const ownedToolIds = useMemo(() => new Set((tools ?? []).filter((tool) => tool.owned).map((tool) => tool.id)), [tools])

  const ingredientsById = useMemo(() => new Map((ingredients ?? []).map((i) => [i.id, i])), [ingredients])
  const perServing = useMemo(() => buildPerServingIndex(recipes ?? [], ingredientsById), [recipes, ingredientsById])

  const allMatches = useMemo(() => {
    if (!recipes || !pantryItems || !ingredients) return []
    return matchAndFilterRecipes(recipes, pantryItems, ingredientsById, ownedToolIds, {
      maxTotalTimeMinutes: maxTime,
      onlyMakeableNow,
      requireOwnedTools,
      categories: activeCategories,
      searchText: search,
      language,
    })
  }, [recipes, pantryItems, ingredients, ingredientsById, ownedToolIds, maxTime, onlyMakeableNow, requireOwnedTools, activeCategories, search, language])

  // Objetivo/dieta: "según mi dieta" usa el perfil; las etiquetas filtran por objetivo (vegana cuenta como vegetariana).
  const matches = useMemo(
    () =>
      allMatches.filter(({ recipe }) => {
        if (onlyMyDiet && !recipeFitsDiet(recipe, dietPreference, ingredientsById)) return false
        if (activeDietTags.length === 0) return true
        const tags = recipe.dietTags ?? []
        return activeDietTags.some((tag) => tags.includes(tag) || (tag === 'vegetarian' && tags.includes('vegan')))
      }),
    [allMatches, onlyMyDiet, dietPreference, ingredientsById, activeDietTags],
  )

  function toggleDietTag(tag: DietTag) {
    setActiveDietTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]))
  }

  function toggleCategory(category: RecipeCategoryTag) {
    setActiveCategories((prev) => (prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]))
  }

  const advancedCount = (maxTime !== undefined ? 1 : 0) + (requireOwnedTools ? 1 : 0) + activeCategories.length + activeDietTags.length

  function resetFilters() {
    setMaxTime(undefined)
    setRequireOwnedTools(false)
    setActiveCategories([])
    setActiveDietTags([])
  }

  return (
    <div>
      <PageHeader
        title={t('nav.recipes')}
        subtitle={t('recipes.count', { count: recipes?.length ?? 0 })}
        action={
          <Link to="/recipes/new" className={`${btnPrimary} px-4 py-2.5 text-[14px]`}>
            <PlusIcon className="h-4.5 w-4.5" strokeWidth={2.25} />
            {t('recipes.new')}
          </Link>
        }
      />

      <div className="relative mb-3 md:max-w-md">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-zinc-400" strokeWidth={2} />
        <input
          type="text"
          placeholder={t('recipes.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field rounded-full py-3 pl-11"
        />
      </div>

      <div className="no-scrollbar bleed mb-5 flex gap-2 overflow-x-auto pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        <button onClick={() => setFiltersOpen(true)} className={chipClass(advancedCount > 0)}>
          <SettingsIcon className="h-4 w-4" />
          {t('recipes.filters')}
          {advancedCount > 0 && (
            <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] text-white">
              {advancedCount}
            </span>
          )}
        </button>
        <button onClick={() => setOnlyMakeableNow((v) => !v)} className={chipClass(onlyMakeableNow)}>
          <CheckCircleIcon className="h-4 w-4" />
          {t('recipes.filterMakeable')}
        </button>
        {dietPreference !== 'omnivore' && (
          <button onClick={() => setOnlyMyDiet((v) => !v)} className={chipClass(onlyMyDiet)}>
            {t('recipes.fitsDiet')} · {t(`profile.diet.${dietPreference}`)}
          </button>
        )}
        {DIET_TAGS.map((tag) => (
          <button key={tag} onClick={() => toggleDietTag(tag)} className={chipClass(activeDietTags.includes(tag))}>
            {t(`dietTag.${tag}`)}
          </button>
        ))}
        {RECIPE_CATEGORIES.slice(0, 4).map((category) => (
          <button key={category} onClick={() => toggleCategory(category)} className={chipClass(activeCategories.includes(category))}>
            {recipeCategoryLabel(category, t)}
          </button>
        ))}
      </div>

      {matches.length === 0 ? (
        <p className="mt-10 text-center text-zinc-500 dark:text-zinc-400">{t('recipes.empty')}</p>
      ) : (
        <ul className="grid gap-2.5 pb-2 md:grid-cols-2 xl:grid-cols-3">
          {matches.map((match) => (
            <RecipeCard key={match.recipe.id} match={match} perServing={perServing.get(match.recipe.id)} />
          ))}
        </ul>
      )}

      <Sheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title={t('recipes.filters')}
        footer={
          <div className="mb-1 flex gap-2.5">
            <button onClick={resetFilters} className="tap rounded-full px-4 py-3.5 text-[15px] font-semibold text-zinc-500">
              {t('recipes.resetFilters')}
            </button>
            <button onClick={() => setFiltersOpen(false)} className={`${btnPrimary} flex-1`}>
              {t('recipes.showResults', { count: matches.length })}
            </button>
          </div>
        }
      >
        <p className="eyebrow mb-2.5 px-1">{t('recipes.timeHeading')}</p>
        <div className="mb-6 flex flex-wrap gap-2">
          {TIME_OPTIONS.map((minutes) => (
            <button key={minutes ?? 'any'} onClick={() => setMaxTime(minutes)} className={chipClass(maxTime === minutes)}>
              {minutes === undefined ? t('recipes.timeAny') : t('recipes.timeUpTo', { minutes })}
            </button>
          ))}
        </div>
        <p className="eyebrow mb-2.5 px-1">{t('recipes.kitchenHeading')}</p>
        <div className="mb-6 flex flex-wrap gap-2">
          <button onClick={() => setOnlyMakeableNow((v) => !v)} className={chipClass(onlyMakeableNow)}>
            {t('recipes.filterMakeable')}
          </button>
          <button onClick={() => setRequireOwnedTools((v) => !v)} className={chipClass(requireOwnedTools)}>
            {t('recipes.filterOwnedTools')}
          </button>
        </div>
        <p className="eyebrow mb-2.5 px-1">{t('recipes.goalsHeading')}</p>
        <div className="mb-6 flex flex-wrap gap-2">
          {DIET_TAGS.map((tag) => (
            <button key={tag} onClick={() => toggleDietTag(tag)} className={chipClass(activeDietTags.includes(tag))}>
              {t(`dietTag.${tag}`)}
            </button>
          ))}
        </div>
        <p className="eyebrow mb-2.5 px-1">{t('editor.categoriesHeading')}</p>
        <div className="flex flex-wrap gap-2">
          {RECIPE_CATEGORIES.map((category) => (
            <button key={category} onClick={() => toggleCategory(category)} className={chipClass(activeCategories.includes(category))}>
              {recipeCategoryLabel(category, t)}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  )
}

function RecipeCard({ match, perServing }: { match: RecipeMatch; perServing?: NutritionFacts }) {
  const { t, language } = useI18n()
  const { recipe } = match
  const missingCount = match.missingIngredientIds.length + match.insufficientIngredientIds.length
  const description = recipeDisplayDescription(recipe, language)

  return (
    <li>
      <Link to={`/recipes/${recipe.id}`} className="tap card flex gap-3.5 p-3">
        <RecipeThumb recipe={recipe} />
        <div className="min-w-0 flex-1 py-0.5">
          <h3 className="truncate text-[15.5px] font-bold tracking-tight text-zinc-900 dark:text-white">
            {recipeDisplayName(recipe, language)}
          </h3>
          {description && <p className="mt-0.5 line-clamp-1 text-[13px] text-zinc-500 dark:text-zinc-400">{description}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <ClockIcon className="h-3.5 w-3.5" strokeWidth={2} />
              {t('recipes.minutes', { minutes: match.totalTimeMinutes })}
            </span>
            {perServing && (
              <span className="flex items-center gap-1">
                <FlameIcon className="h-3.5 w-3.5" strokeWidth={2} />
                {t('plan.kcalPerServing', { kcal: Math.round(perServing.calories) })} · {Math.round(perServing.protein)} g prot.
              </span>
            )}
            {match.canMakeNow ? (
              <span className="flex items-center gap-1 text-brand-700 dark:text-brand-300">
                <CheckCircleIcon className="h-3.5 w-3.5" strokeWidth={2.25} />
                {t('recipes.canMakeNow')}
              </span>
            ) : (
              <span className="text-amber-700 dark:text-amber-300">
                {missingCount > 0 ? t('recipes.missingIngredients', { count: missingCount }) : t('recipes.missingTool')}
              </span>
            )}
          </div>
        </div>
      </Link>
    </li>
  )
}
