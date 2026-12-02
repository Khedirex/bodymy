import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { temAcessoNM } from '@/lib/nm/estado'
import { LISTA_COMPRAS } from '@/lib/nm/extras'
import { PageHeader } from '@/components/nm/PageHeader'
import { ListaCompras } from '@/components/nm/ListaCompras'
import { SinAcceso } from '@/components/nm/SinAcceso'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Lista de compras — Neuro Miel' }

export default async function ComprasPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  return (
    <div>
      <PageHeader titulo="Lista de compras" voltar="/extras" />

      <div className="space-y-6 px-4 pb-4">
        <p className="text-[15px] leading-relaxed text-ink-700">
          Todo lo que necesitas para las 3 semanas. Lo que marques se guarda
          en este celular.
        </p>
        <ListaCompras grupos={LISTA_COMPRAS} />
      </div>
    </div>
  )
}
