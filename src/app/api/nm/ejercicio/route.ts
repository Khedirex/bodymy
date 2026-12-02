import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'
import { todayISO } from '@/lib/dates'
import { ejercicioPorSlug } from '@/lib/nm/ejercicios'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Marca um ejercicio mental como concluído hoje (ou desmarca).
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{ ejercicio?: string; hecho?: boolean; segundos?: number }>(request)
  const slug = body?.ejercicio?.trim()
  if (!slug || !ejercicioPorSlug(slug)) {
    return NextResponse.json({ erro: 'ejercicio_desconocido' }, { status: 400 })
  }

  const fecha = todayISO()

  try {
    if (body?.hecho === false) {
      const { error } = await supabase
        .from('nm_ejercicio_log')
        .delete()
        .eq('user_id', user.id)
        .eq('fecha', fecha)
        .eq('ejercicio', slug)
      if (error) throw error
      return NextResponse.json({ ok: true, hecho: false })
    }

    // A chave primária é (user_id, fecha, ejercicio): o upsert torna o
    // duplo toque inofensivo em vez de erro 409 na cara da aluna.
    const segundos =
      typeof body?.segundos === 'number' && Number.isFinite(body.segundos)
        ? Math.max(0, Math.round(body.segundos))
        : null

    const { error } = await supabase
      .from('nm_ejercicio_log')
      .upsert(
        { user_id: user.id, fecha, ejercicio: slug, segundos },
        { onConflict: 'user_id,fecha,ejercicio' },
      )
    if (error) throw error

    return NextResponse.json({ ok: true, hecho: true })
  } catch (err) {
    captureException(err, { rota: 'nm/ejercicio', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
