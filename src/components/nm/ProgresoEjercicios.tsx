import Link from 'next/link'
import type { ProgresoEjercicio } from '@/lib/nm/estado'
import { ejercicioPorSlug, esInteractivo, NIVEL_MAXIMO } from '@/lib/nm/ejercicios'
import {
  BrainIcon,
  SparkleIcon,
  WindIcon,
  BookIcon,
  PulseIcon,
  UserIcon,
  ChevronRight,
} from '@/components/ui/icons'

const ICONES = {
  brain: BrainIcon,
  sparkle: SparkleIcon,
  wind: WindIcon,
  book: BookIcon,
  pulse: PulseIcon,
  user: UserIcon,
} as const

/**
 * Linha das últimas pontuações.
 *
 * Escala fixa de 0 a 100, e não ajustada ao mínimo e máximo dela: numa
 * escala automática, variar entre 71 e 74 desenharia a mesma subida
 * dramática que variar entre 10 e 90. A régua tem de ser a mesma sempre.
 */
function Linha({ pontos }: { pontos: number[] }) {
  const L = 150
  const A = 34
  const P = 3

  if (pontos.length === 1) {
    return (
      <svg viewBox={`0 0 ${L} ${A}`} className="h-9 w-full" aria-hidden>
        <circle cx={L / 2} cy={A - P - (pontos[0] / 100) * (A - P * 2)} r="3.5" fill="#D99114" />
      </svg>
    )
  }

  const x = (i: number) => P + (i / (pontos.length - 1)) * (L - P * 2)
  const y = (v: number) => A - P - (v / 100) * (A - P * 2)
  const d = pontos.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')

  return (
    <svg viewBox={`0 0 ${L} ${A}`} className="h-9 w-full" aria-hidden>
      <path d={d} fill="none" stroke="#E9A82A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(pontos.length - 1)} cy={y(pontos[pontos.length - 1])} r="3.5" fill="#2D5440" />
    </svg>
  )
}

// A seção de avanço por exercício.
//
// O texto fala do EXERCÍCIO, nunca do cérebro: a evidência diz que o
// ganho é na tarefa treinada, e prometer mais do que isso na tela seria
// vender o que não se entrega.
export function ProgresoEjercicios({ progreso }: { progreso: ProgresoEjercicio[] }) {
  const comHistoria = progreso.filter((p) => p.historia.length > 0)
  if (comHistoria.length === 0) return null

  return (
    <section>
      <h2 className="section-title mb-1">Tus ejercicios</h2>
      <p className="mb-3 text-[13px] leading-snug text-ink-500">
        Cuánto has avanzado en cada uno. La dificultad sube sola cuando lo
        haces bien.
      </p>

      <ul className="space-y-2">
        {comHistoria.map((p) => {
          const e = ejercicioPorSlug(p.slug)
          if (!e || !esInteractivo(e)) return null
          const Icon = ICONES[e.icone]
          const ultimas = p.historia.slice(-12).map((h) => h.puntaje)
          const ultimo = ultimas[ultimas.length - 1]

          return (
            <li key={p.slug}>
              <Link
                href={`/ejercicios/${p.slug}`}
                className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-card transition active:scale-[0.99]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
                  <Icon width={21} height={21} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[15px] font-semibold text-ink-900">
                      {e.titulo}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-honey-700">
                      Nivel {p.nivel}/{NIVEL_MAXIMO[e.motor]}
                    </span>
                  </span>

                  <span className="mt-1 block">
                    <Linha pontos={ultimas} />
                  </span>

                  <span className="mt-0.5 block text-[12px] text-ink-500">
                    Último {ultimo} · mejor {p.mejorPuntaje ?? ultimo} ·{' '}
                    {p.sesiones} {p.sesiones === 1 ? 'sesión' : 'sesiones'}
                  </span>
                </span>

                <ChevronRight width={18} height={18} className="shrink-0 text-ink-500" />
              </Link>
            </li>
          )
        })}
      </ul>

      {/* O enquadramento honesto. A evidência mostra ganho na tarefa
          treinada; transferência para a vida é fraca. Dizer isso aqui
          custa uma linha e evita vender o que não se entrega. */}
      <p className="mt-3 text-[12px] leading-snug text-ink-500">
        Estos números miden tu avance en cada ejercicio, que es lo que de
        verdad se entrena con la práctica.
      </p>
    </section>
  )
}
