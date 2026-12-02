import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { NM_TOTAL_DIAS } from '@/lib/nm/protocolo'
import { ProgressRing } from '@/components/nm/ProgressRing'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { InstallBanner } from '@/components/pwa/InstallBanner'
import {
  ClipboardIcon,
  CalendarIcon,
  PulseIcon,
  JarIcon,
  BrainIcon,
  VideoIcon,
  GiftIcon,
  TrendIcon,
  ChatIcon,
  UserIcon,
} from '@/components/ui/icons'

export const dynamic = 'force-dynamic'

// Os nove atalhos de "Tu programa". A ordem é a do uso diário, não a
// alfabética: o que ela abre todo dia fica nas duas primeiras linhas.
const PROGRAMA = [
  { href: '/protocolo', label: 'Mi protocolo', Icon: ClipboardIcon },
  { href: '/seguimiento', label: 'Seguimiento', Icon: PulseIcon },
  { href: '/receta', label: 'Receta', Icon: JarIcon },
  { href: '/ejercicios', label: 'Ejercicios', Icon: BrainIcon },
  { href: '/calendario', label: 'Calendario', Icon: CalendarIcon },
  { href: '/progreso', label: 'Mi progreso', Icon: TrendIcon },
  { href: '/soporte', label: 'Soporte en vivo', Icon: VideoIcon },
  { href: '/extras', label: 'Extras', Icon: GiftIcon },
  { href: '/chat', label: 'Chat', Icon: ChatIcon },
]

export default async function InicioPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!profile.onboarding_completo) redirect('/bem-vinda')

  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const estado = await getEstadoNM(profile.id)
  const primeiroNome = (profile.nome ?? '').split(' ')[0] || 'Hola'
  const pendientes = estado.tareasDeHoy.filter((t) => !estado.hechasHoy.includes(t.slug)).length

  return (
    <div className="space-y-6 px-4 pt-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink-700">Hola,</p>
          <h1 className="font-serif text-3xl font-bold text-ink-900">{primeiroNome}</h1>
        </div>
        <Link
          href="/perfil"
          aria-label="Mi cuenta"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-ink-800 shadow-card transition active:scale-95"
        >
          <UserIcon width={22} height={22} />
        </Link>
      </header>

      <InstallBanner />

      {/* O painel do dia: fase, dia e avanço, numa só olhada. */}
      <section className="rounded-3xl bg-forest-600 p-5 text-white shadow-lift">
        <div className="flex items-center gap-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-honey-200">
              Fase {estado.fase.numero} · {estado.fase.nome}
            </p>
            <p className="mt-1 font-serif text-2xl font-bold">
              {estado.terminado ? 'Protocolo completo' : `Día ${estado.dia} de ${NM_TOTAL_DIAS}`}
            </p>
            <p className="mt-2 text-sm leading-snug text-forest-100">{estado.fase.resumo}</p>
          </div>

          <ProgressRing
            valor={estado.progreso}
            tamanho={104}
            grossura={9}
            etiqueta={`Protocolo ${estado.progreso}% completo`}
          >
            <span className="font-serif text-2xl font-bold text-white">{estado.progreso}%</span>
          </ProgressRing>
        </div>

        <Link
          href={estado.frasco.necesitaPreparar ? '/receta' : '/protocolo'}
          className="btn-primary mt-5 w-full"
        >
          {estado.frasco.necesitaPreparar ? (
            <>
              <JarIcon width={20} height={20} />
              Preparar receta
            </>
          ) : (
            <>
              <ClipboardIcon width={20} height={20} />
              {pendientes > 0
                ? `Ver lo de hoy · ${pendientes} pendiente${pendientes > 1 ? 's' : ''}`
                : 'Ver mi protocolo'}
            </>
          )}
        </Link>

        {estado.frasco.preparadoEm && !estado.frasco.necesitaPreparar && (
          <p className="mt-3 text-center text-xs text-forest-100">
            Tu frasco rinde {estado.frasco.diasRestantes} día
            {estado.frasco.diasRestantes === 1 ? '' : 's'} más.
          </p>
        )}
      </section>

      <section>
        <h2 className="section-title mb-3">Tu programa</h2>
        <ul className="grid grid-cols-3 gap-3">
          {PROGRAMA.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link href={href} className="tile h-full">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-honey-50 text-honey-600">
                  <Icon width={22} height={22} />
                </span>
                <span className="text-xs font-semibold leading-tight text-ink-800">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
