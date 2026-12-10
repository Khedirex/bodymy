import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { captureException } from '@/lib/observability'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Fecha o onboarding.
//
// NÃO ancora o protocolo: a âncora nasce no questionário de entrada
// (/api/nm/perfil), que é a última porta antes do app. Quem vê as boas-
// vindas e abandona o questionário não pode ficar com um dia 1 contando
// sozinho — ela voltaria no dia 6 de um protocolo que nunca começou.
export async function POST() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ erro: 'nao_autenticado' }, { status: 401 })

  try {
    const { error } = await supabase
      .from('profiles')
      .update({ onboarding_completo: true })
      .eq('id', user.id)
    if (error) throw error

    return NextResponse.json({ ok: true })
  } catch (err) {
    captureException(err, { rota: 'onboarding' })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
