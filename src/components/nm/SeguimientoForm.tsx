'use client'

import { useEffect, useRef, useState } from 'react'

// =====================================================================
// O formulário de seguimiento: ânimo, três controles e a nota.
//
// Salva sozinho, com debounce. Um botão "Guardar" numa tela que a aluna
// usa todo dia é um passo a mais para esquecer — e um registro perdido
// quebra a racha sem ela ter falhado. O estado do salvamento aparece no
// topo para a gravação não ser invisível.
// =====================================================================

const CARAS = [
  { valor: 1, emoji: '😔', label: 'Baja' },
  { valor: 2, emoji: '😐', label: 'Normal' },
  { valor: 3, emoji: '🙂', label: 'Bien' },
  { valor: 4, emoji: '😊', label: 'Muy bien' },
  { valor: 5, emoji: '🤩', label: 'Genial' },
] as const

// Cada controle tem o SEU vocabulário: "alta" serve para energia e não
// para sono, e um "80%" solto não diz nada a quem está registrando como
// dormiu. Cinco faixas de 20, da pior para a melhor.
const CONTROLES = [
  {
    campo: 'energia',
    label: 'Energía',
    escala: ['Muy baja', 'Baja', 'Normal', 'Alta', 'Muy alta'],
  },
  {
    campo: 'enfoque',
    label: 'Enfoque',
    escala: ['Disperso', 'Flojo', 'Normal', 'Bueno', 'Excelente'],
  },
  {
    campo: 'sueno',
    label: 'Calidad del sueño',
    escala: ['Muy malo', 'Ligero', 'Normal', 'Profundo', 'Reparador'],
  },
] as const

type Campo = (typeof CONTROLES)[number]['campo']

export interface ValoresSeguimiento {
  animo: number | null
  energia: number | null
  enfoque: number | null
  sueno: number | null
  nota: string
}

type Estado = 'quieto' | 'guardando' | 'guardado' | 'erro'

const ATRASO_MS = 700

export function SeguimientoForm({ inicial }: { inicial: ValoresSeguimiento }) {
  const [valores, setValores] = useState<ValoresSeguimiento>(inicial)
  const [estado, setEstado] = useState<Estado>('quieto')

  // Guarda o que ainda não foi enviado. Sem isto, dois ajustes rápidos em
  // campos diferentes fariam a segunda chamada sobrescrever a primeira.
  const pendente = useRef<Partial<ValoresSeguimiento>>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])

  function agendar(parcial: Partial<ValoresSeguimiento>) {
    setValores((v) => ({ ...v, ...parcial }))
    pendente.current = { ...pendente.current, ...parcial }
    setEstado('guardando')

    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      const corpo = pendente.current
      pendente.current = {}
      try {
        const res = await fetch('/api/nm/seguimiento', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(corpo),
        })
        setEstado(res.ok ? 'guardado' : 'erro')
      } catch {
        setEstado('erro')
      }
    }, ATRASO_MS)
  }

  return (
    <div className="space-y-7">
      <p
        className="h-5 text-right text-xs font-semibold"
        role="status"
        aria-live="polite"
      >
        {estado === 'guardando' && <span className="text-ink-500">Guardando…</span>}
        {estado === 'guardado' && <span className="text-forest-500">Guardado</span>}
        {estado === 'erro' && (
          <span className="text-honey-700">No se pudo guardar. Revisa tu conexión.</span>
        )}
      </p>

      <fieldset>
        <legend className="section-title mb-3">¿Cómo te sientes hoy?</legend>
        <div className="flex justify-between gap-2">
          {CARAS.map((c) => {
            const escolhida = valores.animo === c.valor
            return (
              <button
                key={c.valor}
                type="button"
                onClick={() => agendar({ animo: c.valor })}
                aria-pressed={escolhida}
                aria-label={c.label}
                className={`flex flex-1 flex-col items-center gap-1 rounded-2xl py-3 transition active:scale-95 ${
                  escolhida ? 'bg-honey-100 ring-2 ring-inset ring-honey-400' : 'bg-white shadow-card'
                }`}
              >
                <span className="text-3xl leading-none">{c.emoji}</span>
                <span
                  className={`text-[10px] font-semibold leading-tight ${
                    escolhida ? 'text-ink-900' : 'text-ink-500'
                  }`}
                >
                  {c.label}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <section className="space-y-5">
        {CONTROLES.map(({ campo, label, escala }) => (
          <Control
            key={campo}
            campo={campo}
            label={label}
            escala={escala}
            valor={valores[campo]}
            onChange={(v) => agendar({ [campo]: v } as Partial<ValoresSeguimiento>)}
          />
        ))}
      </section>

      <section>
        <label htmlFor="nota" className="section-title mb-2 block">
          ¿Algo que quieras anotar?
        </label>
        <textarea
          id="nota"
          rows={4}
          value={valores.nota}
          onChange={(e) => agendar({ nota: e.target.value })}
          placeholder="Qué recordaste hoy que antes se te escapaba…"
          className="input resize-none py-3"
        />
      </section>
    </div>
  )
}

function Control({
  campo,
  label,
  escala,
  valor,
  onChange,
}: {
  campo: Campo
  label: string
  escala: readonly string[]
  valor: number | null
  onChange: (v: number) => void
}) {
  // Null vira 50 só no controle; o valor só é gravado quando ela mexe.
  const atual = valor ?? 50
  const id = `control-${campo}`

  // 0–19 → 0, 20–39 → 1 … 100 → 4. O Math.min segura o 100 na última
  // faixa, que senão cairia num índice que não existe.
  const faixa = escala[Math.min(escala.length - 1, Math.floor((atual / 100) * escala.length))]

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink-900">
          {label}
        </label>
        <span className="text-[15px] font-bold text-honey-700">
          {valor === null ? 'Sin registrar' : faixa}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={atual}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={valor === null ? 'Sin registrar' : faixa}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-cream-200 accent-honey-500"
        style={{
          background: `linear-gradient(to right, #E9A82A ${atual}%, #F5E6D3 ${atual}%)`,
        }}
      />
    </div>
  )
}
