import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { BIBLIOTECA, BONO, estaDesbloqueado } from '@/lib/nm/extras'
import { PageHeader } from '@/components/nm/PageHeader'
import { FrascoArte } from '@/components/nm/FrascoArte'
import { SinAcceso } from '@/components/nm/SinAcceso'
import {
  BookIcon,
  HeadphonesIcon,
  CartIcon,
  PencilIcon,
  GiftIcon,
  LockIcon,
} from '@/components/ui/icons'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Extras — Neuro Miel' }

const ICONES = {
  book: BookIcon,
  headphones: HeadphonesIcon,
  cart: CartIcon,
  pencil: PencilIcon,
} as const

export default async function ExtrasPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const estado = await getEstadoNM(profile.id)
  const abertos = BIBLIOTECA.filter((i) => estaDesbloqueado(i, estado.diaReal)).length

  return (
    <div>
      <PageHeader
        titulo="Extras"
        voltar="/protocolo"
        acao={
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-honey-600 shadow-card">
            <GiftIcon width={20} height={20} />
          </span>
        }
      />

      <div className="space-y-7 px-4 pb-4">
        <header>
          <h2 className="font-serif text-3xl font-bold text-ink-900">Tus regalos</h2>
          <p className="mt-1 text-[15px] leading-snug text-ink-700">
            Material complementario para acompañar tu protocolo.
          </p>
        </header>

        {/* O bônus em destaque. */}
        <Link
          href={BONO.href}
          className="relative block overflow-hidden rounded-3xl bg-honey-300 p-5 shadow-lift transition active:scale-[0.99]"
        >
          <div className="relative z-10 max-w-[60%]">
            <span className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-honey-700">
              {BONO.etiqueta}
            </span>
            <h3 className="mt-3 font-serif text-2xl font-bold leading-tight text-ink-900">
              {BONO.titulo}
            </h3>
            <p className="mt-1 text-sm text-ink-800">{BONO.subtitulo}</p>
            <span className="btn-forest mt-4 inline-flex px-5 py-3 text-sm">{BONO.cta}</span>
          </div>

          {/* O frasco é decoração: fica inteiro dentro do cartão e atrás
              do texto, em vez de sangrar pela borda e aparecer cortado. */}
          <div className="pointer-events-none absolute bottom-0 right-2">
            <FrascoArte tamanho={112} />
          </div>
        </Link>

        <section>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="section-title">Biblioteca</h2>
            <span className="text-sm font-bold text-honey-700">
              {abertos} de {BIBLIOTECA.length} disponibles
            </span>
          </div>

          <ul className="space-y-2">
            {BIBLIOTECA.map((item) => {
              const Icon = ICONES[item.icone]
              const aberto = estaDesbloqueado(item, estado.diaReal)

              const miolo = (
                <>
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                      aberto ? 'bg-honey-50 text-honey-600' : 'bg-cream-200 text-ink-500'
                    }`}
                  >
                    <Icon width={22} height={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-[15px] font-semibold leading-snug ${
                        aberto ? 'text-ink-900' : 'text-ink-700'
                      }`}
                    >
                      {item.titulo}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-ink-500">
                      {aberto
                        ? item.detalhe
                        : `Se desbloquea en el día ${item.desbloqueaDia}`}
                    </span>
                  </span>
                </>
              )

              return (
                <li key={item.slug}>
                  {aberto && item.href ? (
                    <Link
                      href={item.href}
                      className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card transition active:scale-[0.99]"
                    >
                      {miolo}
                      <span className="shrink-0 rounded-xl bg-honey-100 px-4 py-2.5 text-sm font-bold text-honey-700">
                        Abrir
                      </span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 rounded-2xl bg-cream-100 p-3">
                      {miolo}
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream-200 text-ink-500"
                        aria-label="Bloqueado"
                      >
                        <LockIcon width={17} height={17} />
                      </span>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
