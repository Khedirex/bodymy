import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo, pct } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'
import { todayISO } from '@/lib/dates'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_NOTA = 2000

// Salva o seguimiento de um dia: ânimo, os três controles e a nota.
//
// A data vem do servidor, nunca do cliente: um celular com a data errada
// (ou um pedido forjado) gravaria o registro em outro dia e bagunçaria a
// racha e o gráfico.
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{
    animo?: number
    energia?: number
    enfoque?: number
    sueno?: number
    nota?: string
  }>(request)
  if (!body) return NextResponse.json({ erro: 'json_invalido' }, { status: 400 })

  const animo =
    typeof body.animo === 'number' && body.animo >= 1 && body.animo <= 5
      ? Math.round(body.animo)
      : null

  // undefined = "não mexi neste campo"; null = "limpei". Só o que veio é
  // gravado, para um salvamento parcial não apagar o resto do registro.
  const payload: Record<string, unknown> = {
    user_id: user.id,
    fecha: todayISO(),
    updated_at: new Date().toISOString(),
  }
  if (body.animo !== undefined) payload.animo = animo
  if (body.energia !== undefined) payload.energia = pct(body.energia)
  if (body.enfoque !== undefined) payload.enfoque = pct(body.enfoque)
  if (body.sueno !== undefined) payload.sueno = pct(body.sueno)
  if (body.nota !== undefined) {
    const nota = String(body.nota).slice(0, MAX_NOTA).trim()
    payload.nota = nota.length > 0 ? nota : null
  }

  try {
    const { error } = await supabase
      .from('nm_dia')
      .upsert(payload, { onConflict: 'user_id,fecha' })
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (err) {
    captureException(err, { rota: 'nm/seguimiento', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
