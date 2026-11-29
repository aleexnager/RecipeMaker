import { useMemo, useState } from 'react'
import { db } from '../../db/database'
import { newId } from '../../lib/id'
import { KITCHEN_PRESETS, TOOL_CATEGORY_META, type KitchenPreset } from '../../lib/toolMeta'
import { toolCategoryLabel } from '../../lib/i18n/labels'
import { useI18n } from '../../lib/i18n/context'
import { TOOL_CATEGORIES, type KitchenTool, type ToolCategory } from '../../types'
import { ToolTile } from '../../components/tools/ToolTile'
import { StepProgress } from '../../components/ui'
import { btnPrimary, btnSecondary, iconBtn } from '../../components/uiClasses'
import { CheckIcon, CloseIcon, PlusIcon, SparklesIcon } from '../../components/icons'

type Step = { kind: 'intro' } | { kind: 'category'; category: ToolCategory } | { kind: 'done' }

/**
 * Asistente a pantalla completa para configurar la cocina: punto de partida (plantilla),
 * una pregunta por familia de utensilios y un resumen final. Solo guarda al terminar.
 */
export function KitchenWizard({
  tools,
  startCategory,
  onClose,
}: {
  tools: KitchenTool[]
  startCategory?: ToolCategory
  onClose: () => void
}) {
  const { t } = useI18n()
  const steps = useMemo<Step[]>(
    () => [
      { kind: 'intro' },
      ...TOOL_CATEGORIES.filter((category) => tools.some((tool) => tool.category === category)).map(
        (category) => ({ kind: 'category', category }) as Step,
      ),
      { kind: 'done' },
    ],
    [tools],
  )
  const initialIndex = startCategory
    ? Math.max(0, steps.findIndex((s) => s.kind === 'category' && s.category === startCategory))
    : 0
  const [index, setIndex] = useState(initialIndex)
  const [selected, setSelected] = useState<Set<string>>(() => new Set(tools.filter((tool) => tool.owned).map((tool) => tool.id)))
  const [preset, setPreset] = useState<KitchenPreset | null>(null)
  const [customName, setCustomName] = useState('')
  const [saving, setSaving] = useState(false)

  const step = steps[index]

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function applyPreset(value: KitchenPreset) {
    setPreset(value)
    if (value === 'empty') {
      setSelected(new Set(tools.filter((tool) => tool.custom && tool.owned).map((tool) => tool.id)))
      return
    }
    const names = new Set<string>(KITCHEN_PRESETS[value])
    setSelected(new Set(tools.filter((tool) => (!tool.custom && names.has(tool.name)) || (tool.custom && tool.owned)).map((tool) => tool.id)))
  }

  async function addCustom() {
    const name = customName.trim()
    if (!name) return
    const id = newId()
    await db.tools.add({ id, name, category: 'other_tools', owned: true, custom: true })
    setSelected((prev) => new Set(prev).add(id))
    setCustomName('')
  }

  async function finish() {
    setSaving(true)
    await db.transaction('rw', db.tools, async () => {
      for (const tool of tools) {
        const owned = selected.has(tool.id)
        if (owned !== tool.owned) await db.tools.update(tool.id, { owned })
      }
    })
    onClose()
  }

  const isLast = index === steps.length - 1
  const selectedCount = tools.filter((tool) => selected.has(tool.id)).length

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-canvas md:items-center md:justify-center md:bg-black/35 md:p-6 md:backdrop-blur-[2px] dark:bg-canvas-dark md:dark:bg-black/60" role="dialog" aria-modal="true">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col overflow-hidden md:h-[min(780px,88dvh)] md:max-w-3xl md:flex-none md:animate-pop-in md:rounded-[28px] md:bg-canvas md:shadow-2xl md:dark:bg-canvas-dark">
        <div className="safe-top px-5 pt-3 md:px-8 md:pt-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex-1">
              <StepProgress current={index} total={steps.length} />
            </div>
            <button onClick={onClose} aria-label={t('common.close')} className={iconBtn}>
              <CloseIcon className="h-4.5 w-4.5" strokeWidth={2} />
            </button>
          </div>
          <p className="eyebrow">{t('wizard.stepOf', { current: index + 1, total: steps.length })}</p>
        </div>

        <div key={index} className="flex-1 animate-rise overflow-y-auto px-5 pb-6 pt-2 md:px-8">
          {step.kind === 'intro' && (
            <>
              <h2 className="text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-zinc-900 dark:text-white">
                {t('wizard.introTitle')}
              </h2>
              <p className="mt-2 text-[15px] text-zinc-500 dark:text-zinc-400">{t('wizard.introHint')}</p>
              <div className="mt-6 grid gap-2.5 md:grid-cols-3">
                {(['basic', 'complete', 'empty'] as const).map((value) => (
                  <button
                    key={value}
                    onClick={() => applyPreset(value)}
                    className={`tap relative flex w-full items-center gap-3.5 rounded-[22px] p-4 text-left md:flex-col md:items-start ${
                      preset === value
                        ? 'bg-brand-50 shadow-[0_0_0_2px_var(--color-brand-500)] dark:bg-brand-900/30'
                        : 'card'
                    }`}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-900/[0.05] text-zinc-700 dark:bg-white/[0.08] dark:text-zinc-200">
                      {value === 'empty' ? <PlusIcon className="h-5 w-5" /> : <SparklesIcon className="h-5 w-5" />}
                    </span>
                    <span className="flex-1">
                      <span className="block font-bold text-zinc-900 dark:text-white">{t(`wizard.preset.${value}`)}</span>
                      <span className="block text-[13px] text-zinc-500 dark:text-zinc-400">{t(`wizard.preset.${value}Hint`)}</span>
                    </span>
                    {preset === value && <CheckIcon className="h-5 w-5 shrink-0 text-brand-600 md:absolute md:right-4 md:top-4" strokeWidth={2.5} />}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[13px] text-zinc-400 dark:text-zinc-500">{t('wizard.introFootnote')}</p>
            </>
          )}

          {step.kind === 'category' && (
            <CategoryStep
              category={step.category}
              tools={tools.filter((tool) => tool.category === step.category)}
              selected={selected}
              onToggle={toggle}
              onSetAll={(ids, value) =>
                setSelected((prev) => {
                  const next = new Set(prev)
                  for (const id of ids) {
                    if (value) next.add(id)
                    else next.delete(id)
                  }
                  return next
                })
              }
              customName={step.category === 'other_tools' ? customName : undefined}
              onCustomNameChange={setCustomName}
              onAddCustom={addCustom}
            />
          )}

          {step.kind === 'done' && (
            <>
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white">
                <CheckIcon className="h-7 w-7" strokeWidth={2.5} />
              </div>
              <h2 className="text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-zinc-900 dark:text-white">
                {t('wizard.doneTitle')}
              </h2>
              <p className="mt-2 text-[15px] text-zinc-500 dark:text-zinc-400">{t('wizard.doneHint', { count: selectedCount })}</p>
              <ul className="card mt-6 divide-y md:max-w-lg divide-black/[0.05] dark:divide-white/[0.06]">
                {TOOL_CATEGORIES.map((category) => {
                  const inCategory = tools.filter((tool) => tool.category === category)
                  if (inCategory.length === 0) return null
                  const count = inCategory.filter((tool) => selected.has(tool.id)).length
                  const { icon: Icon, tint } = TOOL_CATEGORY_META[category]
                  return (
                    <li key={category}>
                      <button
                        onClick={() => setIndex(steps.findIndex((s) => s.kind === 'category' && s.category === category))}
                        className="tap flex w-full items-center gap-3 px-4 py-3 text-left"
                      >
                        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="flex-1 text-[15px] font-semibold text-zinc-800 dark:text-zinc-100">
                          {toolCategoryLabel(category, t)}
                        </span>
                        <span className="text-[14px] font-semibold tabular-nums text-zinc-400">
                          {count}/{inCategory.length}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>

        <div className="safe-bottom flex items-center gap-2.5 border-t hairline px-5 pt-3 md:px-8 md:pb-5">
          {index > 0 && (
            <button onClick={() => setIndex(index - 1)} className={btnSecondary}>
              {t('wizard.back')}
            </button>
          )}
          <button
            onClick={() => (isLast ? finish() : setIndex(index + 1))}
            disabled={saving}
            className={`${btnPrimary} flex-1`}
          >
            {isLast ? t('wizard.finish') : step.kind === 'intro' ? t('wizard.start') : t('wizard.next', { count: selectedCount })}
          </button>
        </div>
      </div>
    </div>
  )
}

function CategoryStep({
  category,
  tools,
  selected,
  onToggle,
  onSetAll,
  customName,
  onCustomNameChange,
  onAddCustom,
}: {
  category: ToolCategory
  tools: KitchenTool[]
  selected: Set<string>
  onToggle: (id: string) => void
  onSetAll: (ids: string[], value: boolean) => void
  customName?: string
  onCustomNameChange: (value: string) => void
  onAddCustom: () => void
}) {
  const { t } = useI18n()
  const { icon: Icon, tint } = TOOL_CATEGORY_META[category]
  const ids = tools.map((tool) => tool.id)
  const allSelected = ids.every((id) => selected.has(id))

  return (
    <>
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${tint}`}>
        <Icon className="h-6 w-6" />
      </div>
      <h2 className="text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-zinc-900 dark:text-white">
        {t(`wizard.question.${category}`)}
      </h2>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[15px] text-zinc-500 dark:text-zinc-400">{t('wizard.tapHint')}</p>
        <button
          onClick={() => onSetAll(ids, !allSelected)}
          className="tap shrink-0 text-[13px] font-semibold text-brand-700 dark:text-brand-300"
        >
          {allSelected ? t('wizard.selectNone') : t('wizard.selectAll')}
        </button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {tools.map((tool) => (
          <ToolTile key={tool.id} tool={tool} selected={selected.has(tool.id)} onToggle={() => onToggle(tool.id)} />
        ))}
      </div>
      {customName !== undefined && (
        <div className="mt-6">
          <p className="eyebrow mb-2 px-1">{t('tools.addOther')}</p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={t('tools.addPlaceholder')}
              value={customName}
              onChange={(e) => onCustomNameChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAddCustom()}
              className="field flex-1"
            />
            <button
              onClick={onAddCustom}
              disabled={!customName.trim()}
              aria-label={t('tools.addAria')}
              className="tap flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white disabled:opacity-30 dark:bg-white dark:text-zinc-900"
            >
              <PlusIcon className="h-5 w-5" strokeWidth={2.25} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
