import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/database'
import { formatQuantity } from '../../lib/units'
import { BasketIcon, CartIcon, CloseIcon, PlusIcon } from '../../components/icons'
import { EmptyState, NumberStepper, PageHeader } from '../../components/ui'
import { btnPrimary } from '../../components/uiClasses'
import { useI18n } from '../../lib/i18n/context'
import { categoryLabel, ingredientDisplayName } from '../../lib/i18n/labels'
import type { IngredientCategory, PantryItem } from '../../types'
import { useCurrentUser } from '../../lib/currentUser'
import { addDepletedToShoppingList, addToShoppingList } from '../../lib/shoppingList'
import { isGenericIngredient } from '../../lib/ingredientLinks'

export function PantryPage() {
  const { t, language } = useI18n()
  const currentUser = useCurrentUser()
  const pantryItems = useLiveQuery(() => db.pantryItems.toArray(), [])
  const ingredients = useLiveQuery(() => db.ingredients.toArray(), [])

  const ingredientsById = useMemo(() => new Map(ingredients?.map((i) => [i.id, i]) ?? []), [ingredients])
  const genericOptions = useMemo(
    () =>
      (ingredients ?? [])
        .filter(isGenericIngredient)
        .sort((a, b) => ingredientDisplayName(a, language).localeCompare(ingredientDisplayName(b, language))),
    [ingredients, language],
  )

  const grouped = useMemo(() => {
    if (!pantryItems) return []
    const byCategory = new Map<IngredientCategory, typeof pantryItems>()
    for (const item of pantryItems) {
      const ingredient = ingredientsById.get(item.ingredientId)
      const category = ingredient?.category ?? 'other'
      const list = byCategory.get(category) ?? []
      list.push(item)
      byCategory.set(category, list)
    }
    return Array.from(byCategory.entries()).sort((a, b) => categoryLabel(a[0], t).localeCompare(categoryLabel(b[0], t)))
  }, [pantryItems, ingredientsById, t])

  const addedBy = currentUser.name ?? t('shopping.someone')

  function itemName(item: PantryItem): string {
    const ingredient = ingredientsById.get(item.ingredientId)
    return ingredient ? ingredientDisplayName(ingredient, language) : t('pantry.deletedIngredient')
  }

  /** Al llegar a 0 se considera agotado: se quita de la despensa y se apunta en la lista de la compra. */
  async function updateQuantity(item: PantryItem, quantity: number) {
    if (quantity <= 0) {
      await db.pantryItems.delete(item.id)
      await addDepletedToShoppingList(item.ingredientId, itemName(item), addedBy)
    } else {
      await db.pantryItems.update(item.id, { quantity })
    }
  }

  async function addToList(item: PantryItem) {
    await addToShoppingList({ ingredientId: item.ingredientId, name: itemName(item), addedBy, source: 'manual' })
  }

  async function removeItem(itemId: string) {
    await db.pantryItems.delete(itemId)
  }

  return (
    <div>
      <PageHeader
        title={t('nav.pantry')}
        subtitle={t('pantry.count', { count: pantryItems?.length ?? 0 })}
        action={
          <Link to="/pantry/add" className={`${btnPrimary} px-4 py-2.5 text-[14px]`} aria-label={t('pantry.addAria')}>
            <PlusIcon className="h-4.5 w-4.5" strokeWidth={2.25} />
            {t('pantry.addShort')}
          </Link>
        }
      />

      {pantryItems?.length === 0 && (
        <div className="md:mx-auto md:max-w-md"><EmptyState
          icon={<BasketIcon className="h-7 w-7" strokeWidth={1.75} />}
          title={t('pantry.emptyTitle')}
          hint={t('pantry.emptyHint')}
          action={
            <Link to="/pantry/add" className={btnPrimary}>
              {t('pantry.emptyCta')}
            </Link>
          }
        /></div>
      )}

      <div className="gap-5 lg:columns-2">
        {grouped.map(([category, items]) => (
          <section key={category} className="mb-6 break-inside-avoid">
            <h2 className="eyebrow mb-2.5 px-1">{categoryLabel(category, t)}</h2>
            <ul className="card divide-y divide-black/[0.05] overflow-hidden dark:divide-white/[0.06]">
              {items.map((item) => {
                const ingredient = ingredientsById.get(item.ingredientId)
                const step = item.unit === 'unit' ? 1 : 10
                const isProduct = ingredient && !isGenericIngredient(ingredient)
                return (
                  <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold text-zinc-900 dark:text-white">
                        {ingredient ? ingredientDisplayName(ingredient, language) : t('pantry.deletedIngredient')}
                      </p>
                      {ingredient?.brand && <p className="truncate text-[12.5px] text-zinc-400">{ingredient.brand}</p>}
                      {isProduct && (
                        // Productos de marca: el vínculo con el ingrediente genérico decide si cuentan para las recetas.
                        <label className="mt-0.5 flex max-w-full items-center gap-1 text-[12.5px] text-zinc-400">
                          <span className="shrink-0">{t('pantry.linkLabel')}</span>
                          <select
                            value={ingredient.genericId ?? ''}
                            onChange={(e) => db.ingredients.update(ingredient.id, { genericId: e.target.value || undefined })}
                            className={`min-w-0 max-w-[10rem] truncate rounded-md bg-transparent py-0.5 font-semibold outline-none ${
                              ingredient.genericId ? 'text-brand-700 dark:text-brand-300' : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            <option value="">{t('pantry.linkNone')}</option>
                            {genericOptions.map((generic) => (
                              <option key={generic.id} value={generic.id}>
                                {ingredientDisplayName(generic, language)}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </div>
                    <NumberStepper
                      value={item.quantity}
                      min={0}
                      step={step}
                      onChange={(q) => updateQuantity(item, q)}
                      format={(q) => formatQuantity(q, item.unit, t)}
                      ariaLess={t('common.subtract')}
                      ariaMore={t('common.add')}
                    />
                    <button
                      onClick={() => addToList(item)}
                      aria-label={t('pantry.addToShoppingAria')}
                      title={t('pantry.addToShoppingAria')}
                      className="tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:text-brand-600 dark:text-zinc-500"
                    >
                      <CartIcon className="h-4 w-4" strokeWidth={2} />
                    </button>
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label={t('common.remove')}
                      className="tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-300 hover:text-red-500 dark:text-zinc-600"
                    >
                      <CloseIcon className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
