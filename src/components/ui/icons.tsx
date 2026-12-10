// Ícones inline (SVG) — sem dependência externa, leves e consistentes.
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = (props: IconProps) => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...props,
})

export const HomeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
  </svg>
)

export const RouteIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="6" cy="19" r="2" />
    <circle cx="18" cy="5" r="2" />
    <path d="M8 19h6a4 4 0 0 0 0-8H10a4 4 0 0 1 0-8h6" />
  </svg>
)

export const SaladIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7 21h10a5 5 0 0 0 5-5H2a5 5 0 0 0 5 5Z" />
    <path d="M4 11a8 8 0 0 1 16 0" />
    <path d="M12 3v2" />
  </svg>
)

export const ChartIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 3v18h18" />
    <path d="M7 15l3-4 3 3 4-6" />
  </svg>
)

export const CompassIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15 9-2 6-4 2 2-6 4-2Z" />
  </svg>
)

export const ChatIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M21 11.5a8.5 8.5 0 0 1-12.2 7.6L3 21l1.9-5.8A8.5 8.5 0 1 1 21 11.5Z" />
    <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
  </svg>
)

export const LockIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="10" width="16" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
)

// Triângulo de atenção. Usado no aviso de segurança do questionário de
// entrada — nada de vermelho: ali não houve erro nenhum, é só uma
// conversa a ter com o médico.
export const AlertIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M10.3 3.9 2.4 17.4a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </svg>
)

export const CheckIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

export const FlameIcon = (p: IconProps) => (
  <svg {...base({ fill: 'currentColor', stroke: 'none', ...p })}>
    <path d="M12 2c1 3-1 4-2 6-1 2 0 4 1 4 1 0 2-1 2-3 2 1 3 3 3 5a6 6 0 1 1-12 0c0-3 2-5 3-7 1 2 2 2 2 0 0-2 2-3 3-5Z" />
  </svg>
)

export const PlayIcon = (p: IconProps) => (
  <svg {...base({ fill: 'currentColor', stroke: 'none', ...p })}>
    <path d="M8 5v14l11-7z" />
  </svg>
)

export const ChevronRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)

export const ChevronLeft = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m15 6-6 6 6 6" />
  </svg>
)

export const BookIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
)

export const CameraIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
)

export const UserIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
)

export const WaterIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3c3 4 6 7 6 11a6 6 0 1 1-12 0c0-4 3-7 6-11Z" />
  </svg>
)

export const SparkleIcon = (p: IconProps) => (
  <svg {...base({ fill: 'currentColor', stroke: 'none', ...p })}>
    <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2Z" />
  </svg>
)

// ---------------------------------------------------------------------
// Neuro Miel
// ---------------------------------------------------------------------

export const ClipboardIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1Z" />
    <path d="M8 6H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1h-2" />
    <path d="m9.5 13 1.8 1.8L15 11" />
  </svg>
)

export const CalendarIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
)

export const PulseIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 12h3.5l2-6 3.5 12 2.5-8 1.5 2H21" />
  </svg>
)

export const JarIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 3h8v2.5L15 7v1h-6V7L8 5.5V3Z" />
    <rect x="6" y="8" width="12" height="13" rx="2.5" />
    <path d="M6 14h12" />
  </svg>
)

// Cérebro: dois hemisférios fechados com um sulco em cada lado.
//
// O desenho anterior era um traço vertical entre dois arcos abertos, que
// no tamanho de 22px do app virava "(|)" — não lia como cérebro. Aqui os
// hemisférios são contornos fechados, e o sulco interno dá a textura que
// faz a forma ser reconhecida de longe.
export const BrainIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M11.5 4.5a3 3 0 0 0-5.1 1.6A2.8 2.8 0 0 0 4 8.8a2.8 2.8 0 0 0 1 2.1 2.9 2.9 0 0 0-.6 1.8 2.9 2.9 0 0 0 2 2.7 2.7 2.7 0 0 0 2.7 3.1c1 0 1.9-.5 2.4-1.3z" />
    <path d="M12.5 4.5a3 3 0 0 1 5.1 1.6A2.8 2.8 0 0 1 20 8.8a2.8 2.8 0 0 1-1 2.1 2.9 2.9 0 0 1 .6 1.8 2.9 2.9 0 0 1-2 2.7 2.7 2.7 0 0 1-2.7 3.1c-1 0-1.9-.5-2.4-1.3z" />
    <path d="M9.2 8.2c.9.2 1.5.9 1.6 1.8M14.8 8.2c-.9.2-1.5.9-1.6 1.8" />
  </svg>
)

export const VideoIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="6" width="12" height="12" rx="2" />
    <path d="m15 11 6-3v8l-6-3" />
  </svg>
)

export const GiftIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="9" width="18" height="12" rx="2" />
    <path d="M3 13h18M12 9v12" />
    <path d="M12 9S9.5 9 8.3 7.8A2 2 0 0 1 11 5c1 .8 1 4 1 4ZM12 9s2.5 0 3.7-1.2A2 2 0 0 0 13 5c-1 .8-1 4-1 4Z" />
  </svg>
)

export const TrendIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m4 15 5-5 3.5 3.5L20 6" />
    <path d="M15 6h5v5" />
  </svg>
)

export const DropIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3s5.5 6 5.5 9.5A5.5 5.5 0 0 1 6.5 12.5C6.5 9 12 3 12 3Z" />
  </svg>
)

export const MoonIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
)

export const WindIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h9a2 2 0 1 1-2 2" />
  </svg>
)

export const BellIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6Z" />
    <path d="M10.5 20a2 2 0 0 0 3 0" />
  </svg>
)

export const ClockIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)

export const MedalIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="14" r="5" />
    <path d="m8.5 9.5-2-6.5h11l-2 6.5" />
  </svg>
)

export const CartIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.1a2 2 0 0 0 2-1.5L20 7H6" />
    <circle cx="10" cy="19" r="1.3" />
    <circle cx="17" cy="19" r="1.3" />
  </svg>
)

export const PencilIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z" />
    <path d="m14.5 7.5 2 2" />
  </svg>
)

export const HeadphonesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 14v-2a8 8 0 1 1 16 0v2" />
    <rect x="2.5" y="13" width="4.5" height="7" rx="2" />
    <rect x="17" y="13" width="4.5" height="7" rx="2" />
  </svg>
)

export const SendIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m4 12 16-7-6 16-2.5-6.5L4 12Z" />
  </svg>
)
