import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEstadoNM, getRegistro, temAcessoNM } from '@/lib/nm/estado'
import { NM_TOTAL_DIAS } from '@/lib/nm/protocolo'
import { formatDataBR } from '@/lib/dates'
import { PageHeader } from '@/components/nm/PageHeader'
import { SeguimientoForm } from '@/components/nm/SeguimientoForm'
import { RutinaDiaria } from '@/components/nm/RutinaDiaria'
import { SinAcceso } from '@/components/nm/SinAcceso'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Seguimiento diario — Neuro Miel' }

export default async function SeguimientoPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const estado = await getEstadoNM(profile.id)
  const registro = await getRegistro(profile.id, estado.hoy)

  return (
    <div>
      <PageHeader titulo="Seguimiento diario" voltar="/protocolo" />

      <div className="space-y-8 px-4 pb-4">
        <header>
          <p className="text-sm font-semibold capitalize text-ink-500">
            {formatDataBR(estado.hoy, "EEEE, d 'de' MMMM")}
          </p>
          <h2 className="font-serif text-2xl font-bold text-ink-900">
            {estado.terminado ? 'Después del protocolo' : `Día ${estado.dia} de ${NM_TOTAL_DIAS}`}
          </h2>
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
          <h2 className="section-title mb-3">Lo de hoy</h2>
          <RutinaDiaria tareas={estado.tareasDeHoy} hechas={estado.hechasHoy} />
        </section>
      </div>
    </div>
  )
}
