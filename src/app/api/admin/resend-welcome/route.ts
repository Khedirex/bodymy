import { NextResponse, type NextRequest } from 'next/server'
import { adminApiGuard, adminLog } from '@/lib/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendWelcomeEmail } from '@/lib/email'
import { env } from '@/lib/env'
import { NM_PRODUCT_SLUG } from '@/lib/nm/estado'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Reenvia o e-mail de boas-vindas (com link de acesso) para a aluna.
export async function POST(request: NextRequest) {
  const guard = await adminApiGuard()
  if (!guard.ok) return guard.res

  const { alunaId } = (await request.json().catch(() => ({}))) as { alunaId?: string }
  if (!alunaId) return NextResponse.json({ error: 'faltam_parametros' }, { status: 400 })

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('nome, email')
    .eq('id', alunaId)
    .maybeSingle()
  const email = profile?.email as string | undefined
  if (!email) return NextResponse.json({ error: 'aluna_sem_email' }, { status: 400 })

  // Nome do produto liberado (para o corpo do e-mail). O Neuro Miel tem
  // preferência quando ela tem mais de um: é o produto do app.
  const { data: ents } = await admin
    .from('entitlements')
    .select('product:products(id, slug, nome)')
    .eq('user_id', alunaId)
    .eq('status', 'ativo')
  const prods = (ents ?? []).map(
    (e) => e.product as unknown as { id?: string; slug?: string; nome?: string },
  )
  const escolhido = prods.find((p) => p?.slug === NM_PRODUCT_SLUG) ?? prods[0]
  const programaNome = escolhido?.nome ?? 'tu programa'
  const produtoSlug = escolhido?.slug

  // Gera o magic link.
  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: { redirectTo: `${env.appUrl}/auth/callback?next=/bem-vinda` },
  })
  if (linkErr || !linkData.properties?.action_link) {
    return NextResponse.json({ error: 'erro_ao_gerar_link' }, { status: 500 })
  }

  const envio = await sendWelcomeEmail({
    to: email,
    nome: (profile?.nome as string) ?? null,
    programaNome,
    magicLink: linkData.properties.action_link,
    produtoSlug,
  })

  // Carimba o resultado para a lista "compras sin correo de acceso" do painel
  // refletir a realidade — senão o reenvio some da tela sem ter saído.
  await admin
    .from('entitlements')
    .update(
      envio.ok
        ? { acesso_email_em: new Date().toISOString(), acesso_email_erro: null }
        : {
            acesso_email_erro: (envio.skipped
              ? 'resend_nao_configurado'
              : `resend_erro:${envio.status ?? '?'}:${envio.message}`
            ).slice(0, 500),
          },
    )
    .eq('user_id', alunaId)
    .eq('status', 'ativo')

  await adminLog({
    adminId: guard.info.adminId,
    acao: 'reenviar_email_acesso',
    alvoTipo: 'aluna',
    alvoId: alunaId,
    detalhes: { email, enviado: envio.ok },
  })

  if (!envio.ok) {
    const motivo = envio.skipped ? 'resend_nao_configurado' : envio.message
    return NextResponse.json({ error: `email_nao_enviado:${motivo}` }, { status: 502 })
  }
  return NextResponse.json({ ok: true, mensagem: 'E-mail de acesso reenviado.' })
}
