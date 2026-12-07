import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'
import { todayISO, addDaysISO } from '@/lib/dates'
import { tarjetaPorSlug } from '@/lib/nm/ejercicios-contenido'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// A escada de dias da recuperação espaçada.
//
// Intervalos crescentes, que é de onde vem o efeito duradouro: rever
// amanhã, depois em 3 dias, 7, 14, 30. Quem erra volta um degrau, nunca
// até o começo — cair para o zero por um lapso faz a aluna reaprender o
// que ela quase sabia, e é assim que um baralho vira trabalho infinito.
const DIAS = [1, 3, 7, 14, 30]

// Guarda o resultado de uma sessão de 'nombres-caras' e reagenda cada carta.
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{
    resultados?: { tarjeta?: string; acerto?: boolean }[]
  }>(request)

  const resultados = (body?.resultados ?? []).filter(
    (r) => typeof r?.tarjeta === 'string' && tarjetaPorSlug(r.tarjeta as string),
  )
  if (resultados.length === 0) {
    return NextResponse.json({ erro: 'sin_resultados' }, { status: 400 })
  }

  const hoy = todayISO()

  try {
    const slugs = resultados.map((r) => r.tarjeta as string)
    const { data: atuais } = await supabase
      .from('nm_tarjeta')
      .select('tarjeta, paso, aciertos, fallos')
      .eq('user_id', user.id)
      .in('tarjeta', slugs)

    const porSlug = new Map((atuais ?? []).map((t) => [t.tarjeta as string, t]))

    const linhas = resultados.map((r) => {
      const slug = r.tarjeta as string
      const anterior = porSlug.get(slug)
      const pasoAnterior = (anterior?.paso as number | undefined) ?? -1
      const acerto = r.acerto === true

      const paso = acerto
        ? Math.min(DIAS.length - 1, pasoAnterior + 1)
        : Math.max(0, pasoAnterior - 1)

      return {
        user_id: user.id,
        tarjeta: slug,
        paso,
        proxima_revision: addDaysISO(hoy, DIAS[paso]),
        aciertos: ((anterior?.aciertos as number | undefined) ?? 0) + (acerto ? 1 : 0),
        fallos: ((anterior?.fallos as number | undefined) ?? 0) + (acerto ? 0 : 1),
        actualizado_em: new Date().toISOString(),
      }
    })

    const { error } = await supabase
      .from('nm_tarjeta')
      .upsert(linhas, { onConflict: 'user_id,tarjeta' })
    if (error) throw error

    return NextResponse.json({ ok: true, guardadas: linhas.length })
  } catch (err) {
    captureException(err, { rota: 'nm/tarjetas', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
