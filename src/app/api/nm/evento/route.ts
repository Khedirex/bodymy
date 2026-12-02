import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'
import { nomeDeExibicao } from '@/lib/nm/eventos'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_COMENTARIO = 500

// Duas ações da tela de Soporte en vivo: pedir lembrete e comentar.
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{
    accion?: 'recordar' | 'olvidar' | 'comentar'
    eventoId?: string
    texto?: string
  }>(request)
  const eventoId = body?.eventoId?.trim()
  if (!eventoId) return NextResponse.json({ erro: 'evento_invalido' }, { status: 400 })

  try {
    if (body?.accion === 'olvidar') {
      const { error } = await supabase
        .from('nm_evento_recordatorio')
        .delete()
        .eq('user_id', user.id)
        .eq('evento_id', eventoId)
      if (error) throw error
      return NextResponse.json({ ok: true, recordando: false })
    }

    if (body?.accion === 'comentar') {
      const texto = (body.texto ?? '').slice(0, MAX_COMENTARIO).trim()
      if (!texto) return NextResponse.json({ erro: 'texto_vacio' }, { status: 400 })
      // O nome vai gravado no comentário: a RLS de profiles é own-row, e
      // sem isso a sala inteira apareceria como "Alumna".
      const { data: perfil } = await supabase
        .from('profiles')
        .select('nome')
        .eq('id', user.id)
        .maybeSingle()

      const { data, error } = await supabase
        .from('nm_evento_comentario')
        .insert({
          user_id: user.id,
          evento_id: eventoId,
          texto,
          autor_nome: nomeDeExibicao((perfil?.nome as string | null) ?? null),
        })
        .select('id, texto, autor_nome, created_at')
        .single()
      if (error) throw error
      return NextResponse.json({ ok: true, comentario: data })
    }

    const { error } = await supabase
      .from('nm_evento_recordatorio')
      .upsert({ user_id: user.id, evento_id: eventoId }, { onConflict: 'user_id,evento_id' })
    if (error) throw error
    return NextResponse.json({ ok: true, recordando: true })
  } catch (err) {
    captureException(err, { rota: 'nm/evento', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
