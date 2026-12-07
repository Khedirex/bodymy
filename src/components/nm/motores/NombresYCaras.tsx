'use client'

import { useMemo, useState } from 'react'
import {
  rondaTarjetas,
  tarjetaPorSlug,
  TARJETAS,
  type Tarjeta,
} from '@/lib/nm/ejercicios-contenido'
import { barajarCon } from '@/lib/nm/ejercicios'
import { Cara } from './Cara'
import type { PropsMotor } from './tipos'

// =====================================================================
// Nomes e rostos com recuperação espaçada.
//
// É o exercício com melhor evidência para o problema que a aluna de
// verdade tem — esquecer nomes. Numa meta-análise, método de loci deu
// efeito 0,10 (não significativo) e estratégias de nome-rosto 0,00;
// recuperação espaçada é o que mostra ganho real, inclusive em pessoas
// com Alzheimer.
//
// Duas escadas, e isso é o ponto do exercício:
//   curta  — dentro da sessão, cada cara é testada depois de outras
//            duas, então ela não responde "de cabeça quente";
//   longa  — amanhã, +3d, +7d, +14d, +30d. Essa vive no banco.
//
// As cartas que VENCEM hoje vêm primeiro e SEM fase de estudo: testar
// antes de reapresentar é exatamente o que torna a recuperação espaçada
// diferente de reler.
// =====================================================================

type Fase = 'listo' | 'repaso' | 'estudio' | 'prueba' | 'fin'

interface Pregunta {
  tarjeta: Tarjeta
  opciones: string[]
}

/**
 * Monta a pergunta com três distratores plausíveis.
 *
 * Mesmo gênero que o alvo, de propósito: misturar Javier e Alberto numa
 * carta de "enfermera" elimina metade das opções sem que ela precise
 * lembrar de nada, e a nota passa a medir dedução, não memória.
 */
function pregunta(t: Tarjeta, sem: number): Pregunta {
  const mesmoGenero = TARJETAS.filter((x) => x.slug !== t.slug && x.genero === t.genero)
  const outros = barajarCon(mesmoGenero.map((x) => x.nombre), sem).slice(0, 3)
  return { tarjeta: t, opciones: barajarCon([t.nombre, ...outros], sem + 3) }
}

export function NombresYCaras({
  ejercicio,
  nivel,
  semilla,
  onTerminar,
  pendientes = [],
}: PropsMotor & { pendientes?: string[] }) {
  // As que vencem hoje, mais caras novas até completar o nível.
  const { repasar, nuevas } = useMemo(() => {
    const vencidas = pendientes
      .map(tarjetaPorSlug)
      .filter((t): t is Tarjeta => t !== null)
    const jaVistas = new Set(vencidas.map((t) => t.slug))
    const candidatas = rondaTarjetas(nivel, semilla).filter((t) => !jaVistas.has(t.slug))
    // A sessão não cresce sem limite: o que vence hoje tem prioridade, e
    // o resto do espaço vai para caras novas.
    const espaco = Math.max(0, 2 + nivel - vencidas.length)
    return { repasar: vencidas, nuevas: candidatas.slice(0, espaco) }
  }, [nivel, pendientes, semilla])

  const [fase, setFase] = useState<Fase>('listo')
  const [idx, setIdx] = useState(0)
  const [verNome, setVerNome] = useState(false)
  const [resultados, setResultados] = useState<{ tarjeta: string; acerto: boolean }[]>([])
  const [ultimo, setUltimo] = useState<'ok' | 'erro' | null>(null)

  // Na prova, cada cara é testada com atraso: a ordem é embaralhada para
  // que a resposta não venha do que ela acabou de ver.
  const provaOrdem = useMemo(() => barajarCon(nuevas, semilla + 11), [nuevas, semilla])

  const fila = fase === 'repaso' ? repasar : provaOrdem
  const atual = fila[idx]
  const q = useMemo(
    () => (atual ? pregunta(atual, semilla + idx) : null),
    [atual, idx, semilla],
  )

  function responder(nome: string) {
    if (!atual) return
    const acerto = nome === atual.nombre
    setUltimo(acerto ? 'ok' : 'erro')
    const acumulado = [...resultados, { tarjeta: atual.slug, acerto }]
    setResultados(acumulado)

    setTimeout(() => {
      setUltimo(null)
      const seguinte = idx + 1
      if (seguinte < fila.length) {
        setIdx(seguinte)
        return
      }
      if (fase === 'repaso') {
        setIdx(0)
        setVerNome(false)
        setFase(nuevas.length > 0 ? 'estudio' : 'fin')
        if (nuevas.length === 0) terminar(acumulado)
        return
      }
      setFase('fin')
      terminar(acumulado)
    }, 900)
  }

  function terminar(todos: { tarjeta: string; acerto: boolean }[]) {
    const acertos = todos.filter((r) => r.acerto).length
    const puntaje = todos.length > 0 ? Math.round((acertos / todos.length) * 100) : 0
    onTerminar(puntaje, { acertos, total: todos.length, resultados: todos })
  }

  // ---------- telas ----------
  if (fase === 'listo') {
    return (
      <div className="card text-center">
        <p className="text-[15px] leading-relaxed text-ink-700">{ejercicio.instruccion}</p>
        <p className="mt-4 font-serif text-lg font-bold text-ink-900">
          {repasar.length > 0 && `${repasar.length} para repasar · `}
          {nuevas.length} {nuevas.length === 1 ? 'cara nueva' : 'caras nuevas'}
        </p>
        {repasar.length > 0 && (
          <p className="mt-1 text-[13px] text-ink-500">
            Primero las que ya conociste hace días.
          </p>
        )}
        <button
          type="button"
          className="btn-primary mt-5 w-full"
          onClick={() => setFase(repasar.length > 0 ? 'repaso' : 'estudio')}
        >
          Empezar
        </button>
      </div>
    )
  }

  if (fase === 'estudio') {
    const t = nuevas[idx]
    const ultimaDoEstudo = idx >= nuevas.length - 1
    return (
      <div className="card text-center">
        <p className="text-sm font-bold text-ink-700">
          Conoce a… <span className="text-honey-700">{idx + 1} de {nuevas.length}</span>
        </p>

        <div className="mt-5 flex flex-col items-center gap-3">
          <Cara t={t} />
          <p className="font-serif text-2xl font-bold text-ink-900">{t.nombre}</p>
          <p className="text-[15px] text-ink-700">{t.ocupacion}</p>
        </div>

        <p className="mt-5 text-[13px] leading-snug text-ink-500">
          Dilo en voz alta una vez. Decirlo ancla mejor que releerlo.
        </p>

        <button
          type="button"
          className="btn-primary mt-4 w-full"
          onClick={() => {
            if (ultimaDoEstudo) {
              setIdx(0)
              setFase('prueba')
            } else {
              setIdx(idx + 1)
            }
          }}
        >
          {ultimaDoEstudo ? 'Ya los conozco' : 'Siguiente'}
        </button>
      </div>
    )
  }

  if ((fase === 'repaso' || fase === 'prueba') && atual && q) {
    return (
      <div className="card text-center">
        <div className="mb-1 flex items-baseline justify-between">
          <p className="text-sm font-bold text-ink-700">
            {fase === 'repaso' ? 'Repaso' : '¿Cómo se llama?'}
          </p>
          <p className="text-sm font-bold text-honey-700">
            {idx + 1} de {fila.length}
          </p>
        </div>

        <div className="mt-4 flex flex-col items-center gap-2">
          <Cara t={atual} />
          <p className="text-[15px] text-ink-700">{atual.ocupacion}</p>
        </div>

        <ul className="mt-5 grid grid-cols-2 gap-2">
          {q.opciones.map((nome) => (
            <li key={nome}>
              <button
                type="button"
                disabled={ultimo !== null}
                onClick={() => responder(nome)}
                className={`w-full rounded-2xl px-3 py-3.5 text-[15px] font-semibold transition active:scale-[0.97] disabled:active:scale-100 ${
                  ultimo !== null && nome === atual.nombre
                    ? 'bg-forest-500 text-white'
                    : ultimo === 'erro' && nome !== atual.nombre
                      ? 'bg-cream-100 text-ink-500'
                      : 'bg-cream-100 text-ink-800'
                }`}
              >
                {nome}
              </button>
            </li>
          ))}
        </ul>

        {ultimo && (
          <p
            role="status"
            className={`mt-3 text-sm font-bold ${
              ultimo === 'ok' ? 'text-forest-600' : 'text-honey-700'
            }`}
          >
            {ultimo === 'ok' ? '¡Correcto!' : `Era ${atual.nombre}`}
          </p>
        )}

        {/* Ver o nome conta como erro: a escada mede recuperação, não
            reconhecimento. Esconder essa saída faria ela chutar, o que é
            pior para o agendamento. */}
        {fase === 'repaso' && !ultimo && (
          <button
            type="button"
            className="mt-3 text-[13px] font-semibold text-ink-500 underline"
            onClick={() => {
              setVerNome(true)
              responder('__no_recuerdo__')
            }}
          >
            No lo recuerdo
          </button>
        )}
        {verNome && null}
      </div>
    )
  }

  return (
    <div className="card text-center">
      <p className="text-[15px] text-ink-700">Guardando tu sesión…</p>
    </div>
  )
}
