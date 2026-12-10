import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import {
  getEstadoNM,
  getNumeros,
  getProgresoEjercicios,
  getRegistros,
  indiceClaridad,
  temAcessoNM,
} from '@/lib/nm/estado'
import { claridadBase, getPerfilNM } from '@/lib/nm/perfil'
import { logrosDe } from '@/lib/nm/logros'
import { NM_TOTAL_DIAS } from '@/lib/nm/protocolo'
import { addDaysISO } from '@/lib/dates'
import { PageHeader } from '@/components/nm/PageHeader'
import { GraficoClaridad, type PontoClaridad } from '@/components/nm/GraficoClaridad'
import { ProgresoEjercicios } from '@/components/nm/ProgresoEjercicios'
import { SinAcceso } from '@/components/nm/SinAcceso'
import {
  MedalIcon,
  JarIcon,
  BrainIcon,
  TrendIcon,
  MoonIcon,
  CalendarIcon,
  FlameIcon,
  ClipboardIcon,
  LockIcon,
} from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Mi progreso — Neuro Miel' }

const ICONES_LOGRO = {
  medal: MedalIcon,
  jar: JarIcon,
  brain: BrainIcon,
  trend: TrendIcon,
  moon: MoonIcon,
  calendar: CalendarIcon,
} as const

export default async function ProgresoPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const [estado, registros, numeros, progresoEjercicios, perfil] = await Promise.all([
    getEstadoNM(profile.id),
    getRegistros(profile.id),
    getNumeros(profile.id),
    getProgresoEjercicios(profile.id),
    getPerfilNM(profile.id),
  ])

  // Uma coluna por dia do protocolo, do início até hoje — mesmo os dias em
  // branco. Sem eles a curva encolheria e dois registros distantes
  // pareceriam dias seguidos.
  const porFecha = new Map(registros.map((r) => [r.fecha, r]))
  const diasPassados = Math.min(estado.diaReal, NM_TOTAL_DIAS)
  const pontos: PontoClaridad[] = Array.from({ length: diasPassados }, (_, i) => {
    const r = porFecha.get(addDaysISO(estado.inicioEm, i))
    return { dia: i + 1, valor: r ? indiceClaridad(r) : null }
  })

  // O día 0: a linha de base que ela deu no questionário de entrada, pela
  // mesma média dos três controles. É o único ponto que existe ANTES de
  // ela registrar nada, e é o que transforma "67" em "empezaste en 42".
  const base = claridadBase(perfil)
  if (base !== null) pontos.unshift({ dia: 0, valor: base })

  const logros = logrosDe(numeros)
  const conquistados = logros.filter((l) => l.conquistado).length

  const TILES = [
    {
      label: 'Días completados',
      valor: `${numeros.diasRegistrados}/${NM_TOTAL_DIAS}`,
      Icon: ClipboardIcon,
      tom: 'honey' as const,
    },
    {
      label: 'Días de racha',
      valor: String(numeros.racha),
      Icon: FlameIcon,
      tom: 'forest' as const,
    },
    {
      label: 'Frascos preparados',
      valor: String(numeros.frascosPreparados),
      Icon: JarIcon,
      tom: 'honey' as const,
    },
    {
      label: 'Ejercicios hechos',
      valor: String(numeros.ejerciciosHechos),
      Icon: BrainIcon,
      tom: 'forest' as const,
    },
  ]

  return (
    <div>
      <PageHeader titulo="Mi progreso" />

      <div className="space-y-6 px-4 pb-4">
        <section className="card">
          <h2 className="text-[15px] font-semibold text-ink-700">Índice de claridad mental</h2>
          <div className="mt-1">
            <GraficoClaridad
              pontos={pontos}
              totalDias={NM_TOTAL_DIAS}
              diaInicial={base === null ? 1 : 0}
            />
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3">
          {TILES.map(({ label, valor, Icon, tom }) => (
            <div key={label} className="card flex items-center gap-3 py-4">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                  tom === 'honey'
                    ? 'bg-honey-50 text-honey-600'
                    : 'bg-forest-50 text-forest-600'
                }`}
              >
                <Icon width={21} height={21} />
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-2xl font-bold leading-tight text-ink-900">
                  {valor}
                </span>
                <span className="block text-[12px] font-semibold leading-tight text-ink-500">
                  {label}
                </span>
              </span>
            </div>
          ))}
        </section>

        <ProgresoEjercicios progreso={progresoEjercicios} />

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Logros</h2>
            <span className="text-sm font-bold text-honey-700">
              {conquistados} de {logros.length}
            </span>
          </div>

          {/* Grade de selos, não lista: o que a aluna quer aqui é ver de
              relance quantos já tem e qual é o próximo. A descrição vai no
              title/aria, para não transformar a grade em parede de texto. */}
          <ul className="grid grid-cols-4 gap-3">
            {logros.map((l) => {
              const Icon = ICONES_LOGRO[l.icone]
              const pct = Math.round(l.progreso * 100)
              return (
                <li key={l.slug} className="flex flex-col items-center gap-1.5 text-center">
                  <span
                    title={l.descripcion}
                    aria-label={
                      l.conquistado
                        ? `${l.titulo}: conquistado. ${l.descripcion}`
                        : `${l.titulo}: ${pct} por ciento. ${l.descripcion}`
                    }
                    className={`relative flex h-[58px] w-full items-center justify-center rounded-2xl ${
                      l.conquistado
                        ? 'bg-honey-100 text-honey-600'
                        : 'bg-cream-200 text-ink-500/60'
                    }`}
                  >
                    {l.conquistado ? (
                      <Icon width={26} height={26} />
                    ) : (
                      <LockIcon width={20} height={20} />
                    )}

                    {/* Quem está perto ganha um anel de avanço no pé do
                        selo: é o que responde "qual é o próximo?". */}
                    {!l.conquistado && pct > 0 && (
                      <span
                        className="absolute inset-x-2 bottom-1.5 h-1 overflow-hidden rounded-full bg-cream-300"
                        aria-hidden
                      >
                        <span
                          className="block h-full rounded-full bg-honey-400"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                    )}
                  </span>

                  <span
                    className={`text-[11px] font-semibold leading-tight ${
                      l.conquistado ? 'text-ink-800' : 'text-ink-500'
                    }`}
                  >
                    {l.titulo}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
