// Índice de claridad mental ao longo do protocolo — SVG no servidor.
//
// Linha com área em vez de barras: o que interessa é a TENDÊNCIA, não
// comparar o dia 4 com o dia 11. Dias sem registro quebram a linha em vez
// de virar zero: uma queda a pique porque ela não abriu o app seria
// mentira.
//
// A projeção (tracejada, até o dia 21) é uma reta de mínimos quadrados
// sobre o que ela já registrou — e vai rotulada como projeção. Desenhá-la
// igual ao histórico faria uma conta parecer um fato.
export interface PontoClaridad {
  /** 0..21 — o dia do protocolo. O 0 é a linha de base do questionário. */
  dia: number
  valor: number | null
}

const ALTURA = 170
const LARGURA = 330
const PAD_X = 12
const PAD_TOP = 26
const PAD_BOTTOM = 18

/** Reta de mínimos quadrados: devolve a função dia → valor. */
function tendencia(pontos: { dia: number; valor: number }[]): ((d: number) => number) | null {
  const n = pontos.length
  if (n < 2) return null
  const sx = pontos.reduce((s, p) => s + p.dia, 0)
  const sy = pontos.reduce((s, p) => s + p.valor, 0)
  const sxy = pontos.reduce((s, p) => s + p.dia * p.valor, 0)
  const sxx = pontos.reduce((s, p) => s + p.dia * p.dia, 0)
  const den = n * sxx - sx * sx
  if (den === 0) return null
  const a = (n * sxy - sx * sy) / den
  const b = (sy - a * sx) / n
  return (d) => Math.max(0, Math.min(100, a * d + b))
}

export function GraficoClaridad({
  pontos,
  totalDias,
  diaInicial = 1,
}: {
  pontos: PontoClaridad[]
  totalDias: number
  /**
   * O dia em que o eixo começa: 0 quando ela respondeu a linha de base no
   * questionário de entrada, 1 quando não. Sem isto o día 0 cairia fora
   * da área desenhada, à esquerda da margem.
   */
  diaInicial?: number
}) {
  const comValor = pontos
    .filter((p): p is { dia: number; valor: number } => p.valor !== null)

  if (comValor.length < 2) {
    return (
      <p className="py-10 text-center text-sm text-ink-500">
        {diaInicial === 0
          ? 'Registra tu seguimiento de hoy para ver tu curva desde el día 0.'
          : 'Registra tu seguimiento al menos dos días para ver tu curva.'}
      </p>
    )
  }

  const x = (dia: number) =>
    PAD_X +
    ((dia - diaInicial) / Math.max(1, totalDias - diaInicial)) * (LARGURA - PAD_X * 2)
  const y = (v: number) => PAD_TOP + (1 - v / 100) * (ALTURA - PAD_TOP - PAD_BOTTOM)

  // Segmentos contínuos: cada corrida de dias com valor vira um <path>
  // próprio, e o buraco fica visível como buraco.
  const segmentos: string[] = []
  let atual: string[] = []
  for (const p of pontos) {
    if (p.valor === null) {
      if (atual.length > 1) segmentos.push(atual.join(' '))
      atual = []
      continue
    }
    atual.push(`${atual.length === 0 ? 'M' : 'L'}${x(p.dia).toFixed(1)},${y(p.valor).toFixed(1)}`)
  }
  if (atual.length > 1) segmentos.push(atual.join(' '))

  const primeiro = comValor[0]
  const ultimo = comValor[comValor.length - 1]
  const delta = ultimo.valor - primeiro.valor

  // Área só sob o trecho já vivido, do primeiro registro até hoje.
  const base = y(0)
  const area =
    segmentos.length > 0
      ? `M${x(primeiro.dia).toFixed(1)},${base.toFixed(1)} ` +
        comValor.map((p) => `L${x(p.dia).toFixed(1)},${y(p.valor).toFixed(1)}`).join(' ') +
        ` L${x(ultimo.dia).toFixed(1)},${base.toFixed(1)} Z`
      : ''

  const reta = tendencia(comValor)
  const projecao =
    reta && ultimo.dia < totalDias
      ? `M${x(ultimo.dia).toFixed(1)},${y(ultimo.valor).toFixed(1)} ` +
        `L${x(totalDias).toFixed(1)},${y(reta(totalDias)).toFixed(1)}`
      : null

  return (
    <div>
      <div className="mb-1 flex items-baseline gap-2">
        <p className="font-serif text-4xl font-bold leading-none text-ink-900">{ultimo.valor}</p>
        <p
          className={`text-sm font-bold ${
            delta > 0 ? 'text-forest-600' : delta < 0 ? 'text-honey-700' : 'text-ink-500'
          }`}
        >
          {delta > 0 ? '↑' : delta < 0 ? '↓' : '·'} {Math.abs(delta)} pts
        </p>
      </div>
      <p className="mb-2 text-[12px] text-ink-500">
        {diaInicial === 0 ? 'desde tu día 0' : 'desde que empezaste'}
      </p>

      <svg
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        className="w-full"
        role="img"
        aria-label={`Índice de claridad mental: ${ultimo.valor} de 100 en el día ${
          ultimo.dia
        }, ${delta >= 0 ? 'subió' : 'bajó'} ${Math.abs(delta)} puntos desde el día ${primeiro.dia}.`}
      >
        <defs>
          <linearGradient id="nm-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9A82A" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#E9A82A" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[25, 50, 75].map((v) => (
          <line
            key={v}
            x1={PAD_X}
            x2={LARGURA - PAD_X}
            y1={y(v)}
            y2={y(v)}
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 5"
            className="text-cream-300"
          />
        ))}

        {area && <path d={area} fill="url(#nm-area)" />}

        {projecao && (
          <path
            d={projecao}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
            className="text-honey-300"
          />
        )}

        {segmentos.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-honey-500"
          />
        ))}

        {/* O ponto de hoje, destacado. */}
        <circle
          cx={x(ultimo.dia)}
          cy={y(ultimo.valor)}
          r="6"
          fill="#FDF8F0"
          stroke="#D99114"
          strokeWidth="3"
        />
      </svg>

      <div className="-mt-1 flex justify-between text-[11px] font-semibold text-ink-500">
        <span>Día {diaInicial}</span>
        <span className="text-honey-700">Hoy</span>
        <span>Día {totalDias}</span>
      </div>

      {projecao && (
        <p className="mt-2 text-center text-[11px] text-ink-500">
          La línea punteada es una proyección de tu tendencia, no un resultado.
        </p>
      )}
    </div>
  )
}
