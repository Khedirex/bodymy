'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Mensagem } from '@/lib/nm/chat'

// A conversa aberta, com a caixa de resposta do suporte.
export function ChatAdmin({
  alunaId,
  mensagens,
}: {
  alunaId: string
  mensagens: Mensagem[]
}) {
  const router = useRouter()
  const [texto, setTexto] = useState('')
  const [adjuntoNome, setAdjuntoNome] = useState('')
  const [adjuntoUrl, setAdjuntoUrl] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function responder(e: React.FormEvent) {
    e.preventDefault()
    const corpo = texto.trim()
    if (!corpo) return
    setErro(null)

    startTransition(async () => {
      const res = await fetch('/api/admin/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ alunaId, texto: corpo, adjuntoNome, adjuntoUrl }),
      })
      if (!res.ok) {
        setErro('No se pudo enviar.')
        return
      }
      setTexto('')
      setAdjuntoNome('')
      setAdjuntoUrl('')
      router.refresh()
    })
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <div className="max-h-[52vh] space-y-2 overflow-y-auto p-4">
        {mensagens.length === 0 && (
          <p className="text-sm text-slate-400">Sin mensajes todavía.</p>
        )}
        {mensagens.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.autor === 'equipo' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                m.autor === 'equipo'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-800'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.texto}</p>
              {m.adjuntoUrl && (
                <a
                  href={m.adjuntoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block text-xs underline"
                >
                  📎 {m.adjuntoNome ?? 'archivo'}
                </a>
              )}
              <p
                className={`mt-1 text-[11px] ${
                  m.autor === 'equipo' ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {new Date(m.createdAt).toLocaleString('es-MX', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
              </p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={responder} className="space-y-2 border-t border-slate-200 p-4">
        <textarea
          rows={3}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Responder como Equipo Neuro Miel…"
          className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            value={adjuntoNome}
            onChange={(e) => setAdjuntoNome(e.target.value)}
            placeholder="Nombre del archivo (opcional)"
            className="rounded border border-slate-300 px-2 py-1.5 text-sm"
          />
          <input
            type="url"
            value={adjuntoUrl}
            onChange={(e) => setAdjuntoUrl(e.target.value)}
            placeholder="https://… (opcional)"
            className="rounded border border-slate-300 px-2 py-1.5 text-sm"
          />
        </div>
        {erro && <p className="text-xs font-medium text-red-600">{erro}</p>}
        <button
          type="submit"
          disabled={pending || texto.trim().length === 0}
          className="rounded bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? 'Enviando…' : 'Responder'}
        </button>
      </form>
    </div>
  )
}
