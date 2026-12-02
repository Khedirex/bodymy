'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Receta } from '@/lib/nm/receta'
import { CheckIcon, PlayIcon, ChevronLeft, ChevronRight } from '@/components/ui/icons'

// A parte interativa da receita: o checklist dos ingredientes e o passo a
// passo. Fica no cliente porque é tudo toque; o cabeçalho e o conteúdo da
// receita são renderizados no servidor, na página.
//
// O checklist NÃO vai para o banco de propósito: é uma lista de "já peguei
// isso da despensa", vale para os 10 minutos da preparação e não é
// progresso da aluna. O que é registrado é a preparação concluída.
export function PreparacionReceta({ receta }: { receta: Receta }) {
  const router = useRouter()
  const [listos, setListos] = useState<string[]>([])
  const [paso, setPaso] = useState(0)
  const [enMarcha, setEnMarcha] = useState(false)
  const [pending, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)
  const [hecho, setHecho] = useState(false)

  const total = receta.pasos.length
  const ultimo = paso === total - 1

  function alternar(slug: string) {
    setListos((l) => (l.includes(slug) ? l.filter((s) => s !== slug) : [...l, slug]))
  }

  function registrar() {
    setErro(null)
    startTransition(async () => {
      try {
        const res = await fetch('/api/nm/receta', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ receta: receta.slug }),
        })
        if (!res.ok) {
          setErro('No pudimos registrarlo. Intenta de nuevo.')
          return
        }
        setHecho(true)
        router.refresh()
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
      }
    })
  }

  return (
    <div className="space-y-7">
      <section>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="section-title">Ingredientes</h2>
          <span className="text-sm font-bold text-honey-700">
            {listos.length} de {receta.ingredientes.length} listos
          </span>
        </div>

        <ul className="space-y-1">
          {receta.ingredientes.map((ing) => {
            const marcado = listos.includes(ing.slug)
            return (
              <li key={ing.slug}>
                <button
                  type="button"
                  onClick={() => alternar(ing.slug)}
                  aria-pressed={marcado}
                  className="flex w-full items-center gap-3 rounded-2xl px-1 py-2.5 text-left transition active:scale-[0.99]"
                >
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${
                      marcado
                        ? 'border-forest-500 bg-forest-500 text-white'
                        : 'border-cream-300 bg-white'
                    }`}
                  >
                    {marcado && <CheckIcon width={15} height={15} />}
                  </span>
                  <span
                    className={`w-[72px] shrink-0 text-[15px] font-bold ${
                      marcado ? 'text-ink-500' : 'text-ink-900'
                    }`}
                  >
                    {ing.cantidad}
                  </span>
                  <span
                    className={`min-w-0 flex-1 text-[15px] leading-snug ${
                      marcado ? 'text-ink-500 line-through' : 'text-ink-800'
                    }`}
                  >
                    {ing.nombre}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* O passo a passo. Antes de começar mostra só o primeiro, como
          prévia; depois vira o navegador de passos. */}
      <section
        className="rounded-3xl border-2 border-dashed border-honey-300 bg-honey-50 p-5"
        aria-live="polite"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-wider text-honey-700">
            Paso {paso + 1} de {total}
          </p>
          <div className="flex gap-1.5" aria-hidden>
            {receta.pasos.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === paso ? 'w-6 bg-honey-500' : 'w-1.5 bg-honey-200'
                }`}
              />
            ))}
          </div>
        </div>

        <h3 className="mt-2 font-serif text-xl font-bold text-ink-900">
          {receta.pasos[paso].titulo}
        </h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink-700">
          {receta.pasos[paso].detalhe}
        </p>

        {enMarcha && (
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setPaso((p) => Math.max(0, p - 1))}
              disabled={paso === 0}
              className="btn-secondary flex-1 disabled:opacity-40"
            >
              <ChevronLeft width={18} height={18} />
              Anterior
            </button>
            {!ultimo && (
              <button
                type="button"
                onClick={() => setPaso((p) => Math.min(total - 1, p + 1))}
                className="btn-secondary flex-1"
              >
                Siguiente
                <ChevronRight width={18} height={18} />
              </button>
            )}
          </div>
        )}
      </section>

      {erro && (
        <p role="alert" className="text-sm font-medium text-honey-700">
          {erro}
        </p>
      )}

      {hecho ? (
        <div className="rounded-3xl bg-forest-50 p-5 text-center">
          <span className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-forest-500 text-white">
            <CheckIcon width={24} height={24} />
          </span>
          <p className="font-serif text-lg font-bold text-ink-900">Frasco registrado</p>
          <p className="mt-1 text-sm text-ink-700">
            Déjalo reposar 24 horas. Te rinde para los próximos 7 días.
          </p>
        </div>
      ) : !enMarcha ? (
        <button type="button" className="btn-primary w-full" onClick={() => setEnMarcha(true)}>
          <PlayIcon width={20} height={20} />
          Comenzar preparación
        </button>
      ) : (
        <button
          type="button"
          className="btn-forest w-full"
          disabled={pending}
          onClick={registrar}
        >
          {pending ? 'Registrando…' : 'Ya preparé mi frasco'}
        </button>
      )}
    </div>
  )
}
