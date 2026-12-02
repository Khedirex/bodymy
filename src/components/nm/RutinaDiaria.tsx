'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { MOMENTOS, type Tarefa } from '@/lib/nm/protocolo'
import { DropIcon, BrainIcon, WaterIcon, MoonIcon, CheckIcon } from '@/components/ui/icons'

const ICONES = { drop: DropIcon, brain: BrainIcon, water: WaterIcon, moon: MoonIcon } as const

// A rotina de hoje, marcável, em duas apresentações:
//
//  'momentos'  — agrupada por hora do dia, com ícone. É a do Protocolo,
//                onde ela vem para saber O QUE fazer.
//  'checklist' — lista compacta com a hora em que marcou. É a do
//                Seguimiento, onde ela vem para registrar o que JÁ fez.
//
// useOptimistic: o check aparece no toque, antes da resposta do servidor.
// Se o POST falhar, o React desfaz sozinho ao fim da transição e a tela
// volta ao que o banco tem — nada de "marquei e sumiu depois".
export function RutinaDiaria({
  tareas,
  hechas,
  horas = {},
  variante = 'momentos',
  readOnly = false,
}: {
  tareas: Tarefa[]
  hechas: string[]
  horas?: Record<string, string>
  variante?: 'momentos' | 'checklist'
  /** Dias que não são hoje só mostram; não dá para marcar no passado. */
  readOnly?: boolean
}) {
  const [erro, setErro] = useState<string | null>(null)
  const [horasVistas, setHorasVistas] = useState(horas)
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
        if (!res.ok) {
          setErro('No pudimos guardar. Intenta de nuevo.')
          return
        }
        // A hora vem do servidor: só ele sabe em que minuto gravou.
        const { horas: novas } = (await res.json()) as { horas?: Record<string, string> }
        if (novas) setHorasVistas(novas)
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
      }
    })
  }

  const aviso = erro && (
    <p role="alert" className="text-sm font-medium text-honey-700">
      {erro}
    </p>
  )

  if (variante === 'checklist') {
    return (
      <div className="card space-y-1">
        {aviso}
        <ul>
          {tareas.map((t, i) => {
            const feita = otim.includes(t.slug)
            return (
              <li key={t.slug} className={i > 0 ? 'border-t border-cream-200' : undefined}>
                <button
                  type="button"
                  onClick={() => alternar(t.slug)}
                  disabled={readOnly}
                  aria-pressed={feita}
                  className="flex w-full items-center gap-3 py-3 text-left transition active:scale-[0.99] disabled:active:scale-100"
                >
                  <span
                    aria-hidden
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${
                      feita
                        ? 'border-forest-500 bg-forest-500 text-white'
                        : 'border-cream-300 bg-white'
                    }`}
                  >
                    {feita && <CheckIcon width={15} height={15} />}
                  </span>

                  <span
                    className={`min-w-0 flex-1 text-[15px] leading-snug ${
                      feita ? 'text-ink-500 line-through' : 'text-ink-900'
                    }`}
                  >
                    {t.titulo}
                  </span>

                  {feita && horasVistas[t.slug] && (
                    <span className="shrink-0 text-[13px] font-semibold tabular-nums text-ink-500">
                      {horasVistas[t.slug]}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  // Agrupa por momento do dia, na ordem da rotina.
  const grupos = MOMENTOS.map((m) => ({
    momento: m,
    itens: tareas.filter((t) => t.momento === m.slug),
  })).filter((g) => g.itens.length > 0)

  return (
    <div className="space-y-5">
      {aviso}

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
