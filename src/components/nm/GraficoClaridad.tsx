import { formatDataBR } from '@/lib/dates'

// Índice de claridad mental ao longo do protocolo — SVG no servidor.
//
// Linha em vez de barras: o que interessa é a TENDÊNCIA, não comparar o
// dia 4 com o dia 11. Dias sem registro quebram a linha em vez de virar
// zero: uma queda a pique porque ela não abriu o app seria mentira.
export interface PontoClaridad {
  fecha: string
  valor: number | null
}

const ALTURA = 150
const LARGURA = 320
const PAD_X = 10
const PAD_Y = 14

export function GraficoClaridad({ pontos }: { pontos: PontoClaridad[] }) {
  const comValor = pontos.filter((p) => p.valor !== null)

  if (comValor.length < 2) {
    return (
      <p className="py-8 text-center text-sm text-ink-500">
        Registra tu seguimiento al menos dos días para ver tu curva.
      </p>
    )
  }

  const n = pontos.length
  const x = (i: number) => PAD_X + (i / Math.max(1, n - 1)) * (LARGURA - PAD_X * 2)
  const y = (v: number) => PAD_Y + (1 - v / 100) * (ALTURA - PAD_Y * 2)

  // Quebra a linha em segmentos contínuos: cada corrida de dias com valor
  // vira um <path> próprio, e o buraco fica visível como buraco.
  const segmentos: string[] = []
  let atual: string[] = []
  pontos.forEach((p, i) => {
    if (p.valor === null) {
      if (atual.length > 1) segmentos.push(atual.join(' '))
      atual = []
      return
    }
    atual.push(`${atual.length === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`)
  })
  if (atual.length > 1) segmentos.push(atual.join(' '))

  const primeiro = comValor[0]
  const ultimo = comValor[comValor.length - 1]
  const delta = (ultimo.valor ?? 0) - (primeiro.valor ?? 0)

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="font-serif text-3xl font-bold text-ink-900">{ultimo.valor}%</p>
        <p
          className={`text-sm font-bold ${
            delta > 0 ? 'text-forest-600' : delta < 0 ? 'text-honey-700' : 'text-ink-500'
          }`}
        >
          {delta > 0 ? '+' : ''}
          {delta} pts desde el inicio
        </p>
      </div>

      <svg
        viewBox={`0 0 ${LARGURA} ${ALTURA}`}
        className="w-full"
        role="img"
        aria-label={`Índice de claridad mental: ${ultimo.valor}% el ${formatDataBR(
          ultimo.fecha,
        )}, ${delta >= 0 ? 'subió' : 'bajó'} ${Math.abs(delta)} puntos desde el inicio.`}
      >
        {/* Linhas-guia em 25/50/75 */}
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

        {pontos.map((p, i) =>
          p.valor === null ? null : (
            <circle
              key={p.fecha}
              cx={x(i)}
              cy={y(p.valor)}
              r={p.fecha === ultimo.fecha ? 5 : 3}
              fill="currentColor"
              className={p.fecha === ultimo.fecha ? 'text-forest-600' : 'text-honey-500'}
            />
          ),
        )}
      </svg>

      <div className="mt-1 flex justify-between text-[11px] font-semibold text-ink-500">
        <span>{formatDataBR(pontos[0].fecha, 'd MMM')}</span>
        <span>{formatDataBR(pontos[n - 1].fecha, 'd MMM')}</span>
      </div>
    </div>
  )
}
