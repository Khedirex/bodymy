import Link from 'next/link'
import { LockIcon } from '@/components/ui/icons'

// O que a pessoa logada vê quando ainda não tem o Neuro Miel liberado.
//
// Não é um erro, é uma espera: a compra pode ter sido aprovada há segundos
// e o webhook ainda não ter chegado. Por isso o texto convida a recarregar
// em vez de mandar comprar de novo, e oferece o suporte.
export function SinAcceso() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-cream-100 text-ink-500">
        <LockIcon width={30} height={30} />
      </span>

      <h1 className="font-serif text-2xl font-bold text-ink-900">
        Tu acceso aún no está activo
      </h1>
      <p className="mt-3 max-w-xs text-base leading-relaxed text-ink-700">
        Si acabas de comprar, puede tardar unos minutos. Vuelve a cargar esta
        pantalla en un momento.
      </p>

      <div className="mt-7 flex w-full max-w-xs flex-col gap-3">
        <Link href="/" className="btn-primary">
          Volver a cargar
        </Link>
        <Link href="/perfil" className="btn-secondary">
          Mi cuenta
        </Link>
      </div>
    </div>
  )
}
