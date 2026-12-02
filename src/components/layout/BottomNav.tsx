'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  HomeIcon,
  ClipboardIcon,
  CalendarIcon,
  TrendIcon,
  ChatIcon,
} from '@/components/ui/icons'

// As cinco abas do Neuro Miel. Telas que não são aba (receta, ejercicios,
// soporte, extras, seguimiento) se penduram na aba mais próxima, para que
// a barra nunca fique sem nenhum item aceso.
const ITEMS = [
  { href: '/', label: 'Inicio', Icon: HomeIcon, match: (p: string) => p === '/' },
  {
    href: '/protocolo',
    label: 'Protocolo',
    Icon: ClipboardIcon,
    match: (p: string) =>
      p.startsWith('/protocolo') ||
      p.startsWith('/receta') ||
      p.startsWith('/ejercicios') ||
      p.startsWith('/extras'),
  },
  {
    href: '/calendario',
    label: 'Calendario',
    Icon: CalendarIcon,
    match: (p: string) => p.startsWith('/calendario') || p.startsWith('/soporte'),
  },
  {
    href: '/progreso',
    label: 'Progreso',
    Icon: TrendIcon,
    match: (p: string) => p.startsWith('/progreso') || p.startsWith('/seguimiento'),
  },
  { href: '/chat', label: 'Chat', Icon: ChatIcon, match: (p: string) => p.startsWith('/chat') },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="tabbar-safe fixed inset-x-0 bottom-0 z-40 border-t border-cream-200 bg-cream-50/95 backdrop-blur">
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-1">
        {ITEMS.map(({ href, label, Icon, match }) => {
          const active = match(pathname)
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className="flex min-h-[58px] flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold"
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  className={active ? 'text-honey-600' : 'text-ink-500'}
                  width={24}
                  height={24}
                />
                <span className={active ? 'text-honey-700' : 'text-ink-500'}>{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
