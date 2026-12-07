'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Ejercicio } from '@/lib/nm/ejercicios'
import { NIVEL_MAXIMO } from '@/lib/nm/ejercicios'
import { CheckIcon, PlayIcon, TrendIcon } from '@/components/ui/icons'
import { RecuerdoLista } from './motores/RecuerdoLista'
import { Secuencia } from './motores/Secuencia'
import { Calculo } from './motores/Calculo'
import { MiradaRapida } from './motores/MiradaRapida'
import { NombresYCaras } from './motores/NombresYCaras'

// =====================================================================
// Faz o exercício acontecer.
//
// Guiado: cronômetro + passos, como sempre foi.
// Interativo: entrega a vez ao motor e, quando ele termina, salva a
// pontuação e mostra o resultado.
//
// A gravação mora AQUI, num lugar só. Cinco motores com cinco cópias da
// chamada à API seriam cinco jeitos diferentes de errar o tratamento de
// falha de rede.
// =====================================================================

interface Props {
  ejercicio: Ejercicio
  hecho: boolean
  /** Nível atual da aluna neste exercício. */
  nivel?: number
  /** Semente do dia, para o conteúdo não mudar ao repintar. */
  semilla?: number
  /** Cartas de nome-rosto que vencem hoje. */
  pendientes?: string[]
}

export function EjercicioRunner({
  ejercicio,
  hecho: hechoInicial,
  nivel = 1,
  semilla = 1,
  pendientes = [],
}: Props) {
  const router = useRouter()
  const [hecho, setHecho] = useState(hechoInicial)
  const [erro, setErro] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  // Resultado da rodada interativa.
  const [resultado, setResultado] = useState<{
    puntaje: number
    subioDeNivel: boolean
    nivelNuevo: number | null
  } | null>(null)
  const [rodada, setRodada] = useState(0) // remonta o motor ao repetir

  const duracao = ejercicio.minutos * 60
  const [restante, setRestante] = useState(duracao)
  const [rodando, setRodando] = useState(false)
  const alvo = useRef<number | null>(null)

  // Cronômetro do guiado. Alvo em timestamp, e não contador decrementado
  // a cada segundo: setInterval não roda com a tela do celular apagada,
  // e 6 minutos de olhos fechados voltariam marcando 5:40.
  useEffect(() => {
    if (!rodando) return
    const id = setInterval(() => {
      if (alvo.current === null) return
      const falta = Math.max(0, Math.round((alvo.current - Date.now()) / 1000))
      setRestante(falta)
      if (falta === 0) setRodando(false)
    }, 250)
    return () => clearInterval(id)
  }, [rodando])

  async function guardar(puntaje: number | null, detalle?: Record<string, unknown>) {
    setErro(null)
    try {
      const res = await fetch('/api/nm/ejercicio', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ejercicio: ejercicio.slug,
          hecho: true,
          segundos: ejercicio.tipo === 'guiado' ? duracao - restante : undefined,
          puntaje: puntaje ?? undefined,
          detalle,
        }),
      })
      if (!res.ok) {
        setErro('No pudimos guardar. Intenta de nuevo.')
        return null
      }
      setHecho(true)
      router.refresh()
      return (await res.json()) as {
        subioDeNivel?: boolean
        nivelNuevo?: number | null
      }
    } catch {
      setErro('Sin conexión. Intenta de nuevo.')
      return null
    }
  }

  function terminarInteractivo(puntaje: number, detalle?: Record<string, unknown>) {
    startTransition(async () => {
      // 'nombres-caras' agenda cada carta além de pontuar a sessão: a
      // escada de dias é o exercício, não um extra.
      const resultados = detalle?.resultados
      if (ejercicio.tipo === 'interactivo' && ejercicio.motor === 'nombres-caras' && resultados) {
        try {
          await fetch('/api/nm/tarjetas', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ resultados }),
          })
        } catch {
          // Agendamento falho não invalida a sessão: a pontuação abaixo
          // ainda é salva, e as cartas simplesmente voltam amanhã.
        }
      }

      const r = await guardar(puntaje, detalle)
      setResultado({
        puntaje,
        subioDeNivel: r?.subioDeNivel === true,
        nivelNuevo: r?.nivelNuevo ?? null,
      })
    })
  }

  function marcarGuiado() {
    const marcando = !hecho
    setErro(null)
    if (!marcando) {
      setHecho(false)
      startTransition(async () => {
        await fetch('/api/nm/ejercicio', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ejercicio: ejercicio.slug, hecho: false }),
        }).catch(() => setHecho(true))
        router.refresh()
      })
      return
    }
    startTransition(async () => {
      await guardar(null)
    })
  }

  const aviso = erro && (
    <p role="alert" className="text-sm font-medium text-honey-700">
      {erro}
    </p>
  )

  // ---------- interativo ----------
  if (ejercicio.tipo === 'interactivo') {
    if (resultado) {
      const bom = resultado.puntaje >= 70
      return (
        <div className="space-y-4">
          <div className="card text-center">
            <span
              className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full ${
                bom ? 'bg-forest-500 text-white' : 'bg-honey-100 text-honey-700'
              }`}
            >
              {bom ? <CheckIcon width={26} height={26} /> : <TrendIcon width={26} height={26} />}
            </span>

            <p className="font-serif text-5xl font-bold text-ink-900">{resultado.puntaje}</p>
            <p className="mt-1 text-sm font-semibold text-ink-500">de 100</p>

            <p className="mt-4 text-[15px] leading-relaxed text-ink-700">
              {resultado.subioDeNivel
                ? 'Subiste de nivel. Mañana será un poco más difícil.'
                : bom
                  ? 'Buen trabajo. Mantente en este nivel unos días.'
                  : 'Normal al principio. El nivel se ajusta solo a lo que puedes.'}
            </p>

            {resultado.nivelNuevo !== null && (
              <p className="mt-3 text-[13px] font-semibold text-honey-700">
                Nivel {resultado.nivelNuevo} de {NIVEL_MAXIMO[ejercicio.motor]}
              </p>
            )}
          </div>

          {aviso}

          <button
            type="button"
            className="btn-secondary w-full"
            onClick={() => {
              setResultado(null)
              setRodada((r) => r + 1)
            }}
          >
            Repetir
          </button>
        </div>
      )
    }

    // `key` fica FORA do objeto espalhado: dentro dele o React avisa e
    // não remonta o motor, então "Repetir" reaproveitaria o estado da
    // rodada anterior.
    const comum = {
      ejercicio,
      nivel,
      semilla: semilla + rodada * 101,
      onTerminar: terminarInteractivo,
    }

    return (
      <div className="space-y-4">
        {pending && (
          <p className="text-center text-sm text-ink-500" role="status">
            Guardando…
          </p>
        )}
        {aviso}

        {ejercicio.motor === 'recuerdo-lista' && <RecuerdoLista key={rodada} {...comum} />}
        {ejercicio.motor === 'secuencia' && <Secuencia key={rodada} {...comum} />}
        {ejercicio.motor === 'calculo' && <Calculo key={rodada} {...comum} />}
        {ejercicio.motor === 'mirada-rapida' && <MiradaRapida key={rodada} {...comum} />}
        {ejercicio.motor === 'nombres-caras' && (
          <NombresYCaras key={rodada} {...comum} pendientes={pendientes} />
        )}

        <p className="text-center text-[13px] text-ink-500">
          Nivel {nivel} de {NIVEL_MAXIMO[ejercicio.motor]} · se ajusta a tu resultado
        </p>
      </div>
    )
  }

  // ---------- guiado ----------
  const mm = String(Math.floor(restante / 60)).padStart(2, '0')
  const ss = String(restante % 60).padStart(2, '0')

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-forest-600 p-6 text-center text-white shadow-lift">
        <p className="font-serif text-5xl font-bold tabular-nums" role="timer" aria-live="off">
          {mm}:{ss}
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (rodando) {
                setRodando(false)
                alvo.current = null
              } else {
                alvo.current = Date.now() + restante * 1000
                setRodando(true)
              }
            }}
            disabled={restante === 0}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {rodando ? (
              'Pausar'
            ) : (
              <>
                <PlayIcon width={18} height={18} />
                {restante === duracao ? 'Empezar' : 'Seguir'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setRodando(false)
              alvo.current = null
              setRestante(duracao)
            }}
            className="rounded-2xl border-2 border-forest-400 px-5 text-sm font-bold text-forest-100 transition active:scale-95"
          >
            Reiniciar
          </button>
        </div>
      </section>

      <section>
        <h2 className="section-title mb-3">Cómo se hace</h2>
        <ol className="space-y-3">
          {ejercicio.pasos.map((p, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-honey-100 font-serif text-sm font-bold text-honey-700">
                {i + 1}
              </span>
              <p className="pt-1 text-[15px] leading-relaxed text-ink-800">{p}</p>
            </li>
          ))}
        </ol>
      </section>

      {aviso}

      <button
        type="button"
        onClick={marcarGuiado}
        disabled={pending}
        className={hecho ? 'btn-secondary w-full' : 'btn-forest w-full'}
      >
        {hecho ? (
          <>
            <CheckIcon width={18} height={18} />
            Hecho hoy · deshacer
          </>
        ) : (
          'Marcar como hecho'
        )}
      </button>
    </div>
  )
}
