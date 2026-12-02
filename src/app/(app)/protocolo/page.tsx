import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { FASES, NM_TOTAL_DIAS, NM_MINUTOS_DIA } from '@/lib/nm/protocolo'
import { PageHeader } from '@/components/nm/PageHeader'
import { RutinaDiaria } from '@/components/nm/RutinaDiaria'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { FrascoArte } from '@/components/nm/FrascoArte'
import { CheckIcon, JarIcon } from '@/components/ui/icons'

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
        {/* Capa do protocolo: o que ela comprou, em uma linha. */}
        <section className="flex items-center gap-3">
          <span className="shrink-0">
            <FrascoArte tamanho={64} />
          </span>
          <span className="min-w-0">
            <h1 className="font-serif text-2xl font-bold leading-tight text-ink-900">
              Protocolo Neuro&nbsp;Miel
            </h1>
            <p className="mt-0.5 text-[13px] font-medium text-ink-500">
              {NM_TOTAL_DIAS} días · {FASES.length} fases · {NM_MINUTOS_DIA} min al día
            </p>
          </span>
        </section>

        {/* As três fases, com a atual destacada. */}
        <section>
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

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`font-serif text-lg font-bold leading-tight ${
                          atual ? 'text-white' : 'text-ink-900'
                        }`}
                      >
                        Fase {f.numero} · {f.nome}
                      </h3>

                      {/* O selo diz em que pé está a fase sem obrigar a
                          comparar o número do dia com o intervalo. */}
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          atual
                            ? 'bg-honey-400 text-ink-900'
                            : passada
                              ? 'bg-forest-100 text-forest-700'
                              : 'bg-cream-200 text-ink-500'
                        }`}
                      >
                        {atual ? 'En curso' : passada ? 'Completada' : 'Próximamente'}
                      </span>
                    </div>

                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        atual ? 'text-honey-200' : 'text-ink-500'
                      }`}
                    >
                      Días {f.diaInicio}–{f.diaFim}
                    </p>
                    <p
                      className={`mt-1 text-sm leading-snug ${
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
            <h2 className="section-title">
              Rutina diaria{!estado.terminado && ` · Día ${estado.dia}`}
            </h2>
            <span className="text-sm font-bold text-honey-700">
              {hechas} de {total} listos
            </span>
          </div>

          <RutinaDiaria
            tareas={estado.tareasDeHoy}
            hechas={estado.hechasHoy}
            horas={estado.horasHoy}
          />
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
