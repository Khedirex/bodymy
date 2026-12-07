import { notFound, redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import {
  getEjerciciosDelDia,
  getEstadoNM,
  getNiveles,
  getTarjetasPendientes,
  temAcessoNM,
} from '@/lib/nm/estado'
import { CATEGORIAS, ejercicioPorSlug, semilla } from '@/lib/nm/ejercicios'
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
  const [hechos, niveles, pendientes] = await Promise.all([
    getEjerciciosDelDia(profile.id, estado.hoy),
    getNiveles(profile.id),
    // Só o exercício de nomes usa isto; evitar a consulta nos outros.
    ejercicio.tipo === 'interactivo' && ejercicio.motor === 'nombres-caras'
      ? getTarjetasPendientes(profile.id)
      : Promise.resolve([] as string[]),
  ])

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

        <EjercicioRunner
          ejercicio={ejercicio}
          hecho={hechos.includes(ejercicio.slug)}
          nivel={niveles[ejercicio.slug] ?? 1}
          // A semente amarra o conteúdo ao DIA e ao exercício: a mesma
          // aluna que fecha e reabre vê a mesma lista, e amanhã vê outra.
          semilla={semilla(`${estado.hoy}:${ejercicio.slug}:${profile.id.slice(0, 8)}`)}
          pendientes={pendientes}
        />
      </div>
    </div>
  )
}
