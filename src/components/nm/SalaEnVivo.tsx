'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Comentario, Evento } from '@/lib/nm/eventos'
import { VideoIcon, BellIcon, SendIcon } from '@/components/ui/icons'

// A sala da sessão ao vivo: o card da transmissão, os comentários e o
// botão de entrar (ou de ser lembrada, quando ainda não começou).
export function SalaEnVivo({
  evento,
  comentarios: iniciais,
}: {
  evento: Evento
  comentarios: Comentario[]
}) {
  const router = useRouter()
  const [comentarios, setComentarios] = useState(iniciais)
  const [texto, setTexto] = useState('')
  const [recordando, setRecordando] = useState(evento.recordando)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, startTransition] = useTransition()

  const inicial = evento.especialista.trim()[0]?.toUpperCase() ?? 'N'

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    const corpo = texto.trim()
    if (!corpo || enviando) return
    setErro(null)
    setTexto('')

    startTransition(async () => {
      try {
        const res = await fetch('/api/nm/evento', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ accion: 'comentar', eventoId: evento.id, texto: corpo }),
        })
        if (!res.ok) {
          setErro('No pudimos enviar tu pregunta.')
          setTexto(corpo) // devolve o texto: reescrever tudo é pior que o erro
          return
        }
        router.refresh()
        const { comentario } = (await res.json()) as {
          comentario?: { id: string; texto: string; autor_nome: string; created_at: string }
        }
        if (comentario) {
          setComentarios((c) => [
            {
              id: comentario.id,
              texto: comentario.texto,
              autor: comentario.autor_nome || 'Tú',
              createdAt: comentario.created_at,
            },
            ...c,
          ])
        }
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
        setTexto(corpo)
      }
    })
  }

  function alternarLembrete() {
    const ativando = !recordando
    setRecordando(ativando)
    startTransition(async () => {
      try {
        const res = await fetch('/api/nm/evento', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            accion: ativando ? 'recordar' : 'olvidar',
            eventoId: evento.id,
          }),
        })
        if (!res.ok) setRecordando(!ativando)
      } catch {
        setRecordando(!ativando)
      }
    })
  }

  const quando = new Date(evento.iniciaEm)

  return (
    <div className="space-y-4">
      {/* O card da transmissão. */}
      <section className="overflow-hidden rounded-3xl bg-forest-600 shadow-lift">
        <div className="relative flex h-56 items-center justify-center">
          <div className="absolute left-4 top-4 z-10">
            {evento.enVivo ? (
              <span className="flex items-center gap-1.5 rounded-full bg-red-500 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                <span className="h-2 w-2 rounded-full bg-white" aria-hidden />
                En vivo
              </span>
            ) : (
              <span className="rounded-full bg-forest-700 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-100">
                Próxima sesión
              </span>
            )}
          </div>

          {/* Avatar do especialista. */}
          <span
            className="flex h-32 w-32 items-center justify-center rounded-full bg-honey-400 font-serif text-5xl font-bold text-ink-900 ring-8 ring-honey-300/30"
            aria-hidden
          >
            {inicial}
          </span>
        </div>

        <div className="px-5 pb-5">
          <h2 className="font-serif text-xl font-bold text-white">{evento.especialista}</h2>
          <p className="mt-0.5 text-sm text-forest-100">{evento.titulo}</p>
          {evento.descripcion && (
            <p className="mt-2 text-[13px] leading-snug text-forest-200">
              {evento.descripcion}
            </p>
          )}
        </div>
      </section>

      {/* Comentários. */}
      <section className="card">
        <h3 className="section-title mb-3">Comentarios</h3>

        {comentarios.length === 0 ? (
          <p className="pb-2 text-sm text-ink-500">
            Sé la primera en preguntar.
          </p>
        ) : (
          <ul className="mb-4 space-y-3">
            {comentarios.slice(0, 12).map((c) => (
              <li key={c.id} className="flex gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-honey-100 text-sm font-bold text-honey-700"
                  aria-hidden
                >
                  {c.autor[0]?.toUpperCase() ?? 'A'}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-bold text-ink-900">{c.autor}</span>
                  <span className="block text-[14px] leading-snug text-ink-700">{c.texto}</span>
                </span>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={enviar} className="flex items-center gap-2">
          <label htmlFor="pregunta" className="sr-only">
            Escribe tu pregunta
          </label>
          <input
            id="pregunta"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribe tu pregunta…"
            maxLength={500}
            className="input flex-1 bg-cream-50"
          />
          <button
            type="submit"
            disabled={enviando || texto.trim().length === 0}
            aria-label="Enviar pregunta"
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-honey-400 text-ink-900 transition active:scale-95 disabled:opacity-40"
          >
            <SendIcon width={20} height={20} />
          </button>
        </form>

        {erro && (
          <p role="alert" className="mt-2 text-sm font-medium text-honey-700">
            {erro}
          </p>
        )}
      </section>

      {evento.enVivo && evento.url ? (
        <a
          href={evento.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-forest w-full"
        >
          <VideoIcon width={20} height={20} />
          Unirme a la sesión
        </a>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
            <BellIcon width={21} height={21} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-ink-900">
              {quando.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric' })} ·{' '}
              {quando.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false })}
            </span>
            <span className="mt-0.5 block text-[13px] text-ink-500">{evento.titulo}</span>
          </span>
          <button
            type="button"
            onClick={alternarLembrete}
            aria-pressed={recordando}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition active:scale-95 ${
              recordando ? 'bg-forest-500 text-white' : 'bg-honey-100 text-honey-700'
            }`}
          >
            {recordando ? 'Te avisamos' : 'Recordar'}
          </button>
        </div>
      )}
    </div>
  )
}
