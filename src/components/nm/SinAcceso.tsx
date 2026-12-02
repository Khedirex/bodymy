import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getUser } from '@/lib/session'
import { LockIcon } from '@/components/ui/icons'

const SUPORTE_EMAIL = 'soporte@bodymy.online'

// O que a pessoa logada vê quando o Neuro Miel não está liberado.
//
// São DOIS casos, e tratá-los igual já enganou aluna:
//
//  a) comprou agora e o webhook ainda não chegou → é espera, e o texto
//     certo é "recarga en un momento";
//  b) tem acesso a algum produto, mas não a este — tipicamente uma compra
//     do app antigo, que não existe mais aqui. Mandar essa pessoa
//     recarregar a página é fazê-la tentar para sempre uma coisa que
//     nunca vai mudar sozinha. Ela precisa falar com o suporte.
export async function SinAcceso() {
  const user = await getUser()

  // Conta entitlements ativos: com algum, o acesso existe e o problema é
  // de PRODUTO, não de processamento.
  let temOutroAcesso = false
  if (user) {
    const supabase = createClient()
    const { count } = await supabase
      .from('entitlements')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('status', 'ativo')
    temOutroAcesso = (count ?? 0) > 0
  }

  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-cream-100 text-ink-500">
        <LockIcon width={30} height={30} />
      </span>

      {temOutroAcesso ? (
        <>
          <h1 className="font-serif text-2xl font-bold text-ink-900">
            Tu compra no es de Neuro Miel
          </h1>
          <p className="mt-3 max-w-xs text-base leading-relaxed text-ink-700">
            Esta app es el protocolo Neuro Miel. Tu acceso es de otro producto
            — escríbenos y lo resolvemos contigo.
          </p>

          <div className="mt-7 flex w-full max-w-xs flex-col gap-3">
            <a href={`mailto:${SUPORTE_EMAIL}`} className="btn-primary">
              Escribir a soporte
            </a>
            <Link href="/perfil" className="btn-secondary">
              Mi cuenta
            </Link>
          </div>
        </>
      ) : (
        <>
          <h1 className="font-serif text-2xl font-bold text-ink-900">
            Tu acceso aún no está activo
          </h1>
          <p className="mt-3 max-w-xs text-base leading-relaxed text-ink-700">
            Si acabas de comprar, puede tardar unos minutos. Vuelve a cargar
            esta pantalla en un momento.
          </p>

          <div className="mt-7 flex w-full max-w-xs flex-col gap-3">
            <Link href="/" className="btn-primary">
              Volver a cargar
            </Link>
            <a href={`mailto:${SUPORTE_EMAIL}`} className="btn-secondary">
              Escribir a soporte
            </a>
          </div>
        </>
      )}
    </div>
  )
}
