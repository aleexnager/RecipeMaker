import { useRef, useState, type PointerEvent } from 'react'

/**
 * Gráficos ligeros en SVG (sin librerías) para la pantalla de progreso. Una sola serie cada uno, así
 * que el título de la tarjeta la nombra y no hace falta leyenda. Línea de 2 px, barras de ≤ 24 px con
 * el extremo redondeado, rejilla discreta, una línea de referencia (objetivo) y tooltip al pasar el
 * dedo o el ratón.
 */

const HEIGHT = 180
const PAD = { top: 12, right: 12, bottom: 24, left: 36 }

export interface ChartPoint {
  label: string
  value: number | null
  tooltip: string
}

function niceRange(values: number[], reference?: number, padRatio = 0.1): [number, number] {
  const all = reference !== undefined ? [...values, reference] : values
  const min = Math.min(...all)
  const max = Math.max(...all)
  const pad = Math.max((max - min) * padRatio, 1)
  return [Math.floor(min - pad), Math.ceil(max + pad)]
}

function useHover(count: number, plotLeft: number, plotWidth: number) {
  const ref = useRef<SVGSVGElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  function onMove(event: PointerEvent<SVGSVGElement>) {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect || count === 0) return
    const x = ((event.clientX - rect.left) / rect.width) * 320
    const slot = plotWidth / count
    setIndex(Math.max(0, Math.min(count - 1, Math.floor((x - plotLeft) / slot))))
  }
  return { ref, index, onMove, onLeave: () => setIndex(null) }
}

function Tooltip({ x, y, text }: { x: number; y: number; text: string }) {
  const width = Math.max(56, text.length * 6.2 + 12)
  const left = Math.min(Math.max(x - width / 2, 0), 320 - width)
  return (
    <g pointerEvents="none">
      <rect x={left} y={Math.max(0, y - 30)} width={width} height={22} rx={6} className="fill-zinc-900 dark:fill-zinc-100" />
      <text x={left + width / 2} y={Math.max(0, y - 30) + 15} textAnchor="middle" className="fill-white text-[11px] font-medium dark:fill-zinc-900">
        {text}
      </text>
    </g>
  )
}

function Axes({ min, max, yOf, labels, xOf }: { min: number; max: number; yOf: (v: number) => number; labels: Array<[number, string]>; xOf: (i: number) => number }) {
  const ticks = [min, (min + max) / 2, max]
  return (
    <g>
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={PAD.left} x2={320 - PAD.right} y1={yOf(tick)} y2={yOf(tick)} className="stroke-black/[0.06] dark:stroke-white/[0.08]" />
          <text x={PAD.left - 6} y={yOf(tick) + 3.5} textAnchor="end" className="fill-zinc-400 text-[10px] tabular-nums">
            {Math.round(tick)}
          </text>
        </g>
      ))}
      {labels.map(([i, label]) => (
        <text key={i} x={xOf(i)} y={HEIGHT - 6} textAnchor="middle" className="fill-zinc-400 text-[10px]">
          {label}
        </text>
      ))}
    </g>
  )
}

/** Etiquetas del eje X: primera, central y última, para no saturar en móvil. */
function sparseLabels(points: ChartPoint[]): Array<[number, string]> {
  if (points.length === 0) return []
  const idx = Array.from(new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]))
  return idx.map((i) => [i, points[i].label])
}

export function LineChart({ points, reference, referenceLabel, ariaLabel }: { points: ChartPoint[]; reference?: number; referenceLabel?: string; ariaLabel: string }) {
  const plotWidth = 320 - PAD.left - PAD.right
  const { ref, index: hoverIndex, onMove, onLeave } = useHover(points.length, PAD.left, plotWidth)
  const values = points.map((p) => p.value).filter((v): v is number => v !== null)
  if (values.length === 0) return null
  const [min, max] = niceRange(values, reference)
  const slot = plotWidth / points.length
  const xOf = (i: number) => PAD.left + slot * (i + 0.5)
  const yOf = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (HEIGHT - PAD.top - PAD.bottom)
  const defined = points.map((p, i) => ({ ...p, i })).filter((p) => p.value !== null)
  const path = defined.map((p, k) => `${k === 0 ? 'M' : 'L'}${xOf(p.i)},${yOf(p.value!)}`).join(' ')
  const last = defined.at(-1)!
  const hovered = hoverIndex !== null && points[hoverIndex].value !== null ? hoverIndex : null

  return (
    <svg
      ref={ref}
      viewBox={`0 0 320 ${HEIGHT}`}
      className="w-full touch-pan-y select-none"
      role="img"
      aria-label={ariaLabel}
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={onLeave}
    >
      <Axes min={min} max={max} yOf={yOf} xOf={xOf} labels={sparseLabels(points)} />
      {reference !== undefined && (
        <g>
          <line x1={PAD.left} x2={320 - PAD.right} y1={yOf(reference)} y2={yOf(reference)} strokeDasharray="4 4" className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} />
          {referenceLabel && (
            <text x={320 - PAD.right} y={yOf(reference) - 4} textAnchor="end" className="fill-zinc-500 text-[10px] dark:fill-zinc-400">
              {referenceLabel}
            </text>
          )}
        </g>
      )}
      <path d={path} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-brand-600 dark:stroke-brand-400" />
      <circle cx={xOf(last.i)} cy={yOf(last.value!)} r={4} strokeWidth={2} className="fill-brand-600 stroke-white dark:fill-brand-400 dark:stroke-zinc-900" />
      {hovered !== null && (
        <g pointerEvents="none">
          <line x1={xOf(hovered)} x2={xOf(hovered)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="stroke-zinc-300 dark:stroke-zinc-600" />
          <circle cx={xOf(hovered)} cy={yOf(points[hovered].value!)} r={4} strokeWidth={2} className="fill-brand-600 stroke-white dark:fill-brand-400 dark:stroke-zinc-900" />
          <Tooltip x={xOf(hovered)} y={yOf(points[hovered].value!)} text={points[hovered].tooltip} />
        </g>
      )}
    </svg>
  )
}

export function ColumnChart({ points, reference, referenceLabel, ariaLabel }: { points: ChartPoint[]; reference?: number; referenceLabel?: string; ariaLabel: string }) {
  const plotWidth = 320 - PAD.left - PAD.right
  const { ref, index: hoverIndex, onMove, onLeave } = useHover(points.length, PAD.left, plotWidth)
  const values = points.map((p) => p.value ?? 0)
  const max = Math.ceil(Math.max(...values, reference ?? 0, 100) * 1.1)
  const min = 0
  const slot = plotWidth / points.length
  const barWidth = Math.min(24, slot - 2)
  const xOf = (i: number) => PAD.left + slot * (i + 0.5)
  const yOf = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (HEIGHT - PAD.top - PAD.bottom)
  const baseline = yOf(0)

  return (
    <svg
      ref={ref}
      viewBox={`0 0 320 ${HEIGHT}`}
      className="w-full touch-pan-y select-none"
      role="img"
      aria-label={ariaLabel}
      onPointerMove={onMove}
      onPointerDown={onMove}
      onPointerLeave={onLeave}
    >
      <Axes min={min} max={max} yOf={yOf} xOf={xOf} labels={sparseLabels(points)} />
      {points.map((p, i) => {
        if (!p.value) return null
        const top = yOf(p.value)
        const h = baseline - top
        const r = Math.min(4, h, barWidth / 2)
        const x = xOf(i) - barWidth / 2
        // Extremo superior redondeado, base recta sobre la línea de cero.
        const d = `M${x},${baseline} V${top + r} Q${x},${top} ${x + r},${top} H${x + barWidth - r} Q${x + barWidth},${top} ${x + barWidth},${top + r} V${baseline} Z`
        const over = reference !== undefined && p.value > reference * 1.1
        return (
          <path
            key={i}
            d={d}
            className={`${over ? 'fill-amber-500' : 'fill-brand-500 dark:fill-brand-400'} ${hoverIndex !== null && hoverIndex !== i ? 'opacity-50' : ''}`}
          />
        )
      })}
      {reference !== undefined && (
        <g pointerEvents="none">
          <line x1={PAD.left} x2={320 - PAD.right} y1={yOf(reference)} y2={yOf(reference)} strokeDasharray="4 4" strokeWidth={1.5} className="stroke-zinc-500 dark:stroke-zinc-400" />
          {referenceLabel && (
            <text x={320 - PAD.right} y={yOf(reference) - 4} textAnchor="end" className="fill-zinc-500 text-[10px] dark:fill-zinc-400">
              {referenceLabel}
            </text>
          )}
        </g>
      )}
      {hoverIndex !== null && <Tooltip x={xOf(hoverIndex)} y={yOf(points[hoverIndex].value ?? 0)} text={points[hoverIndex].tooltip} />}
    </svg>
  )
}
