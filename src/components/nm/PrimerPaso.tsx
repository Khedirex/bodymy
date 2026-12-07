import Link from 'next/link'
import { RECETA_PRINCIPAL } from '@/lib/nm/receta'
import { ClockIcon, CartIcon, JarIcon } from '@/components/ui/icons'

// =====================================================================
// O primeiro passo, para quem ainda não preparou nenhum frasco.
//
// Existe por um detalhe do protocolo que a tela escondia: a miel precisa
// de 24 HORAS de descanso antes da primeira colherada. Quem termina o
// onboarding e vê "Día 1 de 21" acha que já começou — e só descobre o
// atraso no dia seguinte, quando abre a receita e lê que precisa
// esperar. O protocolo inteiro já nasce um dia atrasado.
//
// Some assim que o primeiro frasco é registrado: é um cartão de partida,
// não um lembrete permanente.
// =====================================================================
export function PrimerPaso() {
  return (
    <section className="rounded-3xl border-2 border-honey-300 bg-honey-50 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-honey-400 text-ink-900">
          <JarIcon width={22} height={22} />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-honey-700">
            Tu primer paso
          </p>
          <h2 className="font-serif text-xl font-bold leading-tight text-ink-900">
            Prepara tu frasco hoy
          </h2>
        </div>
      </div>

      {/* O porquê da pressa, dito antes de qualquer outra coisa. */}
      <p className="mt-3 flex items-start gap-2 text-[15px] leading-snug text-ink-800">
        <ClockIcon width={18} height={18} className="mt-0.5 shrink-0 text-honey-700" />
        <span>
          La miel con romero necesita <strong>24 horas de reposo</strong>. Si la
          preparas hoy, mañana tomas tu primera cucharada.
        </span>
      </p>

      <div className="mt-4 rounded-2xl bg-white/70 p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-ink-900">
          <CartIcon width={16} height={16} className="text-honey-700" />
          Lo que necesitas
        </p>
        <ul className="mt-2 space-y-1">
          {RECETA_PRINCIPAL.ingredientes.map((i) => (
            <li key={i.slug} className="flex gap-2 text-[14px] leading-snug text-ink-800">
              <span className="w-[62px] shrink-0 font-bold">{i.cantidad}</span>
              <span className="min-w-0">{i.nombre}</span>
            </li>
          ))}
        </ul>
      </div>

      <Link href="/receta" className="btn-primary mt-4 w-full">
        Ver la receta paso a paso
      </Link>

      <p className="mt-3 text-center text-[13px] leading-snug text-ink-700">
        ¿Aún no tienes los ingredientes? Consíguelos hoy y prepárala al
        llegar — el protocolo te espera.
      </p>
    </section>
  )
}
