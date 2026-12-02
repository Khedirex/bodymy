import Link from 'next/link'
import { addDaysISO, formatDataBR } from '@/lib/dates'
import { ChevronLeft, ChevronRight } from '@/components/ui/icons'

// Grade do mês do protocolo.
//
// Componente de servidor: é só leitura, e um mês inteiro de células não
// precisa virar JavaScript no celular de ninguém. A navegação entre meses
// é por link (?m=AAAA-MM), não por estado de cliente — assim o mês que
// ela está vendo sobrevive a um recarregamento e pode ser compartilhado.
const SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

/** Mês vizinho de um AAAA-MM, em passos de ±1. */
function mesVizinho(mes: string, passo: number): string {
  const [ano, m] = mes.split('-').map(Number)
  const d = new Date(Date.UTC(ano, m - 1 + passo, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

export function CalendarioMes({
  mes,
  registrados,
  conEvento,
  hoy,
  inicioEm,
  totalDias,
}: {
  /** O mês a desenhar, no formato AAAA-MM. */
  mes: string
  registrados: Set<string>
  /** Datas com sessão ao vivo marcada. */
  conEvento: Set<string>
  hoy: string
  inicioEm: string
  totalDias: number
}) {
  const [ano, m] = mes.split('-').map(Number)
  const primeiro = new Date(Date.UTC(ano, m - 1, 1))
  const diasNoMes = new Date(Date.UTC(ano, m, 0)).getUTCDate()

  // getUTCDay devolve 0 para domingo; a grade começa na segunda.
  const deslocamento = (primeiro.getUTCDay() + 6) % 7

  const celulas: ({ iso: string; dia: number } | null)[] = [
    ...Array.from({ length: deslocamento }, () => null),
    ...Array.from({ length: diasNoMes }, (_, i) => ({
      iso: `${ano}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`,
      dia: i + 1,
    })),
  ]

  const fimProtocolo = addDaysISO(inicioEm, totalDias - 1)

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link
          href={`/calendario?m=${mesVizinho(mes, -1)}`}
          aria-label="Mes anterior"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-100 text-ink-700 transition active:scale-95"
        >
          <ChevronLeft width={18} height={18} />
        </Link>

        <p className="font-serif text-lg font-bold text-ink-900 first-letter:uppercase">
          {formatDataBR(`${mes}-01`, 'MMMM yyyy')}
        </p>

        <Link
          href={`/calendario?m=${mesVizinho(mes, 1)}`}
          aria-label="Mes siguiente"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-100 text-ink-700 transition active:scale-95"
        >
          <ChevronRight width={18} height={18} />
        </Link>
      </div>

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
          const planejado = noProtocolo && futuro

          // Hoje vence o "completado" na cor: ela precisa achar o dia de
          // hoje de relance, e a marca de registro vira o ponto verde.
          const fundo = ehHoje
            ? 'bg-honey-400 text-ink-900'
            : feito
              ? 'bg-forest-500 text-white'
              : planejado
                ? 'bg-cream-200 text-ink-700'
                : noProtocolo
                  ? 'bg-white text-ink-500 shadow-card'
                  : 'text-ink-500/50'

          const estados = [
            feito ? 'registrado' : null,
            ehHoje ? 'hoy' : null,
            conEvento.has(c.iso) ? 'con sesión en vivo' : null,
          ].filter(Boolean)

          return (
            <span
              key={c.iso}
              aria-label={`${c.dia}${estados.length ? `, ${estados.join(', ')}` : ''}`}
              className={`relative flex aspect-square items-center justify-center rounded-xl text-sm font-semibold ${fundo}`}
            >
              {c.dia}
              {ehHoje && feito && (
                <span
                  className="absolute bottom-1 h-1 w-1 rounded-full bg-forest-600"
                  aria-hidden
                />
              )}
              {conEvento.has(c.iso) && (
                <span
                  className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500"
                  aria-hidden
                />
              )}
            </span>
          )
        })}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-ink-700">
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-forest-500" aria-hidden /> Completado
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-honey-400" aria-hidden /> Hoy
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-cream-300" aria-hidden /> Planificado
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden /> En vivo
        </li>
      </ul>
    </div>
  )
}
