import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { captureException } from '@/lib/observability'

// =====================================================================
// As sessões ao vivo (Soporte en vivo e os "próximos eventos" do
// Calendario).
// =====================================================================

export interface Evento {
  id: string
  titulo: string
  especialista: string
  descripcion: string | null
  iniciaEm: string
  duracionMin: number
  url: string | null
  /** True enquanto o horário da sessão está correndo. */
  enVivo: boolean
  recordando: boolean
}

/**
 * "Ao vivo" é calculado do horário, não de um campo que alguém precise
 * ligar e desligar: um botão de live esquecido ligado é pior do que não
 * ter live nenhuma.
 */
function estaNoAr(iniciaEm: string, duracionMin: number, agora: number): boolean {
  const inicio = new Date(iniciaEm).getTime()
  return agora >= inicio && agora < inicio + duracionMin * 60_000
}

/** Próximas sessões (e a que está no ar), da mais próxima em diante. */
export const getEventos = cache(async (userId: string, limite = 6): Promise<Evento[]> => {
  const supabase = createClient()
  const agora = Date.now()

  // Busca a partir de uma janela para trás: uma sessão que começou há 20
  // minutos ainda está no ar e precisa aparecer no topo.
  const desde = new Date(agora - 4 * 60 * 60_000).toISOString()

  const { data, error } = await supabase
    .from('nm_evento')
    .select('id, titulo, especialista, descripcion, inicia_em, duracion_min, url')
    .gte('inicia_em', desde)
    .order('inicia_em', { ascending: true })
    .limit(limite)

  if (error) {
    captureException(new Error(`[nm.getEventos] ${error.message}`), { userId })
    return []
  }

  const eventos = data ?? []
  if (eventos.length === 0) return []

  const { data: lembretes } = await supabase
    .from('nm_evento_recordatorio')
    .select('evento_id')
    .eq('user_id', userId)
    .in(
      'evento_id',
      eventos.map((e) => e.id as string),
    )
  const marcados = new Set((lembretes ?? []).map((r) => r.evento_id as string))

  return eventos.map((e) => ({
    id: e.id as string,
    titulo: e.titulo as string,
    especialista: e.especialista as string,
    descripcion: (e.descripcion as string | null) ?? null,
    iniciaEm: e.inicia_em as string,
    duracionMin: e.duracion_min as number,
    url: (e.url as string | null) ?? null,
    enVivo: estaNoAr(e.inicia_em as string, e.duracion_min as number, agora),
    recordando: marcados.has(e.id as string),
  }))
})

export interface Comentario {
  id: string
  texto: string
  autor: string
  createdAt: string
}

/** Os comentários de uma sessão, do mais recente para o mais antigo. */
export async function getComentarios(eventoId: string, limite = 30): Promise<Comentario[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('nm_evento_comentario')
    .select('id, texto, autor_nome, created_at')
    .eq('evento_id', eventoId)
    .order('created_at', { ascending: false })
    .limit(limite)

  if (error) {
    captureException(new Error(`[nm.getComentarios] ${error.message}`), { eventoId })
    return []
  }

  return (data ?? []).map((c) => ({
    id: c.id as string,
    texto: c.texto as string,
    autor: (c.autor_nome as string) || 'Alumna',
    createdAt: c.created_at as string,
  }))
}

/**
 * Nome curto para a sala: primeiro nome + inicial do sobrenome.
 *
 * Gravado junto com o comentário porque a RLS de `profiles` é own-row —
 * e deve continuar sendo. Ver a migração nm_comentario_autor_nome.
 */
export function nomeDeExibicao(nome: string | null): string {
  const partes = (nome ?? '').trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return 'Alumna'
  if (partes.length === 1) return partes[0]
  return `${partes[0]} ${partes[1][0].toUpperCase()}.`
}
