'use client'

import { useEffect, useState } from 'react'
import { CheckIcon } from '@/components/ui/icons'

const CHAVE = 'nm:lista-compras'

// A lista de compras, marcável.
//
// Guarda em localStorage e NÃO no banco: isto é o que ela leva ao mercado,
// não progresso do protocolo. Uma tabela para isso custaria uma migração,
// uma rota e uma policy para um dado que não vale nada depois de sexta.
// O preço é ficar neste celular — e o texto da página diz isso.
export function ListaCompras({ grupos }: { grupos: { grupo: string; itens: string[] }[] }) {
  const [marcados, setMarcados] = useState<string[]>([])
  const [carregado, setCarregado] = useState(false)

  // Lê depois da montagem: no servidor não existe localStorage, e ler no
  // primeiro render faria o HTML do servidor e o do cliente divergirem.
  useEffect(() => {
    try {
      const bruto = localStorage.getItem(CHAVE)
      if (bruto) setMarcados(JSON.parse(bruto) as string[])
    } catch {
      /* modo privado ou storage bloqueado: segue com a lista limpa */
    }
    setCarregado(true)
  }, [])

  function alternar(item: string) {
    setMarcados((atual) => {
      const novo = atual.includes(item)
        ? atual.filter((i) => i !== item)
        : [...atual, item]
      try {
        localStorage.setItem(CHAVE, JSON.stringify(novo))
      } catch {
        /* não impede de marcar na sessão atual */
      }
      return novo
    })
  }

  const total = grupos.reduce((s, g) => s + g.itens.length, 0)

  return (
    <div className="space-y-6">
      <p className="text-sm font-bold text-honey-700">
        {carregado ? marcados.length : 0} de {total} listos
      </p>

      {grupos.map((g) => (
        <section key={g.grupo}>
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-500">
            {g.grupo}
          </h2>
          <ul className="space-y-1">
            {g.itens.map((item) => {
              const marcado = carregado && marcados.includes(item)
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => alternar(item)}
                    aria-pressed={marcado}
                    className="flex w-full items-center gap-3 rounded-2xl bg-white p-3.5 text-left shadow-card transition active:scale-[0.99]"
                  >
                    <span
                      aria-hidden
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${
                        marcado
                          ? 'border-forest-500 bg-forest-500 text-white'
                          : 'border-cream-300 bg-white'
                      }`}
                    >
                      {marcado && <CheckIcon width={15} height={15} />}
                    </span>
                    <span
                      className={`text-[15px] leading-snug ${
                        marcado ? 'text-ink-500 line-through' : 'text-ink-800'
                      }`}
                    >
                      {item}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
