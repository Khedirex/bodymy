import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { calcularRacha, getEstadoNM, getRegistros, temAcessoNM } from '@/lib/nm/estado'
import { getEventos } from '@/lib/nm/eventos'
import { NM_TOTAL_DIAS } from '@/lib/nm/protocolo'
import { APP_TZ } from '@/lib/dates'
import { PageHeader } from '@/components/nm/PageHeader'
import { CalendarioMes } from '@/components/nm/CalendarioMes'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { EmptyState } from '@/components/ui/states'
import { FlameIcon, CalendarIcon, ClockIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Calendario — Neuro Miel' }

/** Aceita só AAAA-MM: qualquer outra coisa cai no mês de hoje. */
function mesPedido(bruto: string | undefined, padrao: string): string {
  return bruto && /^\d{4}-(0[1-9]|1[0-2])$/.test(bruto) ? bruto : padrao
}

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: { m?: string }
}) {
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
  const faltam = Math.max(0, NM_TOTAL_DIAS - estado.diaReal + 1)
  const mes = mesPedido(searchParams.m, estado.hoy.slice(0, 7))

  // As datas das sessões, no fuso do app: um evento às 20h de quinta em
  // UTC cairia na sexta sem a conversão, e o ponto vermelho apareceria no
  // dia errado da grade.
  const diaDoEvento = (iso: string) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: APP_TZ }).format(new Date(iso))

  return (
    <div>
      <PageHeader titulo="Calendario" />

      <div className="space-y-6 px-4 pb-4">
        <section className="card">
          <CalendarioMes
            mes={mes}
            registrados={new Set(fechas)}
            conEvento={new Set(eventos.map((e) => diaDoEvento(e.iniciaEm)))}
            hoy={estado.hoy}
            inicioEm={estado.inicioEm}
            totalDias={NM_TOTAL_DIAS}
          />
        </section>

        <section className="grid grid-cols-2 gap-3">
          <div className="card flex items-center gap-2.5 px-4 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
              <FlameIcon width={20} height={20} />
            </span>
            <span className="min-w-0">
              <span className="block font-serif text-xl font-bold leading-tight text-ink-900">
                {racha} día{racha === 1 ? '' : 's'}
              </span>
              <span className="block whitespace-nowrap text-[11px] font-semibold text-ink-500">Racha actual</span>
            </span>
          </div>

          <div className="card flex items-center gap-2.5 px-4 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">
              <ClockIcon width={20} height={20} />
            </span>
            <span className="min-w-0">
              <span className="block font-serif text-xl font-bold leading-tight text-ink-900">
                {estado.terminado ? '—' : `${faltam} día${faltam === 1 ? '' : 's'}`}
              </span>
              <span className="block whitespace-nowrap text-[11px] font-semibold text-ink-500">
                {estado.terminado ? 'Completo' : 'Para terminar'}
              </span>
            </span>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Próximos eventos</h2>
            {eventos.length > 0 && (
              <Link href="/soporte" className="text-sm font-bold text-honey-700">
                Ver todos
              </Link>
            )}
          </div>

          {eventos.length === 0 ? (
            <EmptyState
              titulo="Nada agendado todavía"
              descricao="Cuando programemos una sesión en vivo, aparecerá aquí."
              icone={<CalendarIcon width={28} height={28} />}
            />
          ) : (
            <ul className="space-y-2">
              {eventos.map((e) => {
                const quando = new Date(e.iniciaEm)
                const diaSemana = quando
                  .toLocaleDateString('es-MX', { weekday: 'short', timeZone: APP_TZ })
                  .replace('.', '')
                  .toUpperCase()
                const diaMes = quando.toLocaleDateString('es-MX', {
                  day: 'numeric',
                  timeZone: APP_TZ,
                })

                return (
                  <li key={e.id}>
                    <Link
                      href="/soporte"
                      className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card transition active:scale-[0.99]"
                    >
                      {/* Selo de data: dia da semana + número, como num
                          convite. Vale mais que um ícone de câmera igual
                          para todos os eventos. */}
                      <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-honey-50">
                        <span className="text-[9px] font-bold uppercase leading-none text-honey-700">
                          {diaSemana}
                        </span>
                        <span className="font-serif text-lg font-bold leading-tight text-ink-900">
                          {diaMes}
                        </span>
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 block text-[15px] font-semibold leading-snug text-ink-900">
                          {e.titulo}
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] text-ink-500">
                          {quando.toLocaleTimeString('es-MX', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: false,
                            timeZone: APP_TZ,
                          })}
                          {' · con '}
                          {e.especialista}
                        </span>
                      </span>

                      {e.enVivo ? (
                        <span className="shrink-0 rounded-full bg-red-500 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                          En vivo
                        </span>
                      ) : e.recordando ? (
                        <span className="shrink-0 rounded-full bg-forest-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-forest-700">
                          Recordar
                        </span>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
