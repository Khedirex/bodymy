// Anel de progresso em SVG puro — sem biblioteca e sem JS no cliente.
//
// O número vai no centro em tamanho grande porque é o que a aluna lê de
// relance; o anel é o apoio visual, não o dado. Por isso o conjunto leva
// um role="img" com aria-label: um leitor de tela recebe a frase inteira,
// não "38" solto.
export function ProgressRing({
  valor,
  tamanho = 132,
  grossura = 11,
  etiqueta,
  children,
}: {
  /** 0 a 100. */
  valor: number
  tamanho?: number
  grossura?: number
  /** Descrição para leitores de tela. */
  etiqueta: string
  children?: React.ReactNode
}) {
  const pct = Math.max(0, Math.min(100, valor))
  const r = (tamanho - grossura) / 2
  const circunferencia = 2 * Math.PI * r
  const preenchido = (pct / 100) * circunferencia

  return (
    <div
      className="relative shrink-0"
      style={{ width: tamanho, height: tamanho }}
      role="img"
      aria-label={etiqueta}
    >
      <svg width={tamanho} height={tamanho} className="-rotate-90">
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={grossura}
          className="text-cream-200"
        />
        <circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={grossura}
          strokeLinecap="round"
          strokeDasharray={`${preenchido} ${circunferencia}`}
          className="text-honey-400 transition-[stroke-dasharray] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children ?? (
          <span className="font-serif text-3xl font-bold text-ink-900">{pct}%</span>
        )}
      </div>
    </div>
  )
}
