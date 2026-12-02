// A marca no topo da Home: o favo com a espiga, e "Neuro Miel" em serifa.
//
// Mesma figura do ícone do app (public/icons), redesenhada em SVG para a
// tela: um <img> do PNG ficaria borrado no tamanho pequeno e carregaria
// um arquivo a mais no primeiro acesso.
export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <svg width="30" height="33" viewBox="0 0 60 66" fill="none" aria-hidden>
        <defs>
          <linearGradient id="nm-logo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F3C456" />
            <stop offset="100%" stopColor="#D99114" />
          </linearGradient>
        </defs>
        <path d="M30 2 L55 16.5 L55 45.5 L30 60 L5 45.5 L5 16.5 Z" fill="url(#nm-logo)" />
        {/* Espiga: haste + pares de folhas. */}
        <path d="M30 14 L30 48" stroke="#FDF8F0" strokeWidth="3" strokeLinecap="round" />
        {[20, 27, 34, 41].map((y) => (
          <g key={y} fill="#FDF8F0">
            <ellipse cx="22" cy={y} rx="7.5" ry="3" transform={`rotate(-30 22 ${y})`} />
            <ellipse cx="38" cy={y} rx="7.5" ry="3" transform={`rotate(30 38 ${y})`} />
          </g>
        ))}
      </svg>

      <span className="font-serif text-xl font-bold leading-none text-forest-600">
        Neuro <span className="text-honey-600">Miel</span>
      </span>
    </span>
  )
}
