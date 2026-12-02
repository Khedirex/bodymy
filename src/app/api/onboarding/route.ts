import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { captureException } from '@/lib/observability'
import { todayISO } from '@/lib/dates'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Fecha o onboarding e ancora o protocolo no dia de hoje.
//
// A âncora nasce aqui, e não no primeiro acesso à Home, porque é este o
// momento em que a aluna DECIDE começar: quem compra na sexta e só abre o
// app na segunda começa no dia 1 da segunda, não no dia 4.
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

    // ignoreDuplicates: reabrir o onboarding não reinicia o protocolo de
    // quem já está no dia 12.
    const { error: protoErr } = await supabase
      .from('nm_protocolo')
      .upsert(
        { user_id: user.id, inicio_em: todayISO() },
        { onConflict: 'user_id', ignoreDuplicates: true },
      )
    if (protoErr) throw protoErr

    return NextResponse.json({ ok: true })
  } catch (err) {
    captureException(err, { rota: 'onboarding' })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
