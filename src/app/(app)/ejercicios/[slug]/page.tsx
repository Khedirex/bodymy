import { notFound, redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEjerciciosDelDia, getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { CATEGORIAS, ejercicioPorSlug } from '@/lib/nm/ejercicios'
import { PageHeader } from '@/components/nm/PageHeader'
import { EjercicioRunner } from '@/components/nm/EjercicioRunner'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { ClockIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const e = ejercicioPorSlug(params.slug)
  return { title: e ? `${e.titulo} — Neuro Miel` : 'Ejercicio — Neuro Miel' }
}

export default async function EjercicioPage({ params }: { params: { slug: string } }) {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const ejercicio = ejercicioPorSlug(params.slug)
  if (!ejercicio) notFound()

  const estado = await getEstadoNM(profile.id)
  const hechos = await getEjerciciosDelDia(profile.id, estado.hoy)
  const categoria = CATEGORIAS.find((c) => c.slug === ejercicio.categoria)

  return (
    <div>
      <PageHeader titulo={categoria?.label} voltar="/ejercicios" />

      <div className="space-y-6 px-4 pb-4">
        <header>
          <div className="flex flex-wrap gap-2">
            <span className="chip">
              <ClockIcon width={15} height={15} />
              {ejercicio.minutos} min
            </span>
            <span className="chip">{ejercicio.dificultad}</span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-ink-900">
            {ejercicio.titulo}
          </h1>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-700">{ejercicio.consigna}</p>
        </header>

        <EjercicioRunner ejercicio={ejercicio} hecho={hechos.includes(ejercicio.slug)} />
      </div>
    </div>
  )
}
