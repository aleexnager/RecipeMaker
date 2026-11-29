import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { calculateRecipeNutrition } from '../../lib/nutrition'
import { buildPantryTotals, matchRecipe } from '../../lib/matching'
import { NutritionLabel } from '../../components/NutritionLabel'
import { RecipeThumb } from '../../components/RecipeThumb'
import { PlanMealSheet } from '../../components/plan/PlanMealSheet'
import { NumberStepper, SubHeader } from '../../components/ui'
import { btnAccent, iconBtn } from '../../components/uiClasses'
import { formatQuantity } from '../../lib/units'
import { formatLongDay, fromDateKey } from '../../lib/dates'
import { TOOL_CATEGORY_META } from '../../lib/toolMeta'
import { useI18n } from '../../lib/i18n/context'
import {
  ingredientDisplayName,
  recipeCategoryLabel,
  recipeDisplayDescription,
  recipeDisplayName,
  recipeDisplaySteps,
  toolLabel,
} from '../../lib/i18n/labels'
import {
  AlertCircleIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  PencilIcon,
  TrashIcon,
  XCircleIcon,
} from '../../components/icons'
import { totalTimeMinutes } from '../../types'
import { useCurrentUser } from '../../lib/currentUser'
import { addMissingToShoppingList, cookRecipe } from '../../lib/cooking'

export function RecipeDetailPage() {
  const { t, language } = useI18n()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [servingsOverride, setServingsOverride] = useState<number | null>(null)
  const [planOpen, setPlanOpen] = useState(false)
  const [plannedOn, setPlannedOn] = useState<string | null>(null)
  const [actionStatus, setActionStatus] = useState<string | null>(null)
  const currentUser = useCurrentUser()
  const recipe = useLiveQuery(() => (id ? db.recipes.get(id) : undefined), [id])
  const ingredients = useLiveQuery(() => db.ingredients.toArray(), [])
  const pantryItems = useLiveQuery(() => db.pantryItems.toArray(), [])
  const tools = useLiveQuery(() => db.tools.toArray(), [])

  const ingredientsById = useMemo(() => new Map(ingredients?.map((i) => [i.id, i]) ?? []), [ingredients])
  const toolsById = useMemo(() => new Map(tools?.map((t) => [t.id, t]) ?? []), [tools])
  const ownedToolIds = useMemo(() => new Set((tools ?? []).filter((t) => t.owned).map((t) => t.id)), [tools])

  // Un producto de marca cuenta como su ingrediente genérico (p.ej. cualquier caja de huevos es "huevo").
  const pantryTotals = useMemo(() => buildPantryTotals(pantryItems ?? [], ingredientsById), [pantryItems, ingredientsById])

  const match = useMemo(
    () => (recipe ? matchRecipe(recipe, pantryTotals, ownedToolIds, ingredientsById) : undefined),
    [recipe, pantryTotals, ownedToolIds, ingredientsById],
  )

  const effectiveServings = servingsOverride ?? recipe?.servings ?? 1

  const nutrition = useMemo(() => {
    if (!recipe) return undefined
    return calculateRecipeNutrition(recipe, ingredientsById, effectiveServings)
  }, [recipe, ingredientsById, effectiveServings])

  if (!recipe) {
    return (
      <div className="pt-4">
        <p className="text-zinc-500 dark:text-zinc-400">{t('recipeDetail.notFound')}</p>
        <Link to="/recipes" className="font-semibold text-brand-700 dark:text-brand-300">
          {t('recipeDetail.backToRecipes')}
        </Link>
      </div>
    )
  }

  const displaySteps = recipeDisplaySteps(recipe, language)
    .slice()
    .sort((a, b) => a.order - b.order)
  const description = recipeDisplayDescription(recipe, language)
  const name = recipeDisplayName(recipe, language)

  const addedBy = currentUser.name ?? t('shopping.someone')
  const nameOf = (ingredientId: string) => {
    const ingredient = ingredientsById.get(ingredientId)
    return ingredient ? ingredientDisplayName(ingredient, language) : t('pantry.deletedIngredient')
  }
  const missingIds = match ? [...match.missingIngredientIds, ...match.insufficientIngredientIds] : []

  async function handleCook() {
    const result = await cookRecipe(recipe!, effectiveServings, ingredientsById, nameOf, addedBy)
    setActionStatus(
      result.shortIngredientIds.length ? t('recipeDetail.cookShort', { count: result.shortIngredientIds.length }) : t('recipeDetail.cookDone'),
    )
  }

  async function handleAddMissing() {
    await addMissingToShoppingList(missingIds, nameOf, addedBy)
    setActionStatus(t('recipeDetail.addMissingDone'))
  }

  async function handleDelete() {
    if (!confirm(t('recipeDetail.confirmDelete', { name }))) return
    await db.transaction('rw', db.recipes, db.mealEntries, async () => {
      await db.mealEntries.where('recipeId').equals(recipe!.id).delete()
      await db.recipes.delete(recipe!.id)
    })
    navigate('/recipes')
  }

  const perServing = nutrition?.perServing

  return (
    <div className="mx-auto max-w-5xl pb-4">
      <SubHeader
        actions={
          <Link to={`/recipes/${recipe.id}/edit`} aria-label={t('recipeDetail.editAria')} className={iconBtn}>
            <PencilIcon className="h-[18px] w-[18px]" strokeWidth={2} />
          </Link>
        }
      />

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-10">
      <div>
      <section className="mb-5 flex items-start gap-4">
        <RecipeThumb recipe={recipe} size="lg" />
        <div className="min-w-0 flex-1 pt-1">
          <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.025em] text-zinc-900 dark:text-white">{name}</h1>
          {recipe.categories.length > 0 && (
            <p className="mt-1 text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              {recipe.categories.map((c) => recipeCategoryLabel(c, t)).join(' / ')}
            </p>
          )}
          {!!recipe.dietTags?.length && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recipe.dietTags.map((tag) => (
                <span key={tag} className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[12px] font-semibold text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
                  {t(`dietTag.${tag}`)}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {description && <p className="mb-4 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">{description}</p>}

      <div className="mb-4 flex flex-wrap gap-2 text-[13px] font-semibold">
        <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-zinc-600 shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:bg-surface-dark dark:text-zinc-300">
          <ClockIcon className="h-4 w-4" strokeWidth={2} />
          {t('recipeDetail.timeSummary', { total: totalTimeMinutes(recipe), prep: recipe.prepTimeMinutes, cook: recipe.cookTimeMinutes })}
        </span>
        {match?.canMakeNow ? (
          <span className="flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            <CheckCircleIcon className="h-4 w-4" strokeWidth={2} />
            {t('recipes.canMakeNow')}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <AlertCircleIcon className="h-4 w-4" strokeWidth={2} />
            {t('recipeDetail.missingStuff')}
          </span>
        )}
      </div>

      {perServing && (
        <section className="card mb-4 py-3.5 text-center">
          <div className="grid grid-cols-4 divide-x divide-black/[0.05] dark:divide-white/[0.06]">
            <MacroStat value={Math.round(perServing.calories)} label="kcal" />
            <MacroStat value={`${Math.round(perServing.protein)} g`} label={t('nutrition.protein')} color="var(--macro-protein)" />
            <MacroStat value={`${Math.round(perServing.carbs)} g`} label={t('nutrition.carbsShort')} color="var(--macro-carbs)" />
            <MacroStat value={`${Math.round(perServing.fat)} g`} label={t('nutrition.fat')} color="var(--macro-fat)" />
          </div>
          <p className="mt-2 text-[11.5px] text-zinc-400">{t('recipeDetail.perServingShort')}</p>
        </section>
      )}

      <button onClick={() => setPlanOpen(true)} className={`${btnAccent} mb-2 w-full md:w-auto md:px-8 lg:w-full`}>
        <CalendarIcon className="h-5 w-5" />
        {t('plan.addToPlan')}
      </button>
      {plannedOn && (
        <p className="mb-2 animate-rise text-center text-[13px] font-medium text-brand-700 dark:text-brand-300">
          {t('plan.addedOn', { date: formatLongDay(fromDateKey(plannedOn), language) })}{' '}
          <Link to="/" className="underline underline-offset-2">
            {t('plan.seeDashboard')}
          </Link>
        </p>
      )}

      <div className="card mt-3 divide-y divide-black/[0.05] overflow-hidden dark:divide-white/[0.06]">
        <button onClick={handleCook} className="tap block w-full px-4 py-3 text-left text-[15px] font-semibold text-brand-700 dark:text-brand-300">
          {t('recipeDetail.cook')}
        </button>
        {missingIds.length > 0 && (
          <button onClick={handleAddMissing} className="tap block w-full px-4 py-3 text-left text-[15px] font-semibold text-brand-700 dark:text-brand-300">
            {t('recipeDetail.addMissing')}
          </button>
        )}
        {actionStatus && (
          <p role="status" className="bg-brand-50 px-4 py-2.5 text-[13.5px] font-medium text-brand-800 dark:bg-brand-900/30 dark:text-brand-200">
            {actionStatus}
          </p>
        )}
      </div>

      <section className="mb-6 mt-6">
        <div className="mb-2.5 flex items-center justify-between px-1">
          <h2 className="text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">{t('recipeDetail.ingredientsHeading')}</h2>
          <NumberStepper
            value={effectiveServings}
            min={1}
            onChange={setServingsOverride}
            format={(v) => t('recipeDetail.servingsCount', { count: v })}
            ariaLess={t('recipeDetail.lessServingsAria')}
            ariaMore={t('recipeDetail.moreServingsAria')}
          />
        </div>
        <ul className="card divide-y divide-black/[0.05] overflow-hidden dark:divide-white/[0.06]">
          {recipe.ingredients.map((ri) => {
            const ingredient = ingredientsById.get(ri.ingredientId)
            const scale = effectiveServings / recipe.servings
            const missing = match?.missingIngredientIds.includes(ri.ingredientId)
            const insufficient = match?.insufficientIngredientIds.includes(ri.ingredientId)
            return (
              <li key={ri.ingredientId} className="flex items-center gap-3 px-4 py-3 text-[15px]">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {ri.optional ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  ) : missing ? (
                    <XCircleIcon className="h-5 w-5 text-red-500" strokeWidth={2} aria-label={t('recipeDetail.missingFromPantryAria')} />
                  ) : insufficient ? (
                    <AlertCircleIcon className="h-5 w-5 text-amber-500" strokeWidth={2} aria-label={t('recipeDetail.insufficientAria')} />
                  ) : (
                    <CheckIcon className="h-5 w-5 text-brand-600" strokeWidth={2.5} />
                  )}
                </span>
                <span className="min-w-0 flex-1 text-zinc-800 dark:text-zinc-100">
                  {ingredient ? ingredientDisplayName(ingredient, language) : t('pantry.deletedIngredient')}
                  {ri.optional && <span className="ml-1 text-[13px] text-zinc-400">{t('recipeDetail.optional')}</span>}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-zinc-500 dark:text-zinc-400">
                  {formatQuantity(ri.quantity * scale, ri.unit, t)}
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      {recipe.toolIds.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-2.5 px-1 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">{t('recipeDetail.toolsHeading')}</h2>
          <div className="flex flex-wrap gap-2">
            {recipe.toolIds.map((toolId) => {
              const tool = toolsById.get(toolId)
              const owned = ownedToolIds.has(toolId)
              const meta = tool ? TOOL_CATEGORY_META[tool.category] : undefined
              const Icon = meta?.icon
              return (
                <span
                  key={toolId}
                  className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-[13.5px] font-semibold ${
                    owned
                      ? 'bg-white text-zinc-800 shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:bg-surface-dark dark:text-zinc-100'
                      : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200'
                  }`}
                >
                  {Icon && (
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full ${meta.tint}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  )}
                  {tool ? toolLabel(tool, t) : t('recipeDetail.deletedTool')}
                  {!owned && <span className="text-[11.5px] font-medium opacity-80">{t('tools.notOwned')}</span>}
                </span>
              )
            })}
          </div>
        </section>
      )}

      </div>

      <div>
      <section className="mb-6 lg:mt-1">
        <h2 className="mb-2.5 px-1 text-[17px] font-bold tracking-tight text-zinc-900 dark:text-white">{t('recipeDetail.stepsHeading')}</h2>
        <ol className="space-y-2.5">
          {displaySteps.map((step, index) => (
            <li key={step.order} className="card flex gap-3.5 p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[13px] font-bold text-white dark:bg-white dark:text-zinc-900">
                {index + 1}
              </span>
              <p className="pt-0.5 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-200">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {nutrition && (
        <details className="group card @container mb-6 overflow-hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[15px] font-bold text-zinc-900 dark:text-white">
            {t('recipeDetail.nutritionDetails')}
            <ChevronDownIcon className="h-4.5 w-4.5 text-zinc-400 transition-transform group-open:rotate-180" strokeWidth={2.25} />
          </summary>
          <div className="grid grid-cols-1 gap-3 border-t hairline p-3 @lg:grid-cols-2">
            <NutritionLabel facts={nutrition.perServing} title={t('recipeDetail.perServingTitle', { servings: effectiveServings })} />
            <NutritionLabel facts={nutrition.total} title={t('recipeDetail.totalTitle')} />
          </div>
        </details>
      )}

      <button onClick={handleDelete} className="tap mx-auto flex items-center gap-1.5 py-2 text-[14px] font-semibold text-red-500">
        <TrashIcon className="h-4 w-4" strokeWidth={2} />
        {t('recipeDetail.deleteButton')}
      </button>

      </div>
      </div>

      {planOpen && (
        <PlanMealSheet
          open
          recipe={recipe}
          defaultServings={effectiveServings}
          onClose={() => setPlanOpen(false)}
          onSaved={(dateKey) => {
            setPlanOpen(false)
            setPlannedOn(dateKey)
          }}
        />
      )}
    </div>
  )
}

function MacroStat({ value, label, color }: { value: string | number; label: string; color?: string }) {
  return (
    <div className="px-1">
      <p className="text-[17px] font-extrabold tabular-nums text-zinc-900 dark:text-white">{value}</p>
      <p className="mt-0.5 flex items-center justify-center gap-1 truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        {color && <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />}
        {label}
      </p>
    </div>
  )
}
