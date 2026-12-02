'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Ejercicio } from '@/lib/nm/ejercicios'
import { CheckIcon, PlayIcon } from '@/components/ui/icons'

// Faz o exercício: os passos em ordem e um cronômetro regressivo.
//
// O cronômetro usa um alvo em timestamp, e não um contador decrementado a
// cada segundo. setInterval não roda quando a tela do celular apaga ou a
// aba vai para o fundo — com um contador, 6 minutos de olhos fechados
// voltariam marcando 5:40.
export function EjercicioRunner({
  ejercicio,
  hecho: hechoInicial,
}: {
  ejercicio: Ejercicio
  hecho: boolean
}) {
  const router = useRouter()
  const [hecho, setHecho] = useState(hechoInicial)
  const [erro, setErro] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const duracao = ejercicio.minutos * 60
  const [restante, setRestante] = useState(duracao)
  const [rodando, setRodando] = useState(false)
  const alvo = useRef<number | null>(null)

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

  function comecar() {
    alvo.current = Date.now() + restante * 1000
    setRodando(true)
  }

  function pausar() {
    setRodando(false)
    alvo.current = null
  }

  function marcar() {
    const marcando = !hecho
    setErro(null)
    setHecho(marcando)
    startTransition(async () => {
      try {
        const res = await fetch('/api/nm/ejercicio', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            ejercicio: ejercicio.slug,
            hecho: marcando,
            segundos: marcando ? duracao - restante : undefined,
          }),
        })
        if (!res.ok) {
          setHecho(!marcando)
          setErro('No pudimos guardar. Intenta de nuevo.')
          return
        }
        router.refresh()
      } catch {
        setHecho(!marcando)
        setErro('Sin conexión. Intenta de nuevo.')
      }
    })
  }

  const mm = String(Math.floor(restante / 60)).padStart(2, '0')
  const ss = String(restante % 60).padStart(2, '0')

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-forest-600 p-6 text-center text-white shadow-lift">
        <p
          className="font-serif text-5xl font-bold tabular-nums"
          role="timer"
          aria-live="off"
        >
          {mm}:{ss}
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={rodando ? pausar : comecar}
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
              pausar()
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

      {erro && (
        <p role="alert" className="text-sm font-medium text-honey-700">
          {erro}
        </p>
      )}

      <button
        type="button"
        onClick={marcar}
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
