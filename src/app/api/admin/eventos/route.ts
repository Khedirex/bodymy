import { NextResponse, type NextRequest } from 'next/server'
import { adminApiGuard, adminLog } from '@/lib/admin'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Cria ou apaga uma sessão ao vivo.
//
// Escreve com a service role porque nm_evento é catálogo compartilhado: a
// RLS da tabela dá SELECT a qualquer aluna logada e nenhuma escrita.
export async function POST(request: NextRequest) {
  const guard = await adminApiGuard()
  if (!guard.ok) return guard.res

  const body = (await request.json().catch(() => ({}))) as {
    titulo?: string
    especialista?: string
    descripcion?: string
    iniciaEm?: string
    duracionMin?: number
    url?: string
  }

  const titulo = body.titulo?.trim()
  const iniciaEm = body.iniciaEm?.trim()
  if (!titulo || !iniciaEm) {
    return NextResponse.json({ error: 'faltam_parametros' }, { status: 400 })
  }

  // O input datetime-local manda "2026-12-09T19:00" sem fuso. Sem esta
  // checagem o Postgres aceitaria e a sessão apareceria em outra hora.
  const quando = new Date(iniciaEm)
  if (Number.isNaN(quando.getTime())) {
    return NextResponse.json({ error: 'fecha_invalida' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data, error } = await admin
    .from('nm_evento')
    .insert({
      titulo,
      especialista: body.especialista?.trim() || 'Equipo Neuro Miel',
      descripcion: body.descripcion?.trim() || null,
      inicia_em: quando.toISOString(),
      duracion_min: Math.max(5, Math.min(480, Math.round(body.duracionMin ?? 60))),
      url: body.url?.trim() || null,
    })
    .select('id')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await adminLog({
    adminId: guard.info.adminId,
    acao: 'criar_evento',
    alvoTipo: 'evento',
    alvoId: data.id as string,
    detalhes: { titulo, iniciaEm: quando.toISOString() },
  })

  return NextResponse.json({ ok: true, id: data.id })
}

export async function DELETE(request: NextRequest) {
  const guard = await adminApiGuard()
  if (!guard.ok) return guard.res

  const { id } = (await request.json().catch(() => ({}))) as { id?: string }
  if (!id) return NextResponse.json({ error: 'faltam_parametros' }, { status: 400 })

  const admin = createAdminClient()
  const { error } = await admin.from('nm_evento').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await adminLog({
    adminId: guard.info.adminId,
    acao: 'apagar_evento',
    alvoTipo: 'evento',
    alvoId: id,
    detalhes: {},
  })

  return NextResponse.json({ ok: true })
}
