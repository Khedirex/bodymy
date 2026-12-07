'use client'

import { useOptimistic, useState, useTransition } from 'react'
import Link from 'next/link'
import { esInteractivo } from '@/lib/nm/ejercicios'
import { CATEGORIAS, type CategoriaSlug, type Ejercicio } from '@/lib/nm/ejercicios'
import {
  BrainIcon,
  SparkleIcon,
  WindIcon,
  BookIcon,
  CheckIcon,
  PlayIcon,
  PulseIcon,
  UserIcon,
} from '@/components/ui/icons'

const ICONES = {
  brain: BrainIcon,
  sparkle: SparkleIcon,
  wind: WindIcon,
  book: BookIcon,
  pulse: PulseIcon,
  user: UserIcon,
} as const

// Os filtros + a sessão de hoje.
//
// Os filtros passeiam pelo CATÁLOGO inteiro; a "Sesión de hoy" é fixa (os
// 4 do dia). Um filtro que mexesse na sessão faria a aluna achar que
// perdeu exercícios ao tocar em "Relajación".
export function ListaEjercicios({
  sesion,
  catalogo,
  hechos,
}: {
  sesion: Ejercicio[]
  catalogo: Ejercicio[]
  hechos: string[]
}) {
  const [filtro, setFiltro] = useState<CategoriaSlug | 'todos'>('todos')
  const [erro, setErro] = useState<string | null>(null)
  const [, startTransition] = useTransition()
  const [otim, aplicar] = useOptimistic(hechos, (atual: string[], slug: string) =>
    atual.includes(slug) ? atual.filter((s) => s !== slug) : [...atual, slug],
  )

  function alternar(slug: string) {
    const marcando = !otim.includes(slug)
    setErro(null)
    startTransition(async () => {
      aplicar(slug)
      try {
        const res = await fetch('/api/nm/ejercicio', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ejercicio: slug, hecho: marcando }),
        })
        if (!res.ok) setErro('No pudimos guardar. Intenta de nuevo.')
      } catch {
        setErro('Sin conexión. Intenta de nuevo.')
      }
    })
  }

  const visiveis = filtro === 'todos' ? catalogo : catalogo.filter((e) => e.categoria === filtro)
  const listaSesion = sesion.filter((e) => catalogo.some((c) => c.slug === e.slug))
  const feitosNaSesion = listaSesion.filter((e) => otim.includes(e.slug)).length

  return (
    <div className="space-y-7">
      {/* Filtros */}
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4">
        {[{ slug: 'todos' as const, label: 'Todos' }, ...CATEGORIAS].map((c) => {
          const ativo = filtro === c.slug
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => setFiltro(c.slug as CategoriaSlug | 'todos')}
              aria-pressed={ativo}
              className={`shrink-0 rounded-full px-3.5 py-2.5 text-[13px] font-bold transition active:scale-95 ${
                ativo
                  ? 'bg-forest-600 text-white'
                  : 'border-2 border-cream-300 bg-white text-ink-700'
              }`}
            >
              {c.label}
            </button>
          )
        })}
      </div>

      {erro && (
        <p role="alert" className="text-sm font-medium text-honey-700">
          {erro}
        </p>
      )}

      {/* Sessão de hoje — só no filtro "Todos", para não brigar com a lista. */}
      {filtro === 'todos' && listaSesion.length > 0 && (
        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Sesión de hoy</h2>
            <span className="text-sm font-bold text-honey-700">
              {feitosNaSesion} de {listaSesion.length}
            </span>
          </div>
          <ul className="space-y-2">
            {listaSesion.map((e) => (
              <ItemEjercicio
                key={e.slug}
                ejercicio={e}
                hecho={otim.includes(e.slug)}
                onToggle={() => alternar(e.slug)}
              />
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="section-title mb-3">
          {filtro === 'todos'
            ? 'Todos los ejercicios'
            : CATEGORIAS.find((c) => c.slug === filtro)?.label}
        </h2>
        <ul className="space-y-2">
          {visiveis.map((e) => (
            <ItemEjercicio
              key={e.slug}
              ejercicio={e}
              hecho={otim.includes(e.slug)}
              onToggle={() => alternar(e.slug)}
            />
          ))}
        </ul>
      </section>
    </div>
  )
}

function ItemEjercicio({
  ejercicio: e,
  hecho,
  onToggle,
}: {
  ejercicio: Ejercicio
  hecho: boolean
  onToggle: () => void
}) {
  const Icon = ICONES[e.icone]
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card">
      {/* O card inteiro abre o exercício; só o botão redondo marca. Dois
          alvos separados evitam o "queria ler e marquei sem querer". */}
      <Link href={`/ejercicios/${e.slug}`} className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
            e.categoria === 'relajacion'
              ? 'bg-forest-50 text-forest-600'
              : 'bg-honey-50 text-honey-600'
          }`}
        >
          <Icon width={22} height={22} />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold leading-snug text-ink-900">
            {e.titulo}
          </span>
          <span className="mt-0.5 block text-[13px] text-ink-500">
            {e.minutos} min · {e.dificultad}
          </span>
        </span>
      </Link>

      {/* Interativo não se "marca": abre e joga. Deixar o atalho de
          marcar aqui faria a pontuação ser opcional, e sem pontuação não
          há escada de dificuldade — que é o que torna isto treino. */}
      {esInteractivo(e) ? (
        <Link
          href={`/ejercicios/${e.slug}`}
          aria-label={hecho ? `Repetir ${e.titulo}` : `Empezar ${e.titulo}`}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
            hecho ? 'bg-forest-500 text-white' : 'bg-honey-400 text-ink-900'
          }`}
        >
          {hecho ? <CheckIcon width={20} height={20} /> : <PlayIcon width={18} height={18} />}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={hecho}
          aria-label={hecho ? `Desmarcar ${e.titulo}` : `Marcar ${e.titulo} como hecho`}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
            hecho ? 'bg-forest-500 text-white' : 'bg-honey-400 text-ink-900'
          }`}
        >
          {hecho ? <CheckIcon width={20} height={20} /> : <PlayIcon width={18} height={18} />}
        </button>
      )}
    </li>
  )
}
