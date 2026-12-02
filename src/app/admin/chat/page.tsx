import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import { ChatAdmin } from '@/components/admin/ChatAdmin'

export const dynamic = 'force-dynamic'

// Caixa de entrada do suporte: as conversas com mensagem, a mais quente
// no topo. "Quente" = última mensagem é da aluna, ou seja, esperando
// resposta — não a mais recente, que podia ser a nossa própria resposta.
export default async function ChatAdminPage({
  searchParams,
}: {
  searchParams: { aluna?: string }
}) {
  const admin = createAdminClient()

  const { data: mensagens } = await admin
    .from('nm_chat')
    .select('id, user_id, autor, texto, created_at')
    .order('created_at', { ascending: false })
    .limit(500)

  const porAluna = new Map<
    string,
    { ultima: string; autor: string; texto: string | null; total: number }
  >()
  for (const m of mensagens ?? []) {
    const id = m.user_id as string
    const atual = porAluna.get(id)
    if (!atual) {
      porAluna.set(id, {
        ultima: m.created_at as string,
        autor: m.autor as string,
        texto: (m.texto as string | null) ?? null,
        total: 1,
      })
    } else {
      atual.total += 1
    }
  }

  const ids = Array.from(porAluna.keys())
  const nomes = new Map<string, { nome: string | null; email: string | null }>()
  if (ids.length) {
    const { data: perfis } = await admin
      .from('profiles')
      .select('id, nome, email')
      .in('id', ids)
    for (const p of perfis ?? []) {
      nomes.set(p.id as string, {
        nome: (p.nome as string | null) ?? null,
        email: (p.email as string | null) ?? null,
      })
    }
  }

  const conversas = ids
    .map((id) => ({
      alunaId: id,
      nome: nomes.get(id)?.nome ?? null,
      email: nomes.get(id)?.email ?? null,
      ...porAluna.get(id)!,
    }))
    .sort((a, b) => {
      // Esperando resposta primeiro; dentro de cada grupo, a mais recente.
      const aEspera = a.autor === 'aluna' ? 0 : 1
      const bEspera = b.autor === 'aluna' ? 0 : 1
      if (aEspera !== bEspera) return aEspera - bEspera
      return b.ultima.localeCompare(a.ultima)
    })

  const selecionada = searchParams.aluna ?? conversas[0]?.alunaId ?? null

  const { data: conversa } = selecionada
    ? await admin
        .from('nm_chat')
        .select('id, autor, texto, adjunto_nome, adjunto_url, created_at')
        .eq('user_id', selecionada)
        .order('created_at', { ascending: true })
        .limit(200)
    : { data: [] }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold text-slate-900">Chat</h1>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ul className="space-y-1 lg:col-span-1">
          {conversas.length === 0 && (
            <li className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-400">
              Ninguna alumna escribió todavía.
            </li>
          )}
          {conversas.map((c) => (
            <li key={c.alunaId}>
              <Link
                href={`/admin/chat?aluna=${c.alunaId}`}
                className={`block rounded-lg border p-3 text-sm ${
                  c.alunaId === selecionada
                    ? 'border-slate-900 bg-white'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-slate-900">
                    {c.nome ?? c.email ?? '(sin nombre)'}
                  </span>
                  {c.autor === 'aluna' && (
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700">
                      espera
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500">{c.texto ?? '—'}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {new Date(c.ultima).toLocaleString('es-MX', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                  {' · '}
                  {c.total} mensajes
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <div className="lg:col-span-2">
          {selecionada ? (
            <ChatAdmin
              alunaId={selecionada}
              mensagens={(conversa ?? []).map((m) => ({
                id: m.id as string,
                autor: m.autor as 'aluna' | 'equipo',
                texto: (m.texto as string | null) ?? null,
                adjuntoNome: (m.adjunto_nome as string | null) ?? null,
                adjuntoUrl: (m.adjunto_url as string | null) ?? null,
                createdAt: m.created_at as string,
              }))}
            />
          ) : (
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-400">
              Elige una conversación.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
