import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { getEstadoNM, temAcessoNM } from '@/lib/nm/estado'
import { getEventos } from '@/lib/nm/eventos'
import { NM_TOTAL_DIAS, rotinaDoDia } from '@/lib/nm/protocolo'
import { APP_TZ } from '@/lib/dates'
import { ProgressRing } from '@/components/nm/ProgressRing'
import { Logo } from '@/components/nm/Logo'
import { PrimerPaso } from '@/components/nm/PrimerPaso'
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
  BellIcon,
} from '@/components/ui/icons'

export const dynamic = 'force-dynamic'

// Os nove atalhos de "Tu programa", na ordem do uso diário.
const PROGRAMA = [
  { href: '/protocolo', label: 'Protocolo', Icon: ClipboardIcon },
  { href: '/seguimiento', label: 'Seguimiento', Icon: PulseIcon },
  { href: '/calendario', label: 'Calendario', Icon: CalendarIcon },
  { href: '/receta', label: 'Receta', Icon: JarIcon },
  { href: '/ejercicios', label: 'Ejercicios', Icon: BrainIcon },
  { href: '/soporte', label: 'En vivo', Icon: VideoIcon, podeEstarAoVivo: true },
  { href: '/extras', label: 'Extras', Icon: GiftIcon },
  { href: '/chat', label: 'Chat', Icon: ChatIcon },
  { href: '/progreso', label: 'Progreso', Icon: TrendIcon },
]

// A saudação segue o relógio do fuso do app, não o do servidor: a Vercel
// roda em UTC, e sem isto o "Buenos días" chegaria às 6 da tarde.
function saudacao(): string {
  const hora = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: APP_TZ,
      hour: 'numeric',
      hour12: false,
    }).format(new Date()),
  )
  if (hora < 12) return 'Buenos días,'
  if (hora < 19) return 'Buenas tardes,'
  return 'Buenas noches,'
}

export default async function InicioPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  // Os portões de boas-vindas e questionário são do layout: valem para
  // toda tela do app, não só para esta.
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const [estado, eventos] = await Promise.all([
    getEstadoNM(profile.id),
    getEventos(profile.id, 3),
  ])

  const primeiroNome = (profile.nome ?? '').split(' ')[0]
  const aoVivo = eventos.some((e) => e.enVivo)

  // A chamada do card é a PRÓXIMA tarefa pendente de hoje, não uma frase
  // fixa: assim ela diz o que falta às 7 da manhã e o que falta às 10 da
  // noite, em vez de repetir "toma tu miel" depois de ela já ter tomado.
  const pendentes = rotinaDoDia(estado.dia).filter(
    (t) => !estado.hechasHoy.includes(t.slug),
  )
  const chamada = estado.terminado
    ? 'Completaste los 21 días. Puedes seguir registrando tu día.'
    : estado.frasco.necesitaPreparar && !estado.frasco.preparadoEm
      ? 'Empieza por preparar tu frasco de Neuro Miel con romero.'
      : pendentes.length > 0
        ? `Tu ritual de hoy te espera: ${pendentes[0].titulo.toLowerCase()}.`
        : 'Terminaste todo lo de hoy. Nos vemos mañana.'

  return (
    <div className="space-y-6 px-4 pt-4">
      <header className="flex items-center justify-between gap-3">
        <Logo />
        <Link
          href="/calendario"
          aria-label="Próximos eventos"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-ink-800 shadow-card transition active:scale-95"
        >
          <BellIcon width={21} height={21} />
          {aoVivo && (
            <span
              className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"
              aria-hidden
            />
          )}
        </Link>
      </header>

      <div>
        <p className="text-sm font-medium text-ink-700">{saudacao()}</p>
        <h1 className="font-serif text-3xl font-bold text-ink-900">
          Hola{primeiroNome ? `, ${primeiroNome}` : ''} <span aria-hidden>🍯</span>
        </h1>
      </div>

      <InstallBanner />

      {/* O painel do dia: fase, dia e avanço, numa só olhada. */}
      <section className="rounded-3xl bg-forest-600 p-5 text-white shadow-lift">
        <span className="inline-block rounded-full bg-forest-700 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-honey-200">
          Fase {estado.fase.numero} · {estado.fase.nome}
        </span>

        <div className="mt-3 flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-serif text-2xl font-bold leading-tight">
              {estado.terminado ? 'Protocolo completo' : `Día ${estado.dia} de ${NM_TOTAL_DIAS}`}
            </p>
            <p className="mt-1.5 text-sm leading-snug text-forest-100">{chamada}</p>
          </div>

          <ProgressRing
            valor={estado.progreso}
            tamanho={88}
            grossura={8}
            etiqueta={`Protocolo ${estado.progreso} por ciento completado`}
          >
            <span className="font-serif text-xl font-bold leading-none text-white">
              {estado.progreso}%
            </span>
            <span className="mt-0.5 text-[8px] font-semibold uppercase leading-none text-forest-200">
              completado
            </span>
          </ProgressRing>
        </div>

        {/* Sem frasco nenhum, quem manda é o cartão de primeiro passo logo
            abaixo. Dois botões para a mesma receita, empilhados, dividem
            a atenção em vez de somar. */}
        {estado.frasco.preparadoEm !== null && (
        <Link
          href={estado.frasco.necesitaPreparar ? '/receta' : '/protocolo'}
          className="btn-primary mt-4 w-full"
        >
          {estado.frasco.necesitaPreparar ? (
            <>
              <JarIcon width={20} height={20} />
              {estado.frasco.preparadoEm ? 'Preparar el siguiente' : 'Preparar receta'}
            </>
          ) : (
            <>
              <ClipboardIcon width={20} height={20} />
              {pendentes.length > 0
                ? `Ver lo de hoy · ${pendentes.length} pendiente${pendentes.length > 1 ? 's' : ''}`
                : 'Ver mi protocolo'}
            </>
          )}
        </Link>
        )}

        {estado.frasco.preparadoEm && !estado.frasco.necesitaPreparar && (
          <p className="mt-3 text-center text-xs text-forest-100">
            Tu frasco rinde {estado.frasco.diasRestantes} día
            {estado.frasco.diasRestantes === 1 ? '' : 's'} más.
          </p>
        )}
      </section>

      {/* Enquanto não houver um frasco preparado, ele é o assunto da
          tela. Some sozinho quando ela registra o primeiro. */}
      {!estado.frasco.preparadoEm && <PrimerPaso />}

      <section>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="section-title">Tu programa</h2>
          <Link href="/protocolo" className="text-sm font-bold text-honey-700">
            Ver todo
          </Link>
        </div>

        <ul className="grid grid-cols-3 gap-3">
          {PROGRAMA.map(({ href, label, Icon, podeEstarAoVivo }) => (
            <li key={href}>
              <Link href={href} className="tile relative h-full">
                {podeEstarAoVivo && aoVivo && (
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-red-500 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white">
                    En vivo
                  </span>
                )}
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
