import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { newId } from '../../lib/id'
import { suggestToolIds } from '../../lib/toolMeta'
import { NutritionFieldsEditor } from '../../components/NutritionFieldsEditor'
import { ToolPicker } from '../../components/tools/ToolPicker'
import { NumberStepper, StepProgress, SubHeader } from '../../components/ui'
import { btnPrimary, btnSecondary, chipClass } from '../../components/uiClasses'
import { useI18n } from '../../lib/i18n/context'
import type { TFunction } from '../../lib/i18n/context'
import { categoryLabel, ingredientDisplayName, ingredientSearchText, recipeCategoryLabel, toolLabel } from '../../lib/i18n/labels'
import { ChevronDownIcon, ChevronRightIcon, ChevronUpIcon, CloseIcon, PlusIcon } from '../../components/icons'
import {
  EMPTY_NUTRITION,
  DIET_TAGS,
  INGREDIENT_CATEGORIES,
  RECIPE_CATEGORIES,
  type DietTag,
  type Ingredient,
  type IngredientCategory,
  type Recipe,
  type RecipeCategoryTag,
  type RecipeIngredient,
  type Unit,
} from '../../types'

interface DraftStep {
  key: string
  text: string
}

const STEPS = ['basics', 'ingredients', 'steps', 'tools', 'review'] as const
type EditorStep = (typeof STEPS)[number]

/**
 * Editor de recetas guiado en cinco pasos (datos básicos, ingredientes, pasos, utensilios y
 * revisión) para que crear una receta no sea un formulario interminable.
 */
export function RecipeEditorPage() {
  const { t, language } = useI18n()
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id)
  const navigate = useNavigate()

  const existingRecipe = useLiveQuery(() => (id ? db.recipes.get(id) : undefined), [id])
  const ingredients = useLiveQuery(() => db.ingredients.orderBy('name').toArray(), [])
  const tools = useLiveQuery(() => db.tools.toArray(), [])
  const ingredientsById = useMemo(() => new Map(ingredients?.map((i) => [i.id, i]) ?? []), [ingredients])

  const [stepIndex, setStepIndex] = useState(0)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [servings, setServings] = useState(2)
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(10)
  const [cookTimeMinutes, setCookTimeMinutes] = useState(20)
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>([])
  const [steps, setSteps] = useState<DraftStep[]>([{ key: newId(), text: '' }])
  const [toolIds, setToolIds] = useState<string[]>([])
  const [categories, setCategories] = useState<RecipeCategoryTag[]>([])
  const [dietTags, setDietTags] = useState<DietTag[]>([])
  const [loadedFromExisting, setLoadedFromExisting] = useState(!isEditing)

  useEffect(() => {
    if (existingRecipe && !loadedFromExisting) {
      // Sincroniza el formulario, una única vez, con la receta cargada de forma asíncrona desde IndexedDB.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(existingRecipe.name)
      setDescription(existingRecipe.description ?? '')
      setServings(existingRecipe.servings)
      setPrepTimeMinutes(existingRecipe.prepTimeMinutes)
      setCookTimeMinutes(existingRecipe.cookTimeMinutes)
      setRecipeIngredients(existingRecipe.ingredients)
      setSteps(
        existingRecipe.steps
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((s) => ({ key: newId(), text: s.text })),
      )
      setToolIds(existingRecipe.toolIds)
      setCategories(existingRecipe.categories)
      setDietTags(existingRecipe.dietTags ?? [])
      setLoadedFromExisting(true)
    }
  }, [existingRecipe, loadedFromExisting])

  const suggestedToolIds = useMemo(
    () => suggestToolIds([name, description, ...steps.map((s) => s.text)].join(' '), tools ?? []),
    [name, description, steps, tools],
  )

  function addIngredient(ingredient: Ingredient) {
    setRecipeIngredients((prev) =>
      prev.some((ri) => ri.ingredientId === ingredient.id)
        ? prev
        : [...prev, { ingredientId: ingredient.id, quantity: ingredient.defaultUnit === 'unit' ? 1 : 100, unit: ingredient.defaultUnit, optional: false }],
    )
  }

  function updateIngredientRow(index: number, patch: Partial<RecipeIngredient>) {
    setRecipeIngredients((prev) => prev.map((ri, i) => (i === index ? { ...ri, ...patch } : ri)))
  }

  function removeIngredientRow(index: number) {
    setRecipeIngredients((prev) => prev.filter((_, i) => i !== index))
  }

  function updateStep(key: string, text: string) {
    setSteps((prev) => prev.map((s) => (s.key === key ? { ...s, text } : s)))
  }

  function moveStep(index: number, direction: -1 | 1) {
    setSteps((prev) => {
      const next = prev.slice()
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  function toggleTool(toolId: string) {
    setToolIds((prev) => (prev.includes(toolId) ? prev.filter((x) => x !== toolId) : [...prev, toolId]))
  }

  function toggleDietTag(tag: DietTag) {
    setDietTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  function toggleCategory(category: RecipeCategoryTag) {
    setCategories((prev) => (prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]))
  }

  const stepValid: Record<EditorStep, boolean> = {
    basics: name.trim().length > 0,
    ingredients: recipeIngredients.length > 0,
    steps: steps.some((s) => s.text.trim()),
    tools: true,
    review: true,
  }
  const canSave = stepValid.basics && stepValid.ingredients && stepValid.steps
  const current = STEPS[stepIndex]

  async function handleSave() {
    if (!canSave) return

    const recipe: Recipe = {
      id: id ?? newId(),
      name: name.trim(),
      description: description.trim() || undefined,
      servings: Math.max(1, servings),
      prepTimeMinutes: Math.max(0, prepTimeMinutes),
      cookTimeMinutes: Math.max(0, cookTimeMinutes),
      ingredients: recipeIngredients,
      steps: steps.filter((s) => s.text.trim()).map((s, i) => ({ order: i + 1, text: s.text.trim() })),
      toolIds,
      categories,
      dietTags,
      createdAt: existingRecipe?.createdAt ?? Date.now(),
      // Al editar una receta de ejemplo, el texto pasa a ser propio del usuario.
      seedKey: undefined,
    }

    await db.recipes.put(recipe)
    navigate(`/recipes/${recipe.id}`, { replace: true })
  }

  if (isEditing && !existingRecipe && loadedFromExisting === false) {
    return <div className="p-4 text-zinc-500 dark:text-zinc-400">{t('editor.loading')}</div>
  }

  return (
    <div className="mx-auto max-w-3xl">
      <SubHeader title={isEditing ? t('editor.editTitle') : t('editor.newTitle')} />

      <div className="mb-6">
        <StepProgress current={stepIndex} total={STEPS.length} />
        <div className="no-scrollbar mt-3 flex gap-1 overflow-x-auto">
          {STEPS.map((step, i) => (
            <button
              key={step}
              onClick={() => setStepIndex(i)}
              className={`tap shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                i === stepIndex ? 'text-zinc-900 dark:text-white' : 'text-zinc-400 dark:text-zinc-500'
              }`}
            >
              {i + 1}. {t(`editor.step.${step}`)}
            </button>
          ))}
        </div>
      </div>

      <div key={current} className="animate-rise">
        <h2 className="text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-zinc-900 dark:text-white">
          {t(`editor.question.${current}`)}
        </h2>
        <p className="mb-5 mt-1.5 text-[14px] text-zinc-500 dark:text-zinc-400">{t(`editor.hint.${current}`)}</p>

        {current === 'basics' && (
          <div className="space-y-5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('editor.namePlaceholder')}
              className="field py-3.5 text-[17px] font-semibold"
              autoFocus={!isEditing}
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder={t('editor.descriptionPlaceholder')}
              className="field"
            />
            <div>
              <p className="eyebrow mb-2.5 px-1">{t('editor.whenHeading')}</p>
              <div className="flex flex-wrap gap-2">
                {RECIPE_CATEGORIES.map((category) => (
                  <button key={category} type="button" onClick={() => toggleCategory(category)} className={chipClass(categories.includes(category))}>
                    {recipeCategoryLabel(category, t)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="eyebrow mb-2.5 px-1">{t('recipes.goalsHeading')}</p>
              <div className="flex flex-wrap gap-2">
                {DIET_TAGS.map((tag) => (
                  <button key={tag} type="button" onClick={() => toggleDietTag(tag)} className={chipClass(dietTags.includes(tag))}>
                    {t(`dietTag.${tag}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="card divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              <StepperRow label={t('field.servings')}>
                <NumberStepper value={servings} min={1} onChange={setServings} ariaLess={t('recipeDetail.lessServingsAria')} ariaMore={t('recipeDetail.moreServingsAria')} />
              </StepperRow>
              <StepperRow label={t('editor.prepLabel')}>
                <NumberStepper value={prepTimeMinutes} min={0} step={5} onChange={setPrepTimeMinutes} format={(v) => `${v} min`} ariaLess="-5" ariaMore="+5" />
              </StepperRow>
              <StepperRow label={t('editor.cookLabel')}>
                <NumberStepper value={cookTimeMinutes} min={0} step={5} onChange={setCookTimeMinutes} format={(v) => `${v} min`} ariaLess="-5" ariaMore="+5" />
              </StepperRow>
            </div>
          </div>
        )}

        {current === 'ingredients' && (
          <IngredientsEditor
            rows={recipeIngredients}
            ingredientsById={ingredientsById}
            allIngredients={ingredients ?? []}
            onAdd={addIngredient}
            onUpdateRow={updateIngredientRow}
            onRemoveRow={removeIngredientRow}
          />
        )}

        {current === 'steps' && (
          <div>
            <ol className="space-y-2.5">
              {steps.map((step, index) => (
                <li key={step.key} className="card flex items-start gap-3 p-3">
                  <span className="mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[13px] font-bold text-white dark:bg-white dark:text-zinc-900">
                    {index + 1}
                  </span>
                  <textarea
                    value={step.text}
                    onChange={(e) => updateStep(step.key, e.target.value)}
                    rows={2}
                    placeholder={t('editor.stepPlaceholder')}
                    className="min-h-[3.5rem] flex-1 resize-none bg-transparent py-2 text-[15px] leading-relaxed outline-none placeholder:text-zinc-400 dark:text-zinc-100"
                  />
                  <div className="flex flex-col">
                    <button type="button" onClick={() => moveStep(index, -1)} className="tap flex h-7 w-7 items-center justify-center text-zinc-400" aria-label={t('editor.stepUpAria')}>
                      <ChevronUpIcon className="h-4 w-4" strokeWidth={2} />
                    </button>
                    <button type="button" onClick={() => moveStep(index, 1)} className="tap flex h-7 w-7 items-center justify-center text-zinc-400" aria-label={t('editor.stepDownAria')}>
                      <ChevronDownIcon className="h-4 w-4" strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSteps((prev) => prev.filter((s) => s.key !== step.key))}
                      className="tap flex h-7 w-7 items-center justify-center text-zinc-300 hover:text-red-500 dark:text-zinc-600"
                      aria-label={t('common.remove')}
                    >
                      <CloseIcon className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => setSteps((prev) => [...prev, { key: newId(), text: '' }])}
              className="tap mt-3 flex w-full items-center justify-center gap-1.5 rounded-[20px] border border-dashed border-zinc-300 py-3.5 text-[14px] font-semibold text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
            >
              <PlusIcon className="h-4 w-4" strokeWidth={2.25} />
              {t('editor.addStep')}
            </button>
          </div>
        )}

        {current === 'tools' && (
          <ToolPicker tools={tools ?? []} selectedIds={toolIds} onToggle={toggleTool} suggestedIds={suggestedToolIds} />
        )}

        {current === 'review' && (
          <div className="card divide-y divide-black/[0.05] overflow-hidden dark:divide-white/[0.06]">
            <ReviewRow label={t('editor.step.basics')} onEdit={() => setStepIndex(0)} ok={stepValid.basics}>
              {name.trim() || t('editor.missingName')}
              <span className="block text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
                {t('editor.reviewBasics', { servings, minutes: prepTimeMinutes + cookTimeMinutes })}
              </span>
            </ReviewRow>
            <ReviewRow label={t('editor.step.ingredients')} onEdit={() => setStepIndex(1)} ok={stepValid.ingredients}>
              {recipeIngredients.length === 0
                ? t('editor.missingIngredients')
                : recipeIngredients
                    .map((ri) => {
                      const ing = ingredientsById.get(ri.ingredientId)
                      return ing ? ingredientDisplayName(ing, language) : '…'
                    })
                    .join(', ')}
            </ReviewRow>
            <ReviewRow label={t('editor.step.steps')} onEdit={() => setStepIndex(2)} ok={stepValid.steps}>
              {stepValid.steps ? t('editor.reviewSteps', { count: steps.filter((s) => s.text.trim()).length }) : t('editor.missingSteps')}
            </ReviewRow>
            <ReviewRow label={t('editor.step.tools')} onEdit={() => setStepIndex(3)} ok>
              {toolIds.length === 0
                ? t('editor.reviewNoTools')
                : toolIds
                    .map((toolId) => (tools ?? []).find((tool) => tool.id === toolId))
                    .filter((tool) => tool !== undefined)
                    .map((tool) => toolLabel(tool, t))
                    .join(', ')}
            </ReviewRow>
          </div>
        )}
      </div>

      <div className="safe-bottom bleed sticky bottom-0 z-20 mt-8 flex gap-2.5 border-t hairline bg-canvas/90 pt-3 backdrop-blur-xl md:mx-0 md:rounded-[24px] md:border md:px-3 md:pb-3 dark:bg-canvas-dark/90">
        {stepIndex > 0 && (
          <button onClick={() => setStepIndex(stepIndex - 1)} className={btnSecondary}>
            {t('wizard.back')}
          </button>
        )}
        {current === 'review' ? (
          <button disabled={!canSave} onClick={handleSave} className={`${btnPrimary} flex-1`}>
            {isEditing ? t('editor.saveEdit') : t('editor.saveCreate')}
          </button>
        ) : (
          <button disabled={!stepValid[current]} onClick={() => setStepIndex(stepIndex + 1)} className={`${btnPrimary} flex-1`}>
            {current === 'tools' && toolIds.length === 0 ? t('editor.skip') : t('editor.continue')}
          </button>
        )}
      </div>
    </div>
  )
}

function StepperRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <span className="text-[15px] font-semibold text-zinc-800 dark:text-zinc-100">{label}</span>
      {children}
    </div>
  )
}

function ReviewRow({ label, ok, onEdit, children }: { label: string; ok: boolean; onEdit: () => void; children: ReactNode }) {
  return (
    <button onClick={onEdit} className="tap flex w-full items-center gap-3 px-4 py-3.5 text-left">
      <span className="min-w-0 flex-1">
        <span className={`eyebrow block ${ok ? '' : '!text-red-500'}`}>{label}</span>
        <span className="mt-0.5 line-clamp-2 block text-[15px] font-semibold text-zinc-900 dark:text-white">{children}</span>
      </span>
      <ChevronRightIcon className="h-4.5 w-4.5 shrink-0 text-zinc-400" strokeWidth={2.25} />
    </button>
  )
}

function IngredientsEditor({
  rows,
  ingredientsById,
  allIngredients,
  onAdd,
  onUpdateRow,
  onRemoveRow,
}: {
  rows: RecipeIngredient[]
  ingredientsById: Map<string, Ingredient>
  allIngredients: Ingredient[]
  onAdd: (ingredient: Ingredient) => void
  onUpdateRow: (index: number, patch: Partial<RecipeIngredient>) => void
  onRemoveRow: (index: number) => void
}) {
  const { t, language } = useI18n()
  const [search, setSearch] = useState('')
  const [showQuickCreate, setShowQuickCreate] = useState(false)

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (!needle) return []
    return allIngredients.filter((i) => ingredientSearchText(i, language).includes(needle)).slice(0, 8)
  }, [search, allIngredients, language])

  async function handleQuickCreate(ingredient: Ingredient) {
    await db.ingredients.add(ingredient)
    onAdd(ingredient)
    setShowQuickCreate(false)
    setSearch('')
  }

  return (
    <div>
      
      {rows.length > 0 && (
        <ul className="card mb-3 overflow-hidden">
          {rows.map((row, index) => {
            const ingredient = ingredientsById.get(row.ingredientId)
            return (
              <li
                key={`${row.ingredientId}-${index}`}
                className={`flex flex-wrap items-center gap-2 px-3.5 py-3 ${index > 0 ? 'border-t hairline' : ''}`}
              >
                <span className="min-w-[8rem] flex-1 truncate text-[15px] font-semibold text-zinc-800 dark:text-zinc-100">
                  {ingredient ? ingredientDisplayName(ingredient, language) : '…'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={row.quantity}
                  onChange={(e) => onUpdateRow(index, { quantity: Number(e.target.value) || 0 })}
                  className="w-16 rounded-xl bg-zinc-900/[0.05] px-2 py-1.5 text-center text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.07] dark:text-zinc-100"
                />
                <select
                  value={row.unit}
                  onChange={(e) => onUpdateRow(index, { unit: e.target.value as Unit })}
                  className="rounded-xl bg-zinc-900/[0.05] px-2 py-1.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.07] dark:text-zinc-100"
                >
                  <option value="g">{t('unit.g')}</option>
                  <option value="ml">{t('unit.ml')}</option>
                  <option value="unit">{t('unit.unit')}</option>
                </select>
                <label className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <input
                    type="checkbox"
                    checked={row.optional}
                    onChange={(e) => onUpdateRow(index, { optional: e.target.checked })}
                    className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus:ring-brand-500 dark:border-zinc-600 dark:bg-zinc-800"
                  />
                  {t('editor.optionalShort')}
                </label>
                <button
                  type="button"
                  onClick={() => onRemoveRow(index)}
                  className="tap flex h-6 w-6 items-center justify-center text-zinc-300 hover:text-red-500 dark:text-zinc-600 dark:hover:text-red-400"
                >
                  <CloseIcon className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div className="relative">
        <input
          type="text"
          placeholder={t('editor.searchIngredientPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field"
        />
        {filtered.length > 0 && (
          <ul className="absolute z-10 mt-1.5 max-h-64 w-full overflow-y-auto rounded-2xl bg-white p-1.5 shadow-xl shadow-black/10 ring-1 ring-black/[0.05] dark:bg-surface-dark dark:ring-white/[0.08]">
            {filtered.map((ingredient) => (
              <li key={ingredient.id}>
                <button
                  type="button"
                  onClick={() => {
                    onAdd(ingredient)
                    setSearch('')
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {ingredientDisplayName(ingredient, language)}
                  {ingredient.brand && <span className="ml-1 text-zinc-400 dark:text-zinc-500">· {ingredient.brand}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={() => setShowQuickCreate((v) => !v)}
        className="tap mt-3 flex items-center gap-1 text-[14px] font-semibold text-brand-700 dark:text-brand-300"
      >
        {showQuickCreate ? (
          <>
            <CloseIcon className="h-4 w-4" strokeWidth={2} />
            {t('common.cancel')}
          </>
        ) : (
          <>
            <PlusIcon className="h-4 w-4" strokeWidth={2.25} />
            {t('editor.createIngredient')}
          </>
        )}
      </button>

      {showQuickCreate && <QuickCreateIngredient onCreate={handleQuickCreate} t={t} />}
    </div>
  )
}

function QuickCreateIngredient({ onCreate, t }: { onCreate: (ingredient: Ingredient) => void; t: TFunction }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState<IngredientCategory>('other')
  const [defaultUnit, setDefaultUnit] = useState<Unit>('g')
  const [nutrition, setNutrition] = useState(EMPTY_NUTRITION)

  function submit() {
    if (!name.trim()) return
    onCreate({
      id: newId(),
      name: name.trim(),
      category,
      nutritionPer100g: nutrition,
      defaultUnit,
      source: 'manual',
      createdAt: Date.now(),
    })
  }

  return (
    <div className="mt-3 space-y-3 rounded-[22px] bg-zinc-900/[0.03] p-4 dark:bg-white/[0.04]">
      <label className="block text-sm">
        <span className="eyebrow mb-2 block px-1">{t('field.name')}</span>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="field" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">
          <span className="eyebrow mb-2 block px-1">{t('field.category')}</span>
          <select value={category} onChange={(e) => setCategory(e.target.value as IngredientCategory)} className="field">
            {INGREDIENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {categoryLabel(c, t)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="eyebrow mb-2 block px-1">{t('field.unit')}</span>
          <select value={defaultUnit} onChange={(e) => setDefaultUnit(e.target.value as Unit)} className="field">
            <option value="g">{t('unitOption.grams')}</option>
            <option value="ml">{t('unitOption.milliliters')}</option>
            <option value="unit">{t('unitOption.units')}</option>
          </select>
        </label>
      </div>
      <NutritionFieldsEditor value={nutrition} onChange={setNutrition} />
      <button
        type="button"
        disabled={!name.trim()}
        onClick={submit}
        className={`${btnPrimary} w-full`}
      >
        {t('editor.addIngredientToRecipe')}
      </button>
    </div>
  )
}
