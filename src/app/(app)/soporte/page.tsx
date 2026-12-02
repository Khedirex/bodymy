import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { temAcessoNM } from '@/lib/nm/estado'
import { getComentarios, getEventos } from '@/lib/nm/eventos'
import { formatDataBR } from '@/lib/dates'
import { PageHeader } from '@/components/nm/PageHeader'
import { SalaEnVivo } from '@/components/nm/SalaEnVivo'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { EmptyState } from '@/components/ui/states'
import { VideoIcon, UserIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Soporte en vivo — Neuro Miel' }

export default async function SoportePage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const eventos = await getEventos(profile.id, 5)

  // A sessão da tela é a que está no ar; sem nenhuma no ar, a próxima.
  const principal = eventos.find((e) => e.enVivo) ?? eventos[0] ?? null
  const proximos = eventos.filter((e) => e.id !== principal?.id)
  const comentarios = principal ? await getComentarios(principal.id) : []

  return (
    <div>
      <PageHeader
        titulo="Soporte en vivo"
        voltar="/calendario"
        acao={
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink-800 shadow-card">
            <UserIcon width={20} height={20} />
          </span>
        }
      />

      <div className="space-y-6 px-4 pb-4">
        {!principal ? (
          <EmptyState
            titulo="Nada en vivo ahora"
            descricao="Cuando programemos la próxima sesión, aparecerá aquí y podrás pedir que te recordemos."
            icone={<VideoIcon width={28} height={28} />}
          />
        ) : (
          <SalaEnVivo evento={principal} comentarios={comentarios} />
        )}

        {proximos.length > 0 && (
          <section>
            <h2 className="section-title mb-3">Próximas sesiones</h2>
            <ul className="space-y-2">
              {proximos.map((e) => (
                <li
                  key={e.id}
                  className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
                    <VideoIcon width={21} height={21} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold leading-snug text-ink-900">
                      {e.titulo}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-ink-500">
                      {formatDataBR(e.iniciaEm.slice(0, 10), "EEEE d 'de' MMMM")} ·{' '}
                      {new Date(e.iniciaEm).toLocaleTimeString('es-MX', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
