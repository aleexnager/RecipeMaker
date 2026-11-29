/**
 * Medidor circular de calorías del día frente al objetivo. La pista es un tono claro del
 * mismo color; si se supera el objetivo, el arco pasa al color de aviso y se indica en texto.
 */
export function CalorieRing({
  value,
  goal,
  label,
  sublabel,
  size = 168,
}: {
  value: number
  goal: number
  label: string
  sublabel: string
  size?: number
}) {
  const stroke = 14
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const ratio = goal > 0 ? value / goal : 0
  const shown = Math.min(1, ratio)
  const over = ratio > 1.05

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${label}: ${sublabel}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-brand-100 dark:stroke-brand-900/50"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className={`transition-[stroke-dashoffset] duration-700 ease-out ${over ? 'stroke-amber-500' : 'stroke-brand-500'}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[38px] font-extrabold leading-none tracking-[-0.03em] text-zinc-900 dark:text-white">
          {Math.round(value).toLocaleString()}
        </span>
        <span className="mt-1 text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">{sublabel}</span>
      </div>
    </div>
  )
}
