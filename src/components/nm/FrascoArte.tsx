// O frasco de Neuro Miel, em SVG.
//
// Desenhado à mão em vez de uma imagem: são ~2 KB que escalam em qualquer
// tela sem borrar e acompanham a paleta sem um segundo arquivo para
// manter. É decoração — daí o aria-hidden e o role de apresentação.
export function FrascoArte({ tamanho = 200 }: { tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho * 1.1}
      viewBox="0 0 200 220"
      fill="none"
      aria-hidden
      role="presentation"
    >
      <defs>
        <linearGradient id="nm-miel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8D894" />
          <stop offset="55%" stopColor="#E9A82A" />
          <stop offset="100%" stopColor="#D99114" />
        </linearGradient>
        <linearGradient id="nm-vidro" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="28%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#8F5B08" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      {/* Sombra no chão */}
      <ellipse cx="100" cy="206" rx="54" ry="8" fill="#B9770C" opacity="0.18" />

      {/* Ramo de romero atrás do frasco */}
      <g stroke="#3A6B4C" strokeWidth="3.5" strokeLinecap="round" fill="none">
        <path d="M150 56 C 158 92, 156 132, 146 166" />
      </g>
      <g fill="#4F8161">
        {[
          [152, 70, -28],
          [141, 84, 24],
          [156, 96, -22],
          [143, 110, 26],
          [155, 124, -20],
          [144, 138, 24],
          [152, 152, -18],
        ].map(([x, y, rot], i) => (
          <ellipse key={i} cx={x} cy={y} rx="11" ry="5" transform={`rotate(${rot} ${x} ${y})`} />
        ))}
      </g>

      {/* Corpo do frasco */}
      <rect x="50" y="56" width="100" height="148" rx="14" fill="url(#nm-miel)" />
      <rect x="50" y="56" width="100" height="148" rx="14" fill="url(#nm-vidro)" />

      {/* Tampa */}
      <rect x="56" y="36" width="88" height="26" rx="7" fill="#8F5B08" />
      <rect x="56" y="36" width="88" height="9" rx="4.5" fill="#B9770C" opacity="0.65" />

      {/* Fio de mel escorrendo por dentro */}
      <path
        d="M72 66 C 72 82, 68 92, 68 104 C 68 112, 76 112, 76 104 C 76 92, 72 82, 72 66 Z"
        fill="#FCEBC8"
        opacity="0.55"
      />

      {/* Rótulo */}
      <rect x="70" y="112" width="60" height="44" rx="7" fill="#FDF8F0" />
      <text
        x="100"
        y="130"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="13"
        fontWeight="700"
        fill="#2D5440"
      >
        Neuro
      </text>
      <text
        x="100"
        y="147"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="13"
        fontWeight="700"
        fill="#D99114"
      >
        Miel
      </text>
    </svg>
  )
}
