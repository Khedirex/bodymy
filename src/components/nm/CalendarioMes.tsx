import { addDaysISO, diffDays, formatDataBR } from '@/lib/dates'

// Grade do mês com os dias registrados.
//
// Componente de servidor: é só leitura, e um mês inteiro de <div>s não
// precisa virar JavaScript no celular de ninguém.
const SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export function CalendarioMes({
  mesISO,
  registrados,
  hoy,
  inicioEm,
  totalDias,
}: {
  /** Qualquer dia do mês a desenhar (YYYY-MM-DD). */
  mesISO: string
  registrados: Set<string>
  hoy: string
  inicioEm: string
  totalDias: number
}) {
  const [ano, mes] = mesISO.split('-').map(Number)
  const primeiro = new Date(Date.UTC(ano, mes - 1, 1))
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate()

  // getUTCDay devolve 0 para domingo; a grade começa na segunda.
  const deslocamento = (primeiro.getUTCDay() + 6) % 7

  const celulas: ({ iso: string; dia: number } | null)[] = [
    ...Array.from({ length: deslocamento }, () => null),
    ...Array.from({ length: diasNoMes }, (_, i) => ({
      iso: `${ano}-${String(mes).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
      dia: i + 1,
    })),
  ]

  const fimProtocolo = addDaysISO(inicioEm, totalDias - 1)

  return (
    <div>
      <p className="mb-3 text-center font-serif text-lg font-bold capitalize text-ink-900">
        {formatDataBR(mesISO, 'MMMM yyyy')}
      </p>

      <div className="grid grid-cols-7 gap-1 text-center">
        {SEMANA.map((d, i) => (
          <span key={i} className="pb-1 text-[11px] font-bold text-ink-500">
            {d}
          </span>
        ))}

        {celulas.map((c, i) => {
          if (!c) return <span key={`v${i}`} />

          const feito = registrados.has(c.iso)
          const ehHoje = c.iso === hoy
          const futuro = c.iso > hoy
          // Dentro da janela do protocolo: fora dela o dia é neutro, nem
          // falta nem acerto.
          const noProtocolo = c.iso >= inicioEm && c.iso <= fimProtocolo
          const faltou = noProtocolo && !feito && !futuro && !ehHoje

          return (
            <span
              key={c.iso}
              aria-label={`${c.dia}${feito ? ', registrado' : faltou ? ', sin registro' : ''}`}
              className={[
                'flex aspect-square items-center justify-center rounded-xl text-sm font-semibold',
                feito
                  ? 'bg-honey-400 text-ink-900'
                  : faltou
                    ? 'bg-cream-200 text-ink-500'
                    : noProtocolo
                      ? 'bg-white text-ink-800 shadow-card'
                      : 'text-ink-500/60',
                ehHoje ? 'ring-2 ring-forest-500 ring-offset-1 ring-offset-cream-50' : '',
              ].join(' ')}
            >
              {c.dia}
            </span>
          )
        })}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-ink-700">
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-honey-400" aria-hidden /> Registrado
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-cream-200" aria-hidden /> Sin registro
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded ring-2 ring-forest-500" aria-hidden /> Hoy
        </li>
      </ul>
    </div>
  )
}

/** Quantos dias do protocolo já passaram, para o rótulo do mês. */
export function diaDoProtocolo(iso: string, inicioEm: string): number {
  return diffDays(iso, inicioEm) + 1
}
