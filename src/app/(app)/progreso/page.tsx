import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import {
  getEstadoNM,
  getNumeros,
  getRegistros,
  indiceClaridad,
  temAcessoNM,
} from '@/lib/nm/estado'
import { logrosDe } from '@/lib/nm/logros'
import { NM_TOTAL_DIAS } from '@/lib/nm/protocolo'
import { addDaysISO } from '@/lib/dates'
import { PageHeader } from '@/components/nm/PageHeader'
import { GraficoClaridad, type PontoClaridad } from '@/components/nm/GraficoClaridad'
import { SinAcceso } from '@/components/nm/SinAcceso'
import {
  MedalIcon,
  JarIcon,
  BrainIcon,
  TrendIcon,
  MoonIcon,
  CalendarIcon,
  FlameIcon,
  CheckIcon,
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

  const [estado, registros, numeros] = await Promise.all([
    getEstadoNM(profile.id),
    getRegistros(profile.id),
    getNumeros(profile.id),
  ])

  // Uma coluna por dia do protocolo, do início até hoje — mesmo os dias em
  // branco. Sem eles a curva encolheria e dois registros distantes
  // pareceriam dias seguidos.
  const porFecha = new Map(registros.map((r) => [r.fecha, r]))
  const diasPassados = Math.min(estado.diaReal, NM_TOTAL_DIAS)
  const pontos: PontoClaridad[] = Array.from({ length: diasPassados }, (_, i) => {
    const fecha = addDaysISO(estado.inicioEm, i)
    const r = porFecha.get(fecha)
    return { fecha, valor: r ? indiceClaridad(r) : null }
  })

  const logros = logrosDe(numeros)
  const conquistados = logros.filter((l) => l.conquistado).length

  const TILES = [
    { label: 'días registrados', valor: numeros.diasRegistrados, Icon: CheckIcon },
    { label: 'racha actual', valor: numeros.racha, Icon: FlameIcon },
    { label: 'ejercicios', valor: numeros.ejerciciosHechos, Icon: BrainIcon },
    { label: 'frascos', valor: numeros.frascosPreparados, Icon: JarIcon },
  ]

  return (
    <div>
      <PageHeader titulo="Mi progreso" />

      <div className="space-y-7 px-4 pb-4">
        <section className="card">
          <h2 className="section-title mb-1">Índice de claridad mental</h2>
          <p className="mb-3 text-[13px] text-ink-500">
            El promedio de tu energía, enfoque y calidad del sueño.
          </p>
          <GraficoClaridad pontos={pontos} />
        </section>

        <section className="grid grid-cols-2 gap-3">
          {TILES.map(({ label, valor, Icon }) => (
            <div key={label} className="card text-center">
              <span className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
                <Icon width={20} height={20} />
              </span>
              <p className="font-serif text-3xl font-bold text-ink-900">{valor}</p>
              <p className="text-xs font-semibold text-ink-500">{label}</p>
            </div>
          ))}
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Logros</h2>
            <span className="text-sm font-bold text-honey-700">
              {conquistados} de {logros.length}
            </span>
          </div>

          <ul className="space-y-2">
            {logros.map((l) => {
              const Icon = ICONES_LOGRO[l.icone]
              return (
                <li
                  key={l.slug}
                  className={`flex items-center gap-3 rounded-2xl p-4 shadow-card ${
                    l.conquistado ? 'bg-white' : 'bg-cream-100'
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                      l.conquistado
                        ? 'bg-honey-400 text-ink-900'
                        : 'bg-cream-200 text-ink-500'
                    }`}
                  >
                    <Icon width={22} height={22} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[15px] font-semibold leading-snug ${
                        l.conquistado ? 'text-ink-900' : 'text-ink-700'
                      }`}
                    >
                      {l.titulo}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-snug text-ink-500">
                      {l.descripcion}
                    </p>

                    {/* Barrinha só nos que faltam: no conquistado ela seria
                        sempre 100% e viraria enfeite. */}
                    {!l.conquistado && (
                      <div
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-300"
                        role="img"
                        aria-label={`${Math.round(l.progreso * 100)} por ciento`}
                      >
                        <div
                          className="h-full rounded-full bg-honey-400"
                          style={{ width: `${Math.round(l.progreso * 100)}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {l.conquistado && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-500 text-white">
                      <CheckIcon width={15} height={15} />
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
