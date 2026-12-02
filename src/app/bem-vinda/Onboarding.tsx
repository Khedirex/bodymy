'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { InstallInstructions } from '@/components/pwa/InstallInstructions'
import { analytics } from '@/lib/analytics'
import { JarIcon, BrainIcon, PulseIcon } from '@/components/ui/icons'

// Boas-vindas do Neuro Miel: três passos, nenhum formulário.
//
// O onboarding antigo pedia faixa etária para calibrar treino — aqui não
// há o que calibrar, e cada campo a mais é uma aluna a menos chegando na
// primeira tela. O que ela precisa saber é o que vai acontecer nos 21
// dias, e como deixar o app na tela de início.
const PASSOS = [
  {
    Icon: JarIcon,
    titulo: 'Preparas tu frasco',
    texto:
      'Miel con romero, 10 minutos, una vez por semana. El app te avisa cuando toca preparar el siguiente.',
  },
  {
    Icon: PulseIcon,
    titulo: 'Sigues la rutina del día',
    texto:
      'Cuatro pasos simples, unos 15 minutos en total. Marcas lo que hiciste y listo.',
  },
  {
    Icon: BrainIcon,
    titulo: 'Entrenas la memoria',
    texto:
      'Ejercicios cortos que cambian cada día, y un registro para ver cómo evoluciona tu claridad mental.',
  },
] as const

export function Onboarding({ nome }: { nome: string | null }) {
  const router = useRouter()
  const [passo, setPasso] = useState(0)
  const [pending, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)
  const primeiroNome = (nome ?? '').split(' ')[0] || 'Bienvenida'

  const ultimo = passo === PASSOS.length
  const total = PASSOS.length + 1

  function finalizar() {
    setErro(null)
    startTransition(async () => {
      try {
        const res = await fetch('/api/onboarding', { method: 'POST' })
        if (!res.ok) {
          setErro('No pudimos guardar ahora. Intenta de nuevo.')
          return
        }
        analytics.onboardingCompleted()
        router.replace('/')
        router.refresh()
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
      }
    })
  }

  const atual = PASSOS[passo]

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-6 py-8">
      <div className="mb-8 flex gap-1.5" role="presentation">
        {Array.from({ length: total }, (_, n) => (
          <div
            key={n}
            className={`h-1.5 flex-1 rounded-full ${
              n <= passo ? 'bg-honey-400' : 'bg-cream-200'
            }`}
          />
        ))}
      </div>

      {passo === 0 && (
        <p className="mb-6 text-base text-ink-700">
          Hola, <strong className="text-ink-900">{primeiroNome}</strong>. Esto es
          lo que vas a hacer durante los próximos 21 días:
        </p>
      )}

      <div className="flex flex-1 flex-col">
        {ultimo ? (
          <div className="animate-fade-up">
            <h1 className="font-serif text-2xl font-bold text-ink-900">
              Deja Neuro Miel a mano
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink-700">
              Instálalo en tu pantalla de inicio: se abre como una app, sin
              buscar el enlace cada mañana.
            </p>
            <div className="mt-5">
              <InstallInstructions />
            </div>
          </div>
        ) : (
          <div key={passo} className="animate-fade-up">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
              <atual.Icon width={28} height={28} />
            </span>
            <h1 className="mt-5 font-serif text-2xl font-bold text-ink-900">
              {atual.titulo}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink-700">{atual.texto}</p>
          </div>
        )}
      </div>

      {erro && (
        <p role="alert" className="mb-3 text-sm font-medium text-honey-700">
          {erro}
        </p>
      )}

      <div className="mt-8 space-y-3">
        <button
          type="button"
          className="btn-primary w-full"
          disabled={pending}
          onClick={() => (ultimo ? finalizar() : setPasso((p) => p + 1))}
        >
          {ultimo ? (pending ? 'Entrando…' : 'Empezar mi protocolo') : 'Continuar'}
        </button>
        {!ultimo && (
          <button
            type="button"
            className="w-full py-2 text-sm font-semibold text-ink-500"
            onClick={() => setPasso(PASSOS.length)}
          >
            Saltar
          </button>
        )}
      </div>
    </div>
  )
}
