import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEjerciciosDelDia, getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { EJERCICIOS, ejercicioDelDia, sesionDelDia } from '@/lib/nm/ejercicios'
import { PageHeader } from '@/components/nm/PageHeader'
import { ListaEjercicios } from '@/components/nm/ListaEjercicios'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { PlayIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Ejercicios mentales — Neuro Miel' }

export default async function EjerciciosPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const estado = await getEstadoNM(profile.id)
  const hechos = await getEjerciciosDelDia(profile.id, estado.hoy)
  const destaque = ejercicioDelDia(estado.dia)

  return (
    <div>
      <PageHeader titulo="Ejercicios mentales" voltar="/protocolo" />

      <div className="space-y-6 px-4 pb-4">
        {destaque && (
          <Link
            href={`/ejercicios/${destaque.slug}`}
            className="relative block overflow-hidden rounded-3xl bg-honey-500 p-5 shadow-lift transition active:scale-[0.99]"
          >
            {/* Favo d'água no canto — decoração, atrás do texto. */}
            <svg
              className="pointer-events-none absolute -right-6 -top-4 text-honey-400"
              width="180"
              height="180"
              viewBox="0 0 100 100"
              fill="none"
              aria-hidden
            >
              <path
                d="M50 6 L86 27 L86 69 L50 90 L14 69 L14 27 Z"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                d="M50 26 L68 37 L68 59 L50 70 L32 59 L32 37 Z"
                stroke="currentColor"
                strokeWidth="3"
              />
            </svg>

            <div className="relative">
              <span className="inline-block rounded-full bg-honey-300/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink-900">
                Ejercicio del día
              </span>
              <h2 className="mt-3 max-w-[14ch] font-serif text-2xl font-bold leading-tight text-ink-900">
                {destaque.titulo}
              </h2>
              <p className="mt-1.5 text-sm text-ink-800">{destaque.consigna}</p>

              <span className="mt-4 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink-900">
                  <PlayIcon width={20} height={20} />
                </span>
                <span className="text-[15px] font-bold text-ink-900">
                  Empezar · {destaque.minutos} min
                </span>
              </span>
            </div>
          </Link>
        )}

        <ListaEjercicios
          sesion={sesionDelDia(estado.dia)}
          catalogo={EJERCICIOS}
          hechos={hechos}
        />
      </div>
    </div>
  )
}
