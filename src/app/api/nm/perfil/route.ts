import { NextResponse, type NextRequest } from 'next/server'
import { guardNM, lerCorpo, pct } from '@/lib/nm/api'
import { ALERTAS, CONTROLES_BASE, MOLESTIAS, RANGOS_EDAD } from '@/lib/nm/perfil'
import { captureException } from '@/lib/observability'
import { todayISO } from '@/lib/dates'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Corpo = {
  edadRango?: unknown
  molestia?: unknown
  base?: Record<string, unknown>
  alertas?: Record<string, unknown>
}

/** Só devolve o valor se ele existir na lista da tela. */
function daLista(valor: unknown, lista: readonly { valor: string }[]): string | null {
  if (typeof valor !== 'string') return null
  return lista.some((o) => o.valor === valor) ? valor : null
}

// Grava o questionário de entrada e ATIVA o protocolo.
//
// A âncora do protocolo nasce aqui, e não no fim do onboarding: é este o
// momento em que sabemos que ela pode começar. Quem respondeu que é
// alérgica ao mel vê o aviso antes deste pedido sair, e quem abandonou o
// questionário no meio não fica com um dia 1 contando sozinho.
export async function POST(request: NextRequest) {
  const guard = await guardNM()
  if (!guard.ok) return guard.res
  const { user, supabase } = guard

  const body = await lerCorpo<Corpo>(request)
  if (!body) return NextResponse.json({ erro: 'json_invalido' }, { status: 400 })

  const edadRango = daLista(body.edadRango, RANGOS_EDAD)
  const molestia = daLista(body.molestia, MOLESTIAS)
  if (!edadRango || !molestia) {
    return NextResponse.json({ erro: 'respostas_incompletas' }, { status: 400 })
  }

  const base = body.base ?? {}
  const alertas = body.alertas ?? {}

  const payload: Record<string, unknown> = {
    user_id: user.id,
    edad_rango: edadRango,
    molestia,
    completado_em: new Date().toISOString(),
    // Guarda a resposta crua junto. Se amanhã uma pergunta mudar de
    // nome ou de opções, o que ela respondeu hoje continua legível.
    respuestas: { edadRango, molestia, base, alertas, versao: 1 },
  }
  for (const { campo } of CONTROLES_BASE) {
    payload[`base_${campo}`] = pct(base[campo])
  }
  for (const { campo } of ALERTAS) {
    payload[campo] = alertas[campo] === true
  }

  try {
    // upsert: reenviar o questionário corrige a resposta em vez de
    // estourar na chave primária.
    const { error } = await supabase
      .from('nm_perfil')
      .upsert(payload, { onConflict: 'user_id' })
    if (error) throw error

    // ignoreDuplicates: quem já está no dia 12 e só agora respondeu o
    // questionário não volta para o dia 1.
    const { error: protoErr } = await supabase
      .from('nm_protocolo')
      .upsert(
        { user_id: user.id, inicio_em: todayISO() },
        { onConflict: 'user_id', ignoreDuplicates: true },
      )
    if (protoErr) throw protoErr

    return NextResponse.json({ ok: true })
  } catch (err) {
    captureException(err, { rota: 'nm/perfil', userId: user.id })
    return NextResponse.json({ erro: 'falha_ao_salvar' }, { status: 500 })
  }
}
