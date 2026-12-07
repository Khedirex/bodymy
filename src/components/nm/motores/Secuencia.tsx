'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { PropsMotor } from './tipos'

// =====================================================================
// Sequência de cores que cresce de um em um — o Simon de sempre.
//
// O nível define onde ela COMEÇA, não até onde vai: a rodada sobe até
// errar. Assim quem já está no nível 8 não precisa repetir as sete
// primeiras sequências todo dia para chegar onde parou.
// =====================================================================

const CORES = [
  { nome: 'miel', apagado: '#FCEBC8', aceso: '#E9A82A' },
  { nome: 'bosque', apagado: '#DCE8DE', aceso: '#3A6B4C' },
  { nome: 'arena', apagado: '#F5E6D3', aceso: '#B9770C' },
  { nome: 'hoja', apagado: '#EDF3EE', aceso: '#7FA98A' },
] as const

type Fase = 'listo' | 'mostrando' | 'repitiendo' | 'fallo'

export function Secuencia({ ejercicio, nivel, semilla, onTerminar }: PropsMotor) {
  const [fase, setFase] = useState<Fase>('listo')
  const [sequencia, setSequencia] = useState<number[]>([])
  const [aceso, setAceso] = useState<number | null>(null)
  const [posicao, setPosicao] = useState(0)
  const [maiorAcertada, setMaiorAcertada] = useState(0)

  // A semente faz o dia inteiro ter a mesma sequência; o ref guarda o
  // avanço dela dentro da rodada.
  const rng = useRef(semilla || 1)
  const proximaCor = useCallback(() => {
    rng.current = (rng.current * 1664525 + 1013904223) % 4294967296
    return rng.current % CORES.length
  }, [])

  const comecar = useCallback(() => {
    rng.current = semilla || 1
    // Nível 1 começa com 3; cada nível soma uma.
    const inicial = Array.from({ length: 2 + nivel }, () => proximaCor())
    setSequencia(inicial)
    setMaiorAcertada(0)
    setFase('mostrando')
  }, [nivel, proximaCor, semilla])

  // Toca a sequência. O gap entre luzes importa: sem apagar entre duas
  // cores iguais seguidas, a aluna veria uma luz só e contaria errado.
  useEffect(() => {
    if (fase !== 'mostrando') return
    let i = 0
    let vivo = true

    const tocar = () => {
      if (!vivo) return
      if (i >= sequencia.length) {
        setAceso(null)
        setPosicao(0)
        setFase('repitiendo')
        return
      }
      setAceso(sequencia[i])
      setTimeout(() => {
        if (!vivo) return
        setAceso(null)
        i += 1
        setTimeout(tocar, 180)
      }, 520)
    }

    const arranque = setTimeout(tocar, 500)
    return () => {
      vivo = false
      clearTimeout(arranque)
    }
  }, [fase, sequencia])

  function tocarCor(idx: number) {
    if (fase !== 'repitiendo') return

    // Feedback visual do próprio toque.
    setAceso(idx)
    setTimeout(() => setAceso(null), 160)

    if (sequencia[posicao] !== idx) {
      setFase('fallo')
      // A nota é o quanto ela passou do ponto de partida, com teto em
      // 100: repetir exatamente o esperado já vale aprovação.
      const partida = 2 + nivel
      const alcancada = maiorAcertada
      const puntaje = Math.max(
        0,
        Math.min(100, Math.round(((alcancada - partida + 1) / 3) * 50 + 50)),
      )
      onTerminar(alcancada < partida ? Math.max(0, puntaje - 40) : puntaje, {
        largoAlcanzado: alcancada,
        largoInicial: partida,
      })
      return
    }

    const seguinte = posicao + 1
    if (seguinte < sequencia.length) {
      setPosicao(seguinte)
      return
    }

    // Acertou a sequência inteira: cresce em uma e toca de novo.
    setMaiorAcertada(sequencia.length)
    setSequencia((s) => [...s, proximaCor()])
    setFase('mostrando')
  }

  if (fase === 'listo') {
    return (
      <div className="card text-center">
        <p className="text-[15px] leading-relaxed text-ink-700">{ejercicio.instruccion}</p>
        <p className="mt-4 font-serif text-lg font-bold text-ink-900">
          Empiezas con {2 + nivel} colores
        </p>
        <button type="button" className="btn-primary mt-5 w-full" onClick={comecar}>
          Empezar
        </button>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="mb-4 flex items-baseline justify-between">
        <p className="text-sm font-bold text-ink-700">
          {fase === 'mostrando' ? 'Observa…' : 'Tu turno'}
        </p>
        <p className="font-serif text-xl font-bold tabular-nums text-honey-700">
          {sequencia.length}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3" aria-hidden={fase === 'mostrando'}>
        {CORES.map((c, i) => (
          <button
            key={c.nome}
            type="button"
            disabled={fase !== 'repitiendo'}
            onClick={() => tocarCor(i)}
            aria-label={c.nome}
            className="aspect-square rounded-3xl transition-all duration-150 active:scale-95 disabled:cursor-default"
            style={{
              background: aceso === i ? c.aceso : c.apagado,
              transform: aceso === i ? 'scale(1.04)' : undefined,
            }}
          />
        ))}
      </div>

      <p className="mt-4 text-center text-[13px] text-ink-500" role="status">
        {fase === 'mostrando'
          ? 'Memoriza el orden'
          : `Vas ${posicao} de ${sequencia.length}`}
      </p>
    </div>
  )
}
