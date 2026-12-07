'use client'

import { useEffect, useMemo, useState } from 'react'
import { rondaMercado, rondaPalabras } from '@/lib/nm/ejercicios-contenido'
import { CheckIcon } from '@/components/ui/icons'
import type { PropsMotor } from './tipos'

// =====================================================================
// Estudar uma lista e recuperá-la depois, entre distratores.
//
// Serve a 'memoria-palabras' e a 'lista-mercado': o que muda é o banco
// de onde saem os itens, não a mecânica.
//
// A fase de recuperação mostra ALVOS E DISTRATORES misturados, em vez de
// pedir que ela digite. Dois motivos: digitar em celular pune quem tem
// dedo grosso ou pressa, e marcar permite contar o falso positivo — a
// aluna que marca tudo tira zero, como deve ser.
// =====================================================================

type Fase = 'listo' | 'estudiando' | 'respondiendo'

export function RecuerdoLista({ ejercicio, nivel, semilla, onTerminar }: PropsMotor) {
  const ronda = useMemo(
    () =>
      ejercicio.slug === 'lista-mercado'
        ? rondaMercado(nivel, semilla)
        : rondaPalabras(nivel, semilla),
    [ejercicio.slug, nivel, semilla],
  )

  const [fase, setFase] = useState<Fase>('listo')
  const [restante, setRestante] = useState(ronda.segundos)
  const [marcadas, setMarcadas] = useState<string[]>([])

  // Contagem do estudo. Alvo em timestamp, e não decremento por segundo:
  // setInterval não roda com a tela apagada, e a lista ficaria visível
  // muito além do tempo combinado.
  useEffect(() => {
    if (fase !== 'estudiando') return
    const fim = Date.now() + ronda.segundos * 1000
    const id = setInterval(() => {
      const falta = Math.max(0, Math.ceil((fim - Date.now()) / 1000))
      setRestante(falta)
      if (falta === 0) setFase('respondiendo')
    }, 200)
    return () => clearInterval(id)
  }, [fase, ronda.segundos])

  function alternar(item: string) {
    setMarcadas((m) => (m.includes(item) ? m.filter((x) => x !== item) : [...m, item]))
  }

  function corregir() {
    const alvos = new Set(ronda.objetivo)
    const acertos = marcadas.filter((m) => alvos.has(m)).length
    const falsos = marcadas.length - acertos

    // Acertos menos falsos positivos, sobre o total de alvos. Marcar
    // tudo dá zero; marcar só o que lembra dá a nota real.
    const bruto = (acertos - falsos) / ronda.objetivo.length
    const puntaje = Math.max(0, Math.min(100, Math.round(bruto * 100)))

    onTerminar(puntaje, {
      acertos,
      falsos,
      total: ronda.objetivo.length,
      olvidadas: ronda.objetivo.filter((o) => !marcadas.includes(o)),
    })
  }

  if (fase === 'listo') {
    return (
      <div className="card text-center">
        <p className="text-[15px] leading-relaxed text-ink-700">{ejercicio.instruccion}</p>
        <p className="mt-4 font-serif text-lg font-bold text-ink-900">
          {ronda.objetivo.length} palabras · {ronda.segundos} segundos
        </p>
        <button type="button" className="btn-primary mt-5 w-full" onClick={() => setFase('estudiando')}>
          Empezar
        </button>
      </div>
    )
  }

  if (fase === 'estudiando') {
    const pct = (restante / ronda.segundos) * 100
    return (
      <div className="card">
        <div className="mb-4">
          <div className="mb-1.5 flex items-baseline justify-between">
            <p className="text-sm font-bold text-ink-700">Memoriza</p>
            <p className="font-serif text-xl font-bold tabular-nums text-honey-700">
              {restante}s
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-cream-200">
            <div
              className="h-full rounded-full bg-honey-400 transition-[width] duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-2">
          {ronda.objetivo.map((item) => (
            <li
              key={item}
              className="rounded-2xl bg-honey-50 px-3 py-3 text-center text-[15px] font-semibold text-ink-900"
            >
              {item}
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="btn-secondary mt-4 w-full"
          onClick={() => setFase('respondiendo')}
        >
          Ya las memoricé
        </button>
      </div>
    )
  }

  return (
    <div className="card">
      <p className="text-sm font-bold text-ink-700">
        ¿Cuáles estaban en la lista?
      </p>
      <p className="mt-0.5 text-[13px] text-ink-500">
        Marca solo las que recuerdes. Marcar de más también resta.
      </p>

      <ul className="mt-4 grid grid-cols-2 gap-2">
        {ronda.opciones.map((item) => {
          const marcada = marcadas.includes(item)
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => alternar(item)}
                aria-pressed={marcada}
                className={`flex w-full items-center gap-2 rounded-2xl px-3 py-3 text-left text-[15px] font-semibold transition active:scale-[0.97] ${
                  marcada
                    ? 'bg-forest-500 text-white'
                    : 'bg-cream-100 text-ink-800'
                }`}
              >
                <span
                  aria-hidden
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                    marcada ? 'border-white bg-white/20' : 'border-cream-300 bg-white'
                  }`}
                >
                  {marcada && <CheckIcon width={12} height={12} />}
                </span>
                <span className="min-w-0 truncate">{item}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 text-center text-sm font-bold text-honey-700">
        {marcadas.length} marcada{marcadas.length === 1 ? '' : 's'}
      </p>

      <button type="button" className="btn-forest mt-2 w-full" onClick={corregir}>
        Ver mi resultado
      </button>
    </div>
  )
}
