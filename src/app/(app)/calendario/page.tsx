import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { calcularRacha, getEstadoNM, getRegistros, temAcessoNM } from '@/lib/nm/estado'
import { getEventos } from '@/lib/nm/eventos'
import { NM_TOTAL_DIAS } from '@/lib/nm/protocolo'
import { formatDataBR } from '@/lib/dates'
import { PageHeader } from '@/components/nm/PageHeader'
import { CalendarioMes } from '@/components/nm/CalendarioMes'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { EmptyState } from '@/components/ui/states'
import { FlameIcon, CalendarIcon, VideoIcon, CheckIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Calendario — Neuro Miel' }

export default async function CalendarioPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const [estado, registros, eventos] = await Promise.all([
    getEstadoNM(profile.id),
    getRegistros(profile.id),
    getEventos(profile.id, 4),
  ])

  const fechas = registros.map((r) => r.fecha)
  const racha = calcularRacha(fechas, estado.hoy)

  return (
    <div>
      <PageHeader titulo="Calendario" />

      <div className="space-y-6 px-4 pb-4">
        {/* Racha e dias registrados */}
        <section className="grid grid-cols-2 gap-3">
          <div className="card text-center">
            <span className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
              <FlameIcon width={20} height={20} />
            </span>
            <p className="font-serif text-3xl font-bold text-ink-900">{racha}</p>
            <p className="text-xs font-semibold text-ink-500">
              día{racha === 1 ? '' : 's'} seguido{racha === 1 ? '' : 's'}
            </p>
          </div>
          <div className="card text-center">
            <span className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">
              <CheckIcon width={20} height={20} />
            </span>
            <p className="font-serif text-3xl font-bold text-ink-900">{registros.length}</p>
            <p className="text-xs font-semibold text-ink-500">días registrados</p>
          </div>
        </section>

        <section className="card">
          <CalendarioMes
            mesISO={estado.hoy}
            registrados={new Set(fechas)}
            hoy={estado.hoy}
            inicioEm={estado.inicioEm}
            totalDias={NM_TOTAL_DIAS}
          />
        </section>

        <section>
          <h2 className="section-title mb-3">Próximos eventos</h2>
          {eventos.length === 0 ? (
            <EmptyState
              titulo="Nada agendado todavía"
              descricao="Cuando programemos una sesión en vivo, aparecerá aquí."
              icone={<CalendarIcon width={28} height={28} />}
            />
          ) : (
            <ul className="space-y-2">
              {eventos.map((e) => (
                <li key={e.id}>
                  <Link
                    href="/soporte"
                    className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card transition active:scale-[0.99]"
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        e.enVivo ? 'bg-forest-600 text-white' : 'bg-honey-50 text-honey-600'
                      }`}
                    >
                      <VideoIcon width={21} height={21} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-snug text-ink-900">
                        {e.titulo}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-ink-500">
                        {e.enVivo ? (
                          <span className="font-bold text-forest-600">En vivo ahora</span>
                        ) : (
                          <>
                            {formatDataBR(e.iniciaEm.slice(0, 10), "EEEE d 'de' MMMM")} ·{' '}
                            {new Date(e.iniciaEm).toLocaleTimeString('es-MX', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </>
                        )}
                      </span>
                    </span>
                    {e.recordando && (
                      <span className="shrink-0 text-[11px] font-bold text-honey-700">
                        Recordar
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
