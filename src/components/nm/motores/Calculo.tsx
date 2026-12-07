'use client'

import { useMemo, useRef, useState } from 'react'
import { rondaCalculo } from '@/lib/nm/ejercicios-contenido'
import { CheckIcon } from '@/components/ui/icons'
import type { PropsMotor } from './tipos'

// =====================================================================
// Subtração em série: de 300, de 7 em 7, sem anotar.
//
// O app valida cada resposta e segue a partir do que ELA respondeu, não
// do valor correto. Se corrigisse em silêncio, um erro no começo faria
// todas as respostas seguintes contarem como erradas, e a nota mediria
// um tropeço em vez de dez contas.
// =====================================================================

export function Calculo({ ejercicio, nivel, semilla, onTerminar }: PropsMotor) {
  const ronda = useMemo(() => rondaCalculo(nivel, semilla), [nivel, semilla])

  const [comecou, setComecou] = useState(false)
  const [atual, setAtual] = useState(ronda.inicio)
  const [texto, setTexto] = useState('')
  const [feitas, setFeitas] = useState(0)
  const [acertos, setAcertos] = useState(0)
  const [ultimo, setUltimo] = useState<'ok' | 'erro' | null>(null)
  const campo = useRef<HTMLInputElement>(null)

  function responder(e: React.FormEvent) {
    e.preventDefault()
    const valor = Number(texto.trim())
    if (!Number.isFinite(valor) || texto.trim() === '') return

    const certo = atual - ronda.paso
    const acertou = valor === certo
    const feitasAgora = feitas + 1
    const acertosAgora = acertos + (acertou ? 1 : 0)

    setUltimo(acertou ? 'ok' : 'erro')
    setAcertos(acertosAgora)
    setFeitas(feitasAgora)
    setTexto('')
    // Segue do que ela respondeu: o exercício é continuar a partir do
    // próprio raciocínio, mesmo torto.
    setAtual(valor)

    if (feitasAgora >= ronda.respuestas) {
      onTerminar(Math.round((acertosAgora / ronda.respuestas) * 100), {
        acertos: acertosAgora,
        total: ronda.respuestas,
        inicio: ronda.inicio,
        paso: ronda.paso,
      })
      return
    }
    campo.current?.focus()
  }

  if (!comecou) {
    return (
      <div className="card text-center">
        <p className="text-[15px] leading-relaxed text-ink-700">{ejercicio.instruccion}</p>
        <p className="mt-4 font-serif text-2xl font-bold text-ink-900">
          Desde {ronda.inicio}, de {ronda.paso} en {ronda.paso}
        </p>
        <p className="mt-1 text-sm text-ink-500">{ronda.respuestas} respuestas</p>
        <button
          type="button"
          className="btn-primary mt-5 w-full"
          onClick={() => {
            setComecou(true)
            setTimeout(() => campo.current?.focus(), 50)
          }}
        >
          Empezar
        </button>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="mb-4 flex items-baseline justify-between">
        <p className="text-sm font-bold text-ink-700">
          Resta {ronda.paso}
        </p>
        <p className="text-sm font-bold text-honey-700">
          {feitas} de {ronda.respuestas}
        </p>
      </div>

      <p
        className="text-center font-serif text-5xl font-bold tabular-nums text-ink-900"
        aria-live="polite"
      >
        {atual}
      </p>

      <form onSubmit={responder} className="mt-5 flex gap-2">
        <label htmlFor="resp" className="sr-only">
          Tu respuesta
        </label>
        <input
          id="resp"
          ref={campo}
          type="number"
          inputMode="numeric"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="…"
          className="input flex-1 text-center font-serif text-2xl font-bold"
        />
        <button
          type="submit"
          disabled={texto.trim() === ''}
          aria-label="Responder"
          className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-honey-400 text-ink-900 transition active:scale-95 disabled:opacity-40"
        >
          <CheckIcon width={22} height={22} />
        </button>
      </form>

      {ultimo && (
        <p
          role="status"
          className={`mt-3 text-center text-sm font-bold ${
            ultimo === 'ok' ? 'text-forest-600' : 'text-honey-700'
          }`}
        >
          {ultimo === 'ok' ? 'Correcto' : 'Esa no era — sigue desde tu número'}
        </p>
      )}
    </div>
  )
}
