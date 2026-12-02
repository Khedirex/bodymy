import { NextResponse, type NextRequest } from 'next/server'
import { adminApiGuard, adminLog } from '@/lib/admin'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_TEXTO = 4000

// Resposta do Equipo Neuro Miel a uma aluna.
//
// Só por aqui nasce uma mensagem com autor 'equipo': a policy de INSERT
// de nm_chat exige autor = 'aluna' para quem está autenticado, e a service
// role (que passa por cima da RLS) só é usada depois do guard de admin.
export async function POST(request: NextRequest) {
  const guard = await adminApiGuard()
  if (!guard.ok) return guard.res

  const body = (await request.json().catch(() => ({}))) as {
    alunaId?: string
    texto?: string
    adjuntoNome?: string
    adjuntoUrl?: string
  }

  const alunaId = body.alunaId?.trim()
  const texto = (body.texto ?? '').slice(0, MAX_TEXTO).trim()
  if (!alunaId || !texto) {
    return NextResponse.json({ error: 'faltam_parametros' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { error } = await admin.from('nm_chat').insert({
    user_id: alunaId,
    autor: 'equipo',
    texto,
    adjunto_nome: body.adjuntoNome?.trim() || null,
    adjunto_url: body.adjuntoUrl?.trim() || null,
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await adminLog({
    adminId: guard.info.adminId,
    acao: 'responder_chat',
    alvoTipo: 'aluna',
    alvoId: alunaId,
    detalhes: { tamanho: texto.length },
  })

  return NextResponse.json({ ok: true })
}
