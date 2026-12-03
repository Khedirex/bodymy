import { createAdminClient } from '@/lib/supabase/admin'
import { NM_PRODUCT_SLUG } from '@/lib/nm/estado'
import { ObrigadoView } from './ObrigadoView'
import { SUPORTE_EMAIL, emailDosParams } from './params'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Bienvenida a Neuro Miel 🍯' }

// Página pública pós-compra. Aceita ?email= e ?produto=<slug>.
//
// Sem slug cai no Neuro Miel, que é o produto do app: um link de checkout
// antigo, sem o parâmetro, continua levando a uma página coerente em vez de
// "tu programa" genérico.
export default async function ObrigadoPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>
}) {
  const email = emailDosParams(searchParams)

  const bruto = searchParams.produto ?? searchParams.product
  const slug = (Array.isArray(bruto) ? bruto[0] : bruto)?.trim().toLowerCase() || NM_PRODUCT_SLUG

  let produtoNome = 'Neuro Miel'
  try {
    const admin = createAdminClient()
    // Sem filtro por `ativo`: o campo diz se está à venda, e aqui a compra
    // já aconteceu.
    const { data } = await admin
      .from('products')
      .select('nome')
      .eq('slug', slug)
      .limit(1)
      .maybeSingle()
    if (data?.nome) produtoNome = data.nome as string
  } catch {
    /* mantém o fallback */
  }

  const ehNeuroMiel = slug === NM_PRODUCT_SLUG

  return (
    <ObrigadoView
      email={email}
      produtoNome={produtoNome}
      suporteEmail={SUPORTE_EMAIL}
      moduloHref={ehNeuroMiel ? '/protocolo' : undefined}
      moduloChamada={
        ehNeuroMiel
          ? 'Tu protocolo de 21 días ya está montado: la rutina del día, la receta del frasco y los ejercicios mentales.'
          : undefined
      }
      // O PDF fica disponível AQUI, antes do login — é o único momento em
      // que ela já pagou e ainda não tem conta. Se o e-mail de acesso
      // atrasar, ela sai desta página com a receita e o passo a passo na
      // mão em vez de sair sem nada.
      guia={
        ehNeuroMiel
          ? {
              url: '/guias/neuro-miel-guia-de-acceso.pdf',
              arquivo: 'neuro-miel-guia-de-acceso.pdf',
              titulo: 'Tu guía de acceso en PDF',
              ondeNoApp: 'El día a día lo sigues en la app, en "Mi protocolo".',
            }
          : undefined
      }
    />
  )
}
