'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import type { Mensagem } from '@/lib/nm/chat'
import { ChevronLeft, SendIcon, BookIcon } from '@/components/ui/icons'

// A tela de chat ocupa a altura toda e rola só a lista de mensagens: a
// caixa de escrever fica sempre à vista, acima da tab bar.
export function ChatSala({ mensagens: iniciais }: { mensagens: Mensagem[] }) {
  const [mensagens, setMensagens] = useState(iniciais)
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, startTransition] = useTransition()
  const fim = useRef<HTMLDivElement>(null)

  // Rola para a última mensagem a cada nova. 'auto' e não 'smooth' na
  // primeira pintura: animar a rolagem ao abrir a tela faz o histórico
  // passar correndo na frente de quem só quer ler a última resposta.
  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'end' })
  }, [mensagens.length])

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    const corpo = texto.trim()
    if (!corpo || enviando) return
    setErro(null)
    setTexto('')

    startTransition(async () => {
      try {
        const res = await fetch('/api/nm/chat', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ texto: corpo }),
        })
        if (!res.ok) {
          setErro('No pudimos enviar tu mensaje.')
          setTexto(corpo)
          return
        }
        const { mensaje } = (await res.json()) as {
          mensaje?: { id: string; autor: string; texto: string; created_at: string }
        }
        if (mensaje) {
          setMensagens((m) => [
            ...m,
            {
              id: mensaje.id,
              autor: 'aluna',
              texto: mensaje.texto,
              adjuntoNome: null,
              adjuntoUrl: null,
              createdAt: mensaje.created_at,
            },
          ])
        }
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
        setTexto(corpo)
      }
    })
  }

  return (
    <div className="flex h-[calc(100dvh-5.5rem)] flex-col">
      {/* Cabeçalho da conversa */}
      <header className="flex items-center gap-3 border-b border-cream-200 px-4 py-3">
        <Link
          href="/"
          aria-label="Volver"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-ink-800 shadow-card"
        >
          <ChevronLeft width={20} height={20} />
        </Link>

        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-honey-400 font-serif text-lg font-bold text-ink-900">
          N
          <span
            className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-cream-50 bg-forest-500"
            aria-hidden
          />
        </span>

        <span className="min-w-0">
          <span className="block font-serif text-lg font-bold leading-tight text-ink-900">
            Equipo Neuro Miel
          </span>
          <span className="block text-[13px] font-medium text-forest-600">
            En línea · responde en minutos
          </span>
        </span>
      </header>

      {/* Mensagens */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {mensagens.length === 0 ? (
          <div className="rounded-3xl bg-white p-5 text-center shadow-card">
            <p className="font-serif text-lg font-bold text-ink-900">
              ¿En qué te ayudamos?
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
              Pregúntanos lo que quieras sobre la receta, la rutina o los
              ejercicios. Te respondemos aquí mismo.
            </p>
          </div>
        ) : (
          mensagens.map((m) => <Burbuja key={m.id} mensagem={m} />)
        )}
        <div ref={fim} />
      </div>

      {erro && (
        <p role="alert" className="px-4 pb-1 text-sm font-medium text-honey-700">
          {erro}
        </p>
      )}

      {/* Caixa de escrever */}
      <form
        onSubmit={enviar}
        className="flex items-center gap-2 border-t border-cream-200 px-4 py-3"
      >
        <label htmlFor="mensaje" className="sr-only">
          Escribe un mensaje
        </label>
        <input
          id="mensaje"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe un mensaje…"
          maxLength={4000}
          className="input flex-1 bg-white"
        />
        <button
          type="submit"
          disabled={enviando || texto.trim().length === 0}
          aria-label="Enviar mensaje"
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-honey-400 text-ink-900 transition active:scale-95 disabled:opacity-40"
        >
          <SendIcon width={20} height={20} />
        </button>
      </form>
    </div>
  )
}

function Burbuja({ mensagem: m }: { mensagem: Mensagem }) {
  const minha = m.autor === 'aluna'
  const hora = new Date(m.createdAt).toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  return (
    <div className={`flex ${minha ? 'justify-end' : 'justify-start'}`}>
      <div className="max-w-[82%]">
        {m.texto && (
          <div
            className={`rounded-2xl px-4 py-3 ${
              minha
                ? 'rounded-br-md bg-honey-400 text-ink-900'
                : 'rounded-bl-md bg-white text-ink-800 shadow-card'
            }`}
          >
            <p className="whitespace-pre-wrap text-[15px] leading-snug">{m.texto}</p>
            <p
              className={`mt-1 text-right text-[11px] ${
                minha ? 'text-ink-800/70' : 'text-ink-500'
              }`}
            >
              {hora}
            </p>
          </div>
        )}

        {m.adjuntoUrl && (
          <a
            href={m.adjuntoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-1.5 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card ${
              minha ? 'ml-auto' : ''
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-honey-50 text-honey-600">
              <BookIcon width={19} height={19} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink-900">
              {m.adjuntoNome ?? 'Archivo'}
            </span>
            <span className="shrink-0 rounded-lg bg-honey-100 px-3 py-1.5 text-xs font-bold text-honey-700">
              Ver
            </span>
          </a>
        )}
      </div>
    </div>
  )
}
