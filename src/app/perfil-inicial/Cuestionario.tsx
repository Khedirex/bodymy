'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ControlRango } from '@/components/nm/ControlRango'
import { CONTROLES, type CampoControle } from '@/lib/nm/controles'
import { AlertIcon, BrainIcon, CheckIcon, PulseIcon } from '@/components/ui/icons'

// =====================================================================
// O questionário de entrada. É o que ativa o protocolo: sem ele não há
// data de início, e nenhuma tela do app abre.
//
// Quatro telas, uma pergunta por tela. Tudo junto numa só rolagem
// pareceria um formulário de cadastro, e é justamente aqui que a aluna
// acabou de pagar e está decidindo se isto vale o tempo dela.
// =====================================================================

export interface OpcaoPergunta {
  valor: string
  label: string
}
export interface Alerta {
  campo: string
  label: string
  aviso: string
}

type Base = Record<CampoControle, number | null>

export function Cuestionario({
  nome,
  jaComecou,
  rangosEdad,
  molestias,
  alertas,
}: {
  nome: string | null
  /** Já tem protocolo andando? Então isto não "activa", só completa. */
  jaComecou: boolean
  rangosEdad: readonly OpcaoPergunta[]
  molestias: readonly OpcaoPergunta[]
  alertas: readonly Alerta[]
}) {
  const router = useRouter()
  const [passo, setPasso] = useState(0)
  const [edadRango, setEdadRango] = useState<string | null>(null)
  const [molestia, setMolestia] = useState<string | null>(null)
  const [base, setBase] = useState<Base>({ energia: null, enfoque: null, sueno: null })
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set())
  const [pending, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)

  const primeiroNome = (nome ?? '').split(' ')[0]
  const avisos = useMemo(
    () => alertas.filter((a) => marcadas.has(a.campo)),
    [alertas, marcadas],
  )

  // A tela de aviso só existe quando há o que avisar, então o total de
  // passos muda junto com as respostas.
  const PASSO_AVISO = 4
  const total = avisos.length > 0 ? 5 : 4
  const ultimo = passo === total - 1

  const podeSeguir =
    passo === 0
      ? edadRango !== null
      : passo === 1
        ? molestia !== null
        : passo === 2
          ? CONTROLES.every(({ campo }) => base[campo] !== null)
          : true

  function enviar() {
    setErro(null)
    startTransition(async () => {
      try {
        const res = await fetch('/api/nm/perfil', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            edadRango,
            molestia,
            base,
            alertas: Object.fromEntries(alertas.map((a) => [a.campo, marcadas.has(a.campo)])),
          }),
        })
        if (!res.ok) {
          setErro('No pudimos guardar ahora. Intenta de nuevo.')
          return
        }
        router.replace('/')
        router.refresh()
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
      }
    })
  }

  function avancar() {
    // Depois das alertas: sem nada marcado, o aviso não tem conteúdo e
    // seria uma tela em branco no meio do caminho.
    if (passo === 3 && avisos.length === 0) return enviar()
    if (ultimo) return enviar()
    setPasso((p) => p + 1)
  }

  const rotuloBotao = ultimo
    ? pending
      ? 'Guardando…'
      : jaComecou
        ? 'Guardar y continuar'
        : 'Activar mi plan'
    : passo === 3 && avisos.length === 0
      ? pending
        ? 'Guardando…'
        : jaComecou
          ? 'Guardar y continuar'
          : 'Activar mi plan'
      : 'Continuar'

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-6 py-8">
      <div className="mb-8 flex gap-1.5" role="presentation">
        {Array.from({ length: total }, (_, n) => (
          <div
            key={n}
            className={`h-1.5 flex-1 rounded-full ${n <= passo ? 'bg-honey-400' : 'bg-cream-200'}`}
          />
        ))}
      </div>

      <div className="flex flex-1 flex-col">
        {passo === 0 && (
          <div className="animate-fade-up">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
              <BrainIcon width={28} height={28} />
            </span>
            <h1 className="mt-5 font-serif text-2xl font-bold text-ink-900">
              {primeiroNome ? `${primeiroNome}, antes de empezar` : 'Antes de empezar'}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink-700">
              Cuatro preguntas rápidas. Sirven para ajustar tus ejercicios y para
              tener un punto de partida con el que comparar tu avance.
            </p>
            <Opciones
              legenda="¿En qué rango de edad estás?"
              nome="edad"
              opcoes={rangosEdad}
              escolhida={edadRango}
              onEscolher={setEdadRango}
            />
          </div>
        )}

        {passo === 1 && (
          <div className="animate-fade-up">
            <Opciones
              legenda="¿Qué es lo que más te molesta ahora?"
              ajuda="Elige lo que te pasa más seguido."
              nome="molestia"
              opcoes={molestias}
              escolhida={molestia}
              onEscolher={setMolestia}
            />
          </div>
        )}

        {passo === 2 && (
          <div className="animate-fade-up">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
              <PulseIcon width={28} height={28} />
            </span>
            <h1 className="mt-5 font-serif text-2xl font-bold text-ink-900">
              ¿Cómo estás hoy?
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink-700">
              Este es tu día 0. Vas a registrar lo mismo cada día, y en{' '}
              <strong className="text-ink-900">Mi progreso</strong> verás la
              diferencia desde aquí.
            </p>
            <div className="mt-7 space-y-6">
              {CONTROLES.map(({ campo, label, escala }) => (
                <ControlRango
                  key={campo}
                  id={`base-${campo}`}
                  label={label}
                  escala={escala}
                  valor={base[campo]}
                  onChange={(v) => setBase((b) => ({ ...b, [campo]: v }))}
                />
              ))}
            </div>
            {!podeSeguir && (
              <p className="mt-5 text-sm text-ink-500">
                Toca los tres para seguir.
              </p>
            )}
          </div>
        )}

        {passo === 3 && (
          <div className="animate-fade-up">
            <h1 className="font-serif text-2xl font-bold text-ink-900">
              Una cosa de seguridad
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink-700">
              La receta es miel con romero. Marca lo que sea tu caso — si no,
              sigue sin marcar nada.
            </p>
            <ul className="mt-6 space-y-2.5">
              {alertas.map((a) => {
                const marcada = marcadas.has(a.campo)
                return (
                  <li key={a.campo}>
                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition ${
                        marcada
                          ? 'bg-honey-100 ring-2 ring-inset ring-honey-400'
                          : 'bg-white shadow-card'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={marcada}
                        onChange={() =>
                          setMarcadas((s) => {
                            const n = new Set(s)
                            if (n.has(a.campo)) n.delete(a.campo)
                            else n.add(a.campo)
                            return n
                          })
                        }
                        className="h-5 w-5 shrink-0 accent-honey-500"
                      />
                      <span className="text-[15px] font-semibold leading-snug text-ink-900">
                        {a.label}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {passo === PASSO_AVISO && (
          <div className="animate-fade-up">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-honey-100 text-honey-700">
              <AlertIcon width={28} height={28} />
            </span>
            <h1 className="mt-5 font-serif text-2xl font-bold text-ink-900">
              Habla con tu médico primero
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink-700">
              Tu plan queda activo y los ejercicios no tienen ninguna
              contraindicación. Lo que conviene revisar es la receta:
            </p>
            <ul className="mt-5 space-y-3">
              {avisos.map((a) => (
                <li key={a.campo} className="rounded-2xl bg-white p-4 shadow-card">
                  <p className="text-sm font-bold text-ink-900">{a.label}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">{a.aviso}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-ink-500">
              Neuro Miel no sustituye a tu médico ni a tu tratamiento.
            </p>
          </div>
        )}
      </div>

      {erro && (
        <p role="alert" className="mb-3 mt-6 text-sm font-medium text-honey-700">
          {erro}
        </p>
      )}

      <div className="mt-8 space-y-3">
        <button
          type="button"
          className="btn-primary w-full"
          disabled={pending || !podeSeguir}
          onClick={avancar}
        >
          {passo === PASSO_AVISO && !pending && <CheckIcon width={20} height={20} />}
          {rotuloBotao}
        </button>
        {passo > 0 && !pending && (
          <button
            type="button"
            className="w-full py-2 text-sm font-semibold text-ink-500"
            onClick={() => setPasso((p) => p - 1)}
          >
            Volver
          </button>
        )}
      </div>
    </div>
  )
}

// Lista de opções exclusivas. Radio de verdade por baixo: o leitor de
// tela anuncia "1 de 5" e as setas do teclado andam entre elas, o que um
// monte de <button> não dá de graça.
function Opciones({
  legenda,
  ajuda,
  nome,
  opcoes,
  escolhida,
  onEscolher,
}: {
  legenda: string
  ajuda?: string
  nome: string
  opcoes: readonly OpcaoPergunta[]
  escolhida: string | null
  onEscolher: (v: string) => void
}) {
  return (
    <fieldset className="mt-7">
      <legend className="font-serif text-xl font-bold text-ink-900">{legenda}</legend>
      {ajuda && <p className="mt-1 text-sm text-ink-500">{ajuda}</p>}
      <div className="mt-4 space-y-2.5">
        {opcoes.map((o) => {
          const marcada = escolhida === o.valor
          return (
            <label
              key={o.valor}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 transition active:scale-[0.99] ${
                marcada ? 'bg-honey-100 ring-2 ring-inset ring-honey-400' : 'bg-white shadow-card'
              }`}
            >
              <input
                type="radio"
                name={nome}
                value={o.valor}
                checked={marcada}
                onChange={() => onEscolher(o.valor)}
                className="h-5 w-5 shrink-0 accent-honey-500"
              />
              <span className="text-[15px] font-semibold leading-snug text-ink-900">
                {o.label}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
