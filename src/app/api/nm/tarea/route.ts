import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo } from '@/lib/nm/api'
import { captureException } from '@/lib/observability'
import { todayISO, APP_TZ } from '@/lib/dates'
import { getEstadoNM } from '@/lib/nm/estado'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Marca/desmarca uma tarefa do dia.
//
// A lista de slugs é lida e reescrita inteira, e não com array_append: o
// append duplicaria o slug se a aluna tocasse duas vezes com a rede lenta,
// e "2 de 4" viraria "3 de 4" sem ela ter feito nada.
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<{ slug?: string; hecha?: boolean }>(request)
  const slug = body?.slug?.trim()
  if (!slug) return NextResponse.json({ erro: 'slug_invalido' }, { status: 400 })

  try {
    const estado = await getEstadoNM(user.id)

    // Só aceita um slug que exista na rotina de hoje: sem isso, qualquer
    // string entraria no array e inflaria o progresso.
    if (!estado.tareasDeHoy.some((t) => t.slug === slug)) {
      return NextResponse.json({ erro: 'tarea_desconocida' }, { status: 400 })
    }

    const fecha = todayISO()
    const atuais = new Set(estado.hechasHoy)
    if (body?.hecha === false) atuais.delete(slug)
    else atuais.add(slug)

    const tareas = estado.tareasDeHoy.filter((t) => atuais.has(t.slug)).map((t) => t.slug)

    // A hora é do servidor, no fuso do app: do cliente, um relógio torto
    // marcaria "tomé mi miel a las 03:14".
    const horas: Record<string, string> = { ...estado.horasHoy }
    if (atuais.has(slug)) {
      // Só grava na PRIMEIRA marcação: desmarcar e marcar de novo não deve
      // reescrever "tomé a las 07:32" para a hora do conserto.
      horas[slug] ??= new Intl.DateTimeFormat('es-MX', {
        timeZone: APP_TZ,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date())
    } else {
      delete horas[slug]
    }

    const { error } = await supabase.from('nm_dia').upsert(
      { user_id: user.id, fecha, tareas, horas, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,fecha' },
    )
    if (error) throw error

    return NextResponse.json({ ok: true, tareas, horas })
  } catch (err) {
    captureException(err, { rota: 'nm/tarea', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
