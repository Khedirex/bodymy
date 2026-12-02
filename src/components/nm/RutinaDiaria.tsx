'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { MOMENTOS, type Tarefa } from '@/lib/nm/protocolo'
import { DropIcon, BrainIcon, WaterIcon, MoonIcon, CheckIcon } from '@/components/ui/icons'

const ICONES = { drop: DropIcon, brain: BrainIcon, water: WaterIcon, moon: MoonIcon } as const

// A rotina de hoje, marcável.
//
// useOptimistic: o check aparece no toque, antes da resposta do servidor.
// Se o POST falhar, o React desfaz sozinho ao fim da transição e a tela
// volta ao que o banco tem — nada de "marquei e sumiu depois".
export function RutinaDiaria({
  tareas,
  hechas,
  readOnly = false,
}: {
  tareas: Tarefa[]
  hechas: string[]
  /** Dias que não são hoje só mostram; não dá para marcar no passado. */
  readOnly?: boolean
}) {
  const [erro, setErro] = useState<string | null>(null)
  const [, startTransition] = useTransition()
  const [otim, aplicar] = useOptimistic(hechas, (atual: string[], slug: string) =>
    atual.includes(slug) ? atual.filter((s) => s !== slug) : [...atual, slug],
  )

  function alternar(slug: string) {
    if (readOnly) return
    const marcando = !otim.includes(slug)
    setErro(null)
    startTransition(async () => {
      aplicar(slug)
      try {
        const res = await fetch('/api/nm/tarea', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ slug, hecha: marcando }),
        })
        if (!res.ok) setErro('No pudimos guardar. Intenta de nuevo.')
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
      }
    })
  }

  // Agrupa por momento do dia, na ordem da rotina.
  const grupos = MOMENTOS.map((m) => ({
    momento: m,
    itens: tareas.filter((t) => t.momento === m.slug),
  })).filter((g) => g.itens.length > 0)

  return (
    <div className="space-y-5">
      {erro && (
        <p role="alert" className="text-sm font-medium text-honey-700">
          {erro}
        </p>
      )}

      {grupos.map(({ momento, itens }) => (
        <section key={momento.slug}>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-500">
            {momento.label}
          </h3>
          <ul className="space-y-2">
            {itens.map((t) => {
              const feita = otim.includes(t.slug)
              const Icon = ICONES[t.icone]
              return (
                <li key={t.slug}>
                  <button
                    type="button"
                    onClick={() => alternar(t.slug)}
                    disabled={readOnly}
                    aria-pressed={feita}
                    className={`flex w-full items-center gap-3 rounded-2xl p-3.5 text-left shadow-card transition active:scale-[0.99] disabled:active:scale-100 ${
                      feita ? 'bg-forest-50' : 'bg-white'
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                        feita ? 'bg-forest-100 text-forest-600' : 'bg-honey-50 text-honey-600'
                      }`}
                    >
                      <Icon width={22} height={22} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[15px] font-semibold leading-snug ${
                          feita ? 'text-ink-700 line-through decoration-forest-300' : 'text-ink-900'
                        }`}
                      >
                        {t.titulo}
                      </span>
                      {t.detalhe && (
                        <span className="mt-0.5 block text-[13px] leading-snug text-ink-500">
                          {t.detalhe}
                        </span>
                      )}
                    </span>

                    {/* Círculo de estado. Sem readOnly ele é o alvo visual do
                        toque; com readOnly vira só indicador. */}
                    <span
                      aria-hidden
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                        feita
                          ? 'border-forest-500 bg-forest-500 text-white'
                          : 'border-cream-300 bg-white'
                      }`}
                    >
                      {feita && <CheckIcon width={16} height={16} />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
