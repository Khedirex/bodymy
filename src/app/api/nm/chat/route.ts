import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_TEXTO = 4000

// Envia uma mensagem da aluna para o Equipo Neuro Miel.
//
// O autor é fixado em 'aluna' aqui E na policy de RLS. A policy é a que
// vale: mesmo que esta rota fosse contornada, ninguém consegue inserir
// uma mensagem assinada pelo "equipo".
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{ texto?: string }>(request)
  const texto = (body?.texto ?? '').slice(0, MAX_TEXTO).trim()
  if (!texto) return NextResponse.json({ erro: 'texto_vacio' }, { status: 400 })

  try {
    const { data, error } = await supabase
      .from('nm_chat')
      .insert({ user_id: user.id, autor: 'aluna', texto })
      .select('id, autor, texto, created_at')
      .single()
    if (error) throw error
    return NextResponse.json({ ok: true, mensaje: data })
  } catch (err) {
    captureException(err, { rota: 'nm/chat', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_enviar' }, { status: 500 })
  }
}
