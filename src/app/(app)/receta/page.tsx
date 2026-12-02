import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { RECETA_PRINCIPAL, VARIACIONES, recetaPorSlug } from '@/lib/nm/receta'
import { PageHeader } from '@/components/nm/PageHeader'
import { PreparacionReceta } from '@/components/nm/PreparacionReceta'
import { FrascoArte } from '@/components/nm/FrascoArte'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { ClockIcon } from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Receta — Neuro Miel' }

export default async function RecetaPage({
  searchParams,
}: {
  searchParams: { r?: string }
}) {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const receta = (searchParams.r ? recetaPorSlug(searchParams.r) : null) ?? RECETA_PRINCIPAL
  const estado = await getEstadoNM(profile.id)
  const outras = [RECETA_PRINCIPAL, ...VARIACIONES].filter((r) => r.slug !== receta.slug)

  return (
    <div>
      {/* Capa: o frasco sobre o degradê de mel, com a seta por cima. */}
      <div className="relative bg-gradient-to-b from-honey-300 to-honey-200 pb-10">
        <div className="absolute inset-x-0 top-0 z-10">
          <PageHeader
            voltar="/protocolo"
            acao={
              <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-ink-800 shadow-card">
                <ClockIcon width={14} height={14} />
                {receta.minutos} min
              </span>
            }
          />
        </div>
        <div className="flex justify-center pt-24">
          <FrascoArte />
        </div>
      </div>

      {/* A folha branca sobe por cima da capa. */}
      <div className="relative -mt-6 rounded-t-[2rem] bg-cream-50 px-4 pb-4 pt-6">
        <span className="chip bg-honey-100 uppercase tracking-wide text-honey-700">
          {receta.etiqueta}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-ink-900">
          {receta.nombre}
        </h1>
        <p className="mt-1 text-[15px] text-ink-700">{receta.resumo}</p>

        {estado.frasco.preparadoEm && !estado.frasco.necesitaPreparar && (
          <p className="mt-3 rounded-2xl bg-forest-50 px-4 py-3 text-sm text-forest-700">
            Tu frasco actual todavía rinde {estado.frasco.diasRestantes} día
            {estado.frasco.diasRestantes === 1 ? '' : 's'}.
          </p>
        )}

        <div className="mt-6">
          <PreparacionReceta receta={receta} />
        </div>

        <section className="mt-9">
          <h2 className="section-title mb-3">Otras recetas</h2>
          <ul className="space-y-2">
            {outras.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/receta?r=${r.slug}`}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card transition active:scale-[0.99]"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-ink-900">
                      {r.nombre}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-ink-500">{r.resumo}</span>
                  </span>
                  <span className="shrink-0 text-xs font-bold text-honey-700">
                    {r.minutos} min
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
