import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'
import { todayISO } from '@/lib/dates'
import {
  ejercicioPorSlug,
  esInteractivo,
  siguienteNivel,
  NIVEL_MAXIMO,
} from '@/lib/nm/ejercicios'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Marca um ejercicio como concluído hoje (ou desmarca) e, nos
// interativos, guarda a pontuação e move a escada de dificuldade.
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{
    ejercicio?: string
    hecho?: boolean
    segundos?: number
    puntaje?: number
    detalle?: Record<string, unknown>
  }>(request)

  const slug = body?.ejercicio?.trim()
  const ejercicio = slug ? ejercicioPorSlug(slug) : null
  if (!slug || !ejercicio) {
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

    const segundos =
      typeof body?.segundos === 'number' && Number.isFinite(body.segundos)
        ? Math.max(0, Math.round(body.segundos))
        : null

    // A pontuação só existe nos interativos. Num guiado ela seria
    // inventada: não há o que corrigir num escaneo corporal.
    const puntaje =
      esInteractivo(ejercicio) &&
      typeof body?.puntaje === 'number' &&
      Number.isFinite(body.puntaje)
        ? Math.max(0, Math.min(100, Math.round(body.puntaje)))
        : null

    // O nível em que ela JOGOU vem do banco, nunca do cliente: aceitar o
    // nível enviado deixaria qualquer pedido forjado pular a escada toda.
    let nivelJugado = 1
    let nivelNuevo: number | null = null

    if (esInteractivo(ejercicio)) {
      const { data: atual } = await supabase
        .from('nm_ejercicio_nivel')
        .select('nivel, mejor_puntaje, sesiones')
        .eq('user_id', user.id)
        .eq('ejercicio', slug)
        .maybeSingle()

      nivelJugado = (atual?.nivel as number | undefined) ?? 1

      if (puntaje !== null) {
        nivelNuevo = siguienteNivel(ejercicio.motor, nivelJugado, puntaje)
        const mejor = Math.max((atual?.mejor_puntaje as number | undefined) ?? 0, puntaje)

        const { error: nivErr } = await supabase.from('nm_ejercicio_nivel').upsert(
          {
            user_id: user.id,
            ejercicio: slug,
            nivel: Math.min(NIVEL_MAXIMO[ejercicio.motor], nivelNuevo),
            mejor_puntaje: mejor,
            sesiones: ((atual?.sesiones as number | undefined) ?? 0) + 1,
            actualizado_em: new Date().toISOString(),
          },
          { onConflict: 'user_id,ejercicio' },
        )
        if (nivErr) throw nivErr
      }
    }

    // A chave primária é (user_id, fecha, ejercicio): o upsert torna o
    // duplo toque inofensivo em vez de erro 409 na cara da aluna.
    //
    // Repetir o exercício no mesmo dia SOBRESCREVE o registro, e isso é
    // intencional: o log é "o que ela fez hoje", não um histórico de
    // tentativas. O que acumula é o nível, que não se perde.
    const { error } = await supabase.from('nm_ejercicio_log').upsert(
      {
        user_id: user.id,
        fecha,
        ejercicio: slug,
        segundos,
        puntaje,
        nivel: esInteractivo(ejercicio) ? nivelJugado : null,
        detalle: body?.detalle ?? {},
      },
      { onConflict: 'user_id,fecha,ejercicio' },
    )
    if (error) throw error

    return NextResponse.json({
      ok: true,
      hecho: true,
      puntaje,
      nivelJugado,
      // O que a tela usa para dizer "subiste de nivel".
      nivelNuevo,
      subioDeNivel: nivelNuevo !== null && nivelNuevo > nivelJugado,
    })
  } catch (err) {
    captureException(err, { rota: 'nm/ejercicio', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
