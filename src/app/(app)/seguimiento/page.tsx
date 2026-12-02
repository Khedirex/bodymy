import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import {
  calcularRacha,
  getEstadoNM,
  getRegistro,
  getRegistros,
  temAcessoNM,
} from '@/lib/nm/estado'
import { formatDataBR } from '@/lib/dates'
import { PageHeader } from '@/components/nm/PageHeader'
import { SeguimientoForm } from '@/components/nm/SeguimientoForm'
import { RutinaDiaria } from '@/components/nm/RutinaDiaria'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { FlameIcon, CalendarIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Seguimiento diario — Neuro Miel' }

export default async function SeguimientoPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const [estado, registros] = await Promise.all([
    getEstadoNM(profile.id),
    getRegistros(profile.id),
  ])
  const registro = await getRegistro(profile.id, estado.hoy)
  const racha = calcularRacha(
    registros.map((r) => r.fecha),
    estado.hoy,
  )

  const hechas = estado.hechasHoy.length
  const total = estado.tareasDeHoy.length

  return (
    <div>
      <PageHeader
        titulo="Seguimiento diario"
        voltar="/protocolo"
        acao={
          <a
            href="/calendario"
            aria-label="Ver el calendario"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink-800 shadow-card"
          >
            <CalendarIcon width={20} height={20} />
          </a>
        }
      />

      <div className="space-y-7 px-4 pb-4">
        <header className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink-500 first-letter:uppercase">
              {formatDataBR(estado.hoy, "EEEE, d 'de' MMMM")}
            </p>
            <h2 className="font-serif text-2xl font-bold text-ink-900">Registro de hoy</h2>
          </div>

          {racha > 0 && (
            <span className="chip shrink-0 bg-honey-100 text-honey-700">
              <FlameIcon width={15} height={15} />
              {racha} día{racha === 1 ? '' : 's'}
            </span>
          )}
        </header>

        <SeguimientoForm
          inicial={{
            animo: registro?.animo ?? null,
            energia: registro?.energia ?? null,
            enfoque: registro?.enfoque ?? null,
            sueno: registro?.sueno ?? null,
            nota: registro?.nota ?? '',
          }}
        />

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Checklist del día</h2>
            <span className="text-sm font-bold text-honey-700">
              {hechas}/{total}
            </span>
          </div>
          <RutinaDiaria
            variante="checklist"
            tareas={estado.tareasDeHoy}
            hechas={estado.hechasHoy}
            horas={estado.horasHoy}
          />
        </section>
      </div>
    </div>
  )
}
