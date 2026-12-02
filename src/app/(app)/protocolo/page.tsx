import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { FASES, NM_TOTAL_DIAS, NM_MINUTOS_DIA } from '@/lib/nm/protocolo'
import { PageHeader } from '@/components/nm/PageHeader'
import { RutinaDiaria } from '@/components/nm/RutinaDiaria'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { CheckIcon, ClockIcon, JarIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Mi protocolo — Neuro Miel' }

export default async function ProtocoloPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const estado = await getEstadoNM(profile.id)
  const hechas = estado.hechasHoy.length
  const total = estado.tareasDeHoy.length

  return (
    <div>
      <PageHeader titulo="Mi protocolo" />

      <div className="space-y-7 px-4 pb-4">
        {/* As três fases, com a atual destacada. */}
        <section>
          <h2 className="section-title mb-3">Las 3 fases</h2>
          <ol className="space-y-3">
            {FASES.map((f) => {
              const passada = estado.diaReal > f.diaFim
              const atual = f.slug === estado.fase.slug && !estado.terminado
              return (
                <li
                  key={f.slug}
                  className={`flex gap-3 rounded-3xl p-4 shadow-card ${
                    atual ? 'bg-forest-600 text-white' : 'bg-white'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-serif text-lg font-bold ${
                      atual
                        ? 'bg-honey-400 text-ink-900'
                        : passada
                          ? 'bg-forest-100 text-forest-600'
                          : 'bg-cream-100 text-ink-500'
                    }`}
                  >
                    {passada ? <CheckIcon width={20} height={20} /> : f.numero}
                  </span>

                  <div className="min-w-0">
                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        atual ? 'text-honey-200' : 'text-ink-500'
                      }`}
                    >
                      Día {f.diaInicio} – {f.diaFim}
                      {atual && ' · ahora'}
                    </p>
                    <h3
                      className={`font-serif text-lg font-bold ${
                        atual ? 'text-white' : 'text-ink-900'
                      }`}
                    >
                      {f.nome}
                    </h3>
                    <p
                      className={`mt-0.5 text-sm leading-snug ${
                        atual ? 'text-forest-100' : 'text-ink-700'
                      }`}
                    >
                      {f.resumo}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {/* A rotina de hoje. */}
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Rutina diaria</h2>
            <span className="text-sm font-bold text-honey-700">
              {hechas} de {total} listos
            </span>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <span className="chip">
              <ClockIcon width={15} height={15} />
              {NM_MINUTOS_DIA} min al día
            </span>
            <span className="chip">
              {estado.terminado ? 'Protocolo completo' : `Día ${estado.dia} de ${NM_TOTAL_DIAS}`}
            </span>
          </div>

          <RutinaDiaria tareas={estado.tareasDeHoy} hechas={estado.hechasHoy} />
        </section>

        {/* O aviso do frasco só aparece quando é hora: um lembrete fixo
            vira ruído e deixa de ser lido justamente quando importa. */}
        {estado.frasco.necesitaPreparar && (
          <section className="rounded-3xl bg-honey-100 p-5 shadow-card">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-honey-400 text-ink-900">
                <JarIcon width={22} height={22} />
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold text-ink-900">
                  {estado.frasco.preparadoEm ? 'Tu frasco se acaba' : 'Prepara tu primer frasco'}
                </h3>
                <p className="mt-1 text-sm leading-snug text-ink-700">
                  Recuerda que la miel necesita reposar 24 horas antes de la
                  primera cucharada.
                </p>
              </div>
            </div>
            <Link href="/receta" className="btn-primary mt-4 w-full">
              Ver la receta
            </Link>
          </section>
        )}

        <section className="grid grid-cols-2 gap-3">
          <Link href="/ejercicios" className="btn-secondary">
            Ejercicios
          </Link>
          <Link href="/seguimiento" className="btn-secondary">
            Seguimiento
          </Link>
        </section>
      </div>
    </div>
  )
}
