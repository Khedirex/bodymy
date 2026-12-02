import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { captureException } from '@/lib/observability'

export interface Mensagem {
  id: string
  autor: 'aluna' | 'equipo'
  texto: string | null
  adjuntoNome: string | null
  adjuntoUrl: string | null
  createdAt: string
}

/**
 * A conversa da aluna com o Equipo Neuro Miel, da mais antiga para a mais
 * recente — a ordem em que uma conversa se lê.
 *
 * O limite é alto e sem paginação de propósito: é um canal de suporte de
 * um protocolo de 21 dias, não uma caixa de entrada. Se um dia passar
 * disso, entra cursor por created_at.
 */
export async function getMensagens(userId: string, limite = 200): Promise<Mensagem[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('nm_chat')
    .select('id, autor, texto, adjunto_nome, adjunto_url, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(limite)

  if (error) {
    captureException(new Error(`[nm.getMensagens] ${error.message}`), { userId })
    return []
  }

  return (data ?? []).map((m) => ({
    id: m.id as string,
    autor: m.autor as 'aluna' | 'equipo',
    texto: (m.texto as string | null) ?? null,
    adjuntoNome: (m.adjunto_nome as string | null) ?? null,
    adjuntoUrl: (m.adjunto_url as string | null) ?? null,
    createdAt: m.created_at as string,
  }))
}
