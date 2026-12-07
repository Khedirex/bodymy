'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  msDelNivel,
  NIVEL_DISTRACTORES,
  NIVEL_PERIFERICO,
} from '@/lib/nm/ejercicios-contenido'
import { barajarCon } from '@/lib/nm/ejercicios'
import type { PropsMotor } from './tipos'

// =====================================================================
// Mirada rápida — velocidade de processamento, no paradigma do UFOV.
//
// É o exercício com a melhor evidência do catálogo: no ensaio ACTIVE, o
// treino de velocidade manteve ganho na habilidade treinada por 10 anos,
// enquanto o treino de memória não se sustentou. Também é o único que
// seria impossível no papel — e é isso que justifica existir um app.
//
// Três camadas, que entram conforme o nível:
//   1. identificar a figura central (atenção focada)
//   2. + localizar um alvo periférico (atenção dividida)
//   3. + distratores em volta (atenção seletiva)
//
// A exposição cai de 500ms para ~60ms ao longo da escada. O limitador é
// a tela: abaixo de ~60ms um celular de 60Hz não consegue mostrar o
// quadro de forma confiável, então a escada para aí em vez de fingir
// precisão que o aparelho não tem.
// =====================================================================

const FIGURAS = [
  { slug: 'circulo', label: 'Círculo' },
  { slug: 'cuadrado', label: 'Cuadrado' },
  { slug: 'triangulo', label: 'Triángulo' },
  { slug: 'rombo', label: 'Rombo' },
] as const

type FiguraSlug = (typeof FIGURAS)[number]['slug']

/** Oito posições em volta do centro, como num relógio. */
const POSICOES = [
  { x: 50, y: 8 }, { x: 80, y: 20 }, { x: 92, y: 50 }, { x: 80, y: 80 },
  { x: 50, y: 92 }, { x: 20, y: 80 }, { x: 8, y: 50 }, { x: 20, y: 20 },
]

const INTENTOS = 12

type Fase = 'listo' | 'fijacion' | 'destello' | 'central' | 'periferico' | 'pausa'

interface Rodada {
  figura: FiguraSlug
  posicao: number
  distratores: number[]
}

function Figura({ tipo, cor, tam = 56 }: { tipo: FiguraSlug; cor: string; tam?: number }) {
  const comum = { fill: cor }
  return (
    <svg width={tam} height={tam} viewBox="0 0 48 48" aria-hidden>
      {tipo === 'circulo' && <circle cx="24" cy="24" r="19" {...comum} />}
      {tipo === 'cuadrado' && <rect x="6" y="6" width="36" height="36" rx="4" {...comum} />}
      {tipo === 'triangulo' && <path d="M24 5 L44 41 L4 41 Z" {...comum} />}
      {tipo === 'rombo' && <path d="M24 3 L45 24 L24 45 L3 24 Z" {...comum} />}
    </svg>
  )
}

export function MiradaRapida({ ejercicio, nivel, semilla, onTerminar }: PropsMotor) {
  const ms = msDelNivel(nivel)
  const temPeriferico = nivel >= NIVEL_PERIFERICO
  const temDistratores = nivel >= NIVEL_DISTRACTORES

  const [fase, setFase] = useState<Fase>('listo')
  const [intento, setIntento] = useState(0)
  const [rodada, setRodada] = useState<Rodada | null>(null)
  const [acertos, setAcertos] = useState(0)
  const [respostaCentral, setRespostaCentral] = useState<FiguraSlug | null>(null)
  const [ultimo, setUltimo] = useState<'ok' | 'erro' | null>(null)

  const rng = useRef(semilla || 1)
  const sortear = useCallback((n: number) => {
    rng.current = (rng.current * 1664525 + 1013904223) % 4294967296
    return rng.current % n
  }, [])

  const novaRodada = useCallback(() => {
    const posicao = sortear(POSICOES.length)
    const outras = barajarCon(
      POSICOES.map((_, i) => i).filter((i) => i !== posicao),
      rng.current,
    )
    setRodada({
      figura: FIGURAS[sortear(FIGURAS.length)].slug,
      posicao,
      distratores: temDistratores ? outras.slice(0, 5) : [],
    })
    setRespostaCentral(null)
    setFase('fijacion')
  }, [sortear, temDistratores])

  // Ponto de fixação antes do flash: sem ele, o olho ainda está indo
  // para o centro quando a figura aparece, e o que se mede é a sacada,
  // não a velocidade de processamento.
  useEffect(() => {
    if (fase !== 'fijacion') return
    const t = setTimeout(() => setFase('destello'), 700)
    return () => clearTimeout(t)
  }, [fase])

  useEffect(() => {
    if (fase !== 'destello') return
    const t = setTimeout(() => setFase('central'), ms)
    return () => clearTimeout(t)
  }, [fase, ms])

  function responderCentral(f: FiguraSlug) {
    setRespostaCentral(f)
    if (temPeriferico) {
      setFase('periferico')
      return
    }
    finalizar(f === rodada?.figura)
  }

  function responderPeriferico(pos: number) {
    const certo = respostaCentral === rodada?.figura && pos === rodada?.posicao
    finalizar(certo)
  }

  function finalizar(acertou: boolean) {
    const acertosAgora = acertos + (acertou ? 1 : 0)
    const intentoAgora = intento + 1
    setAcertos(acertosAgora)
    setIntento(intentoAgora)
    setUltimo(acertou ? 'ok' : 'erro')
    setFase('pausa')

    if (intentoAgora >= INTENTOS) {
      setTimeout(
        () =>
          onTerminar(Math.round((acertosAgora / INTENTOS) * 100), {
            acertos: acertosAgora,
            total: INTENTOS,
            ms,
            conPeriferico: temPeriferico,
            conDistractores: temDistratores,
          }),
        600,
      )
      return
    }
    setTimeout(novaRodada, 700)
  }

  if (fase === 'listo') {
    return (
      <div className="card text-center">
        <p className="text-[15px] leading-relaxed text-ink-700">{ejercicio.instruccion}</p>

        <dl className="mt-4 space-y-1 text-sm text-ink-700">
          <div className="flex justify-between">
            <dt>Destello</dt>
            <dd className="font-bold text-honey-700">{ms} ms</dd>
          </div>
          <div className="flex justify-between">
            <dt>Intentos</dt>
            <dd className="font-bold text-honey-700">{INTENTOS}</dd>
          </div>
          {temPeriferico && (
            <div className="flex justify-between">
              <dt>También localizas</dt>
              <dd className="font-bold text-honey-700">sí</dd>
            </div>
          )}
        </dl>

        <p className="mt-4 text-[13px] leading-snug text-ink-500">
          Mira el punto del centro y no apartes la vista. La figura aparece
          y se va en un parpadeo: es normal sentir que no la viste.
        </p>

        <button type="button" className="btn-primary mt-5 w-full" onClick={novaRodada}>
          Empezar
        </button>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="text-sm font-bold text-ink-700">{ms} ms</p>
        <p className="text-sm font-bold text-honey-700">
          {intento} de {INTENTOS}
        </p>
      </div>

      {/* O palco. Quadrado e escuro: contraste alto e nenhuma pista de
          posição vinda da borda. */}
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-forest-700">
        {(fase === 'fijacion' || fase === 'destello') && (
          <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream-200" />
        )}

        {fase === 'destello' && rodada && (
          <>
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <Figura tipo={rodada.figura} cor="#F8D894" />
            </span>

            {temPeriferico && (
              <span
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${POSICOES[rodada.posicao].x}%`,
                  top: `${POSICOES[rodada.posicao].y}%`,
                }}
              >
                <Figura tipo="circulo" cor="#E9A82A" tam={26} />
              </span>
            )}

            {rodada.distratores.map((d) => (
              <span
                key={d}
                className="absolute -translate-x-1/2 -translate-y-1/2 opacity-70"
                style={{ left: `${POSICOES[d].x}%`, top: `${POSICOES[d].y}%` }}
              >
                <Figura tipo="cuadrado" cor="#4F8161" tam={26} />
              </span>
            ))}
          </>
        )}

        {fase === 'periferico' && (
          <>
            <p className="absolute left-1/2 top-4 -translate-x-1/2 text-xs font-bold text-forest-100">
              ¿Dónde estaba el punto?
            </p>
            {POSICOES.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => responderPeriferico(i)}
                aria-label={`Posición ${i + 1}`}
                className="absolute h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-forest-400 transition active:scale-90"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              />
            ))}
          </>
        )}

        {fase === 'pausa' && (
          <p
            role="status"
            className={`absolute inset-0 flex items-center justify-center font-serif text-2xl font-bold ${
              ultimo === 'ok' ? 'text-honey-200' : 'text-forest-200'
            }`}
          >
            {ultimo === 'ok' ? '¡Bien!' : 'Casi'}
          </p>
        )}
      </div>

      {fase === 'central' && (
        <>
          <p className="mt-4 text-center text-sm font-bold text-ink-700">
            ¿Qué figura era?
          </p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {FIGURAS.map((f) => (
              <button
                key={f.slug}
                type="button"
                onClick={() => responderCentral(f.slug)}
                aria-label={f.label}
                className="flex aspect-square items-center justify-center rounded-2xl bg-cream-100 transition active:scale-95"
              >
                <Figura tipo={f.slug} cor="#B9770C" tam={34} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
