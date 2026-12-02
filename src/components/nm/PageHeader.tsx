import Link from 'next/link'
import { ChevronLeft } from '@/components/ui/icons'

// Cabeçalho das telas internas: seta de voltar, título centrado, ação à
// direita. O botão de voltar é um Link (e não history.back) de propósito —
// quem chega pelo e-mail ou por um atalho da home instalada não tem
// histórico, e um back() nesse caso não faz nada.
export function PageHeader({
  titulo,
  voltar = '/',
  acao,
}: {
  titulo?: string
  voltar?: string
  acao?: React.ReactNode
}) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 pb-2 pt-4">
      <Link
        href={voltar}
        aria-label="Volver"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-ink-800 shadow-card transition active:scale-95"
      >
        <ChevronLeft width={22} height={22} />
      </Link>

      {titulo ? (
        <h1 className="flex-1 truncate text-center font-serif text-lg font-bold text-ink-900">
          {titulo}
        </h1>
      ) : (
        <span className="flex-1" />
      )}

      {/* Espaço reservado mesmo sem ação: sem ele o título sai do centro.
          min-w em vez de largura fixa — um chip como "10 min" precisa de
          mais que 44px e quebrava em duas linhas dentro do quadrado. */}
      <div className="flex h-11 min-w-[2.75rem] shrink-0 items-center justify-end">{acao}</div>
    </header>
  )
}
