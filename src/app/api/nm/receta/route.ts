import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'
import { todayISO } from '@/lib/dates'
import { recetaPorSlug } from '@/lib/nm/receta'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Registra que a aluna preparou um frasco.
//
// Um registro por dia, no máximo: o botão "Comenzar preparación" pode ser
// tocado duas vezes, e dois frascos no mesmo dia inflariam o logro
// "frascos preparados" sem ela ter preparado nada a mais.
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{ receta?: string }>(request)
  const slug = body?.receta?.trim()
  if (!slug || !recetaPorSlug(slug)) {
    return NextResponse.json({ erro: 'receta_desconocida' }, { status: 400 })
  }

  try {
    const hoy = todayISO()
    const { data: jaTem } = await supabase
      .from('nm_receta')
      .select('id')
      .eq('user_id', user.id)
      .eq('preparada_em', hoy)
      .maybeSingle()

    if (jaTem) return NextResponse.json({ ok: true, yaRegistrado: true })

    const { error } = await supabase
      .from('nm_receta')
      .insert({ user_id: user.id, receta: slug, preparada_em: hoy })
    if (error) throw error

    return NextResponse.json({ ok: true })
  } catch (err) {
    captureException(err, { rota: 'nm/receta', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
