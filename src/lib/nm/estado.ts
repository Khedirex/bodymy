import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getActiveEntitlementProductIds } from '@/lib/entitlements'
import { captureException } from '@/lib/observability'
import { todayISO, diffDays, addDaysISO } from '@/lib/dates'
import {
  NM_TOTAL_DIAS,
  NM_DIAS_POR_FRASCO,
  faseDoDia,
  rotinaDoDia,
  type Fase,
  type Tarefa,
} from './protocolo'
import type { NumerosProtocolo } from './logros'

// =====================================================================
// O estado do protocolo de uma aluna — a fonte única de "em que dia ela
// está" e "o que falta hoje".
//
// Toda tela lê daqui. O dia NUNCA é um contador guardado no banco: é
// sempre derivado de `inicio_em`. Um contador escorrega (dois cliques,
// duas abas, um job que roda duas vezes); uma data não.
// =====================================================================

export const NM_PRODUCT_SLUG = 'neuro-miel'

/** A aluna comprou o Neuro Miel? */
export const temAcessoNM = cache(async (userId: string): Promise<boolean> => {
  if (!userId) return false
  const supabase = createClient()
  const ativos = await getActiveEntitlementProductIds(supabase, userId)
  if (ativos.size === 0) return false

  // Sem filtro por `ativo`: esse campo diz se o produto está À VENDA, não
  // se existe. Tirar o Neuro Miel do catálogo um dia não pode derrubar o
  // acesso de quem já pagou.
  const admin = createAdminClient()
  const { data } = await admin
    .from('products')
    .select('id')
    .eq('slug', NM_PRODUCT_SLUG)
    .maybeSingle()

  return data ? ativos.has(data.id as string) : false
})

export interface RegistroDia {
  fecha: string
  animo: number | null
  energia: number | null
  enfoque: number | null
  sueno: number | null
  tareas: string[]
  /** slug da tarefa → hora local "HH:MM" em que foi marcada. */
  horas: Record<string, string>
  nota: string | null
}

export interface EstadoNM {
  /** Data em que o protocolo começou (YYYY-MM-DD). */
  inicioEm: string
  /** Hoje, no fuso do app. */
  hoy: string
  /** Dia do protocolo, limitado a 21 para a tela. */
  dia: number
  /** O dia sem limite — 24 significa que ela passou dos 21. */
  diaReal: number
  terminado: boolean
  fase: Fase
  tareasDeHoy: Tarefa[]
  /** Slugs das tarefas que ela já marcou hoje. */
  hechasHoy: string[]
  /** Hora "HH:MM" de cada tarefa marcada hoje. */
  horasHoy: Record<string, string>
  /** 0..100 — avanço do protocolo inteiro, por tarefas. */
  progreso: number
  frasco: EstadoFrasco
}

export interface EstadoFrasco {
  /** Quando preparou o frasco atual. Null = nunca preparou. */
  preparadoEm: string | null
  /** Dias que ainda rendem. 0 quando acabou ou nunca preparou. */
  diasRestantes: number
  necesitaPreparar: boolean
}

/**
 * Garante a linha de nm_protocolo e devolve a data de início.
 *
 * A inserção é idempotente (ignoreDuplicates): se duas requisições da
 * mesma aluna chegarem juntas no primeiro acesso, a segunda não derruba
 * nem reinicia o protocolo da primeira.
 */
const inicioDoProtocolo = cache(async (userId: string): Promise<string> => {
  const supabase = createClient()
  const { data } = await supabase
    .from('nm_protocolo')
    .select('inicio_em')
    .eq('user_id', userId)
    .maybeSingle()

  if (data?.inicio_em) return data.inicio_em as string

  const hoy = todayISO()
  const { error } = await supabase
    .from('nm_protocolo')
    .upsert({ user_id: userId, inicio_em: hoy }, { onConflict: 'user_id', ignoreDuplicates: true })

  if (error) {
    captureException(new Error(`[nm.inicioDoProtocolo] ${error.message}`), { userId })
    // Mesmo sem conseguir gravar, a tela precisa de um dia: hoje é o
    // palpite certo (dia 1) e a próxima visita tenta gravar de novo.
    return hoy
  }

  // Relê: se a linha já existia e o upsert ignorou, a data boa é a de lá.
  const { data: depois } = await supabase
    .from('nm_protocolo')
    .select('inicio_em')
    .eq('user_id', userId)
    .maybeSingle()

  return (depois?.inicio_em as string) ?? hoy
})

/** Todos os registros de seguimiento da aluna, do mais recente ao mais antigo. */
export const getRegistros = cache(async (userId: string): Promise<RegistroDia[]> => {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('nm_dia')
    .select('fecha, animo, energia, enfoque, sueno, tareas, horas, nota')
    .eq('user_id', userId)
    .order('fecha', { ascending: false })

  if (error) {
    captureException(new Error(`[nm.getRegistros] ${error.message}`), { userId })
    return []
  }
  return (data ?? []).map((r) => ({
    fecha: r.fecha as string,
    animo: r.animo as number | null,
    energia: r.energia as number | null,
    enfoque: r.enfoque as number | null,
    sueno: r.sueno as number | null,
    tareas: (r.tareas as string[] | null) ?? [],
    horas: (r.horas as Record<string, string> | null) ?? {},
    nota: r.nota as string | null,
  }))
})

/** O registro de uma data específica, se existir. */
export async function getRegistro(userId: string, fecha: string): Promise<RegistroDia | null> {
  const todos = await getRegistros(userId)
  return todos.find((r) => r.fecha === fecha) ?? null
}

const getFrasco = cache(async (userId: string, hoy: string): Promise<EstadoFrasco> => {
  const supabase = createClient()
  const { data } = await supabase
    .from('nm_receta')
    .select('preparada_em')
    .eq('user_id', userId)
    .order('preparada_em', { ascending: false })
    .limit(1)
    .maybeSingle()

  const preparadoEm = (data?.preparada_em as string | undefined) ?? null
  if (!preparadoEm) {
    return { preparadoEm: null, diasRestantes: 0, necesitaPreparar: true }
  }

  const usados = diffDays(hoy, preparadoEm)
  const restantes = Math.max(0, NM_DIAS_POR_FRASCO - usados)
  return {
    preparadoEm,
    diasRestantes: restantes,
    // Avisa um dia antes de acabar: preparar leva 24h de descanso, então
    // "acabou hoje" já é tarde demais.
    necesitaPreparar: restantes <= 1,
  }
})

/** O estado completo do protocolo — o que a Home e o Protocolo leem. */
export const getEstadoNM = cache(async (userId: string): Promise<EstadoNM> => {
  const hoy = todayISO()
  const inicioEm = await inicioDoProtocolo(userId)

  // diffDays dá 0 no primeiro dia; o protocolo começa no dia 1.
  const diaReal = Math.max(1, diffDays(hoy, inicioEm) + 1)
  const dia = Math.min(diaReal, NM_TOTAL_DIAS)
  const terminado = diaReal > NM_TOTAL_DIAS

  const [registros, frasco] = await Promise.all([getRegistros(userId), getFrasco(userId, hoy)])

  const registroHoy = registros.find((r) => r.fecha === hoy)
  const hechasHoy = registroHoy?.tareas ?? []
  const horasHoy = registroHoy?.horas ?? {}

  // Avanço por tarefas, não por dias: marcar 2 de 4 num dia vale metade
  // de um dia. O denominador é o protocolo inteiro, sempre 21 dias × 4.
  const feitasTotal = registros.reduce((s, r) => s + r.tareas.length, 0)
  const metaTotal = NM_TOTAL_DIAS * rotinaDoDia(1).length
  const progreso = Math.min(100, Math.round((feitasTotal / metaTotal) * 100))

  return {
    inicioEm,
    hoy,
    dia,
    diaReal,
    terminado,
    fase: faseDoDia(dia),
    tareasDeHoy: rotinaDoDia(dia),
    hechasHoy,
    horasHoy,
    progreso,
    frasco,
  }
})

/**
 * A racha: dias seguidos COM registro, terminando em hoje ou ontem.
 *
 * Aceitar ontem é intencional — quem ainda não abriu o app hoje não deve
 * ver a racha zerada às 9 da manhã; ela só quebra quando um dia inteiro
 * passa em branco.
 */
export function calcularRacha(fechas: string[], hoy: string): number {
  const feitos = new Set(fechas)
  let cursor = feitos.has(hoy) ? hoy : addDaysISO(hoy, -1)
  if (!feitos.has(cursor)) return 0

  let total = 0
  while (feitos.has(cursor)) {
    total += 1
    cursor = addDaysISO(cursor, -1)
  }
  return total
}

/** Quantos exercícios mentais a aluna já concluiu. */
export const contarEjercicios = cache(async (userId: string): Promise<number> => {
  const supabase = createClient()
  const { count } = await supabase
    .from('nm_ejercicio_log')
    .select('ejercicio', { count: 'exact', head: true })
    .eq('user_id', userId)
  return count ?? 0
})

/** Os exercícios concluídos numa data — para marcar o check na sessão. */
export const getEjerciciosDelDia = cache(
  async (userId: string, fecha: string): Promise<string[]> => {
    const supabase = createClient()
    const { data } = await supabase
      .from('nm_ejercicio_log')
      .select('ejercicio')
      .eq('user_id', userId)
      .eq('fecha', fecha)
    return (data ?? []).map((r) => r.ejercicio as string)
  },
)

/** O nível atual de cada exercício interativo desta aluna. */
export const getNiveles = cache(async (userId: string): Promise<Record<string, number>> => {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('nm_ejercicio_nivel')
    .select('ejercicio, nivel')
    .eq('user_id', userId)

  if (error) {
    captureException(new Error(`[nm.getNiveles] ${error.message}`), { userId })
    return {}
  }
  // Exercício sem linha ainda começa no 1 — quem nunca jogou está no
  // primeiro degrau, e inventar isso na tela espalharia o default.
  return Object.fromEntries((data ?? []).map((r) => [r.ejercicio as string, r.nivel as number]))
})

/** Os registros de hoje com pontuação, para a lista mostrar o resultado. */
export const getPuntajesDelDia = cache(
  async (userId: string, fecha: string): Promise<Record<string, number>> => {
    const supabase = createClient()
    const { data } = await supabase
      .from('nm_ejercicio_log')
      .select('ejercicio, puntaje')
      .eq('user_id', userId)
      .eq('fecha', fecha)
      .not('puntaje', 'is', null)
    return Object.fromEntries(
      (data ?? []).map((r) => [r.ejercicio as string, r.puntaje as number]),
    )
  },
)

/** Cartas de nome-rosto que vencem hoje (ou já venceram). */
export const getTarjetasPendientes = cache(async (userId: string): Promise<string[]> => {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('nm_tarjeta')
    .select('tarjeta')
    .eq('user_id', userId)
    .lte('proxima_revision', todayISO())
    .order('proxima_revision', { ascending: true })

  if (error) {
    captureException(new Error(`[nm.getTarjetasPendientes] ${error.message}`), { userId })
    return []
  }
  return (data ?? []).map((t) => t.tarjeta as string)
})

export interface ProgresoEjercicio {
  slug: string
  /** Nível atual na escada adaptativa. */
  nivel: number
  mejorPuntaje: number | null
  sesiones: number
  /** Pontuações em ordem cronológica, para a linha. */
  historia: { fecha: string; puntaje: number }[]
}

/**
 * O avanço por exercício interativo — só os que ela JÁ jogou.
 *
 * Mostrar o catálogo inteiro com zeros faria a tela parecer uma lista de
 * dívidas no primeiro dia. Quem ainda não jogou não tem avanço a ver.
 */
export const getProgresoEjercicios = cache(
  async (userId: string): Promise<ProgresoEjercicio[]> => {
    const supabase = createClient()

    const [{ data: niveles }, { data: logs }] = await Promise.all([
      supabase
        .from('nm_ejercicio_nivel')
        .select('ejercicio, nivel, mejor_puntaje, sesiones')
        .eq('user_id', userId),
      supabase
        .from('nm_ejercicio_log')
        .select('ejercicio, fecha, puntaje')
        .eq('user_id', userId)
        .not('puntaje', 'is', null)
        .order('fecha', { ascending: true }),
    ])

    const historia = new Map<string, { fecha: string; puntaje: number }[]>()
    for (const l of logs ?? []) {
      const slug = l.ejercicio as string
      const arr = historia.get(slug) ?? []
      arr.push({ fecha: l.fecha as string, puntaje: l.puntaje as number })
      historia.set(slug, arr)
    }

    return (niveles ?? [])
      .map((n) => ({
        slug: n.ejercicio as string,
        nivel: (n.nivel as number) ?? 1,
        mejorPuntaje: (n.mejor_puntaje as number | null) ?? null,
        sesiones: (n.sesiones as number) ?? 0,
        historia: historia.get(n.ejercicio as string) ?? [],
      }))
      // Mais jogado primeiro: é onde ela tem mais a ver.
      .sort((a, b) => b.sesiones - a.sesiones)
  },
)

/**
 * Marca que a aluna abriu o app hoje.
 *
 * Chamado do layout autenticado, então vale para qualquer tela. É
 * memorizado por requisição: sem isso, uma página que lesse o estado
 * duas vezes contaria duas visitas.
 *
 * Falha em SILÊNCIO de propósito. Isto é instrumentação: se a gravação
 * der errado, a aluna não pode ver um erro nem ficar sem a tela por
 * causa de uma métrica.
 */
export const registrarVisita = cache(async (userId: string): Promise<void> => {
  if (!userId) return
  const supabase = createClient()
  const agora = new Date().toISOString()
  try {
    // Incrementa sem corrida: duas abas abertas juntas somam duas, em
    // vez de uma sobrescrever a outra.
    const { error } = await supabase.rpc('nm_registrar_visita', {
      p_fecha: todayISO(),
      p_agora: agora,
    })
    if (error) throw error
  } catch (err) {
    captureException(err, { fn: 'nm.registrarVisita', userId })
  }
})

/** Os números que alimentam os logros e a tela de progresso. */
export const getNumeros = cache(async (userId: string): Promise<NumerosProtocolo> => {
  const [estado, registros, ejercicios] = await Promise.all([
    getEstadoNM(userId),
    getRegistros(userId),
    contarEjercicios(userId),
  ])

  const supabase = createClient()
  const { count: frascos } = await supabase
    .from('nm_receta')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)

  return {
    dia: estado.diaReal,
    diasRegistrados: registros.length,
    racha: calcularRacha(
      registros.map((r) => r.fecha),
      estado.hoy,
    ),
    tareasHechas: registros.reduce((s, r) => s + r.tareas.length, 0),
    ejerciciosHechos: ejercicios,
    frascosPreparados: frascos ?? 0,
  }
})

/**
 * Índice de claridad mental de um registro: a média dos três controles.
 *
 * Devolve null quando a aluna não moveu nenhum dos três — média de nada é
 * zero, e zero na linha do gráfico parece queda, não ausência.
 */
export function indiceClaridad(r: RegistroDia): number | null {
  const valores = [r.energia, r.enfoque, r.sueno].filter(
    (v): v is number => typeof v === 'number',
  )
  if (valores.length === 0) return null
  return Math.round(valores.reduce((s, v) => s + v, 0) / valores.length)
}
