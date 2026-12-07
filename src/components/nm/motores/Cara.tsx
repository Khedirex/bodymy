// =====================================================================
// O rosto das cartas de 'nombres-caras'.
//
// A primeira versão usava a INICIAL do nome dentro de um círculo. Era
// bonito e arruinava o exercício: com "C" na tela e Carmen entre as
// quatro opções, a resposta estava dada. O rosto não pode carregar
// nenhuma pista do nome.
//
// Desenhado em vez de foto: usar rosto de pessoa real num produto pago
// levanta uma questão de direito de imagem que não vale a pena, e para
// treinar a associação funciona igual.
//
// As feições vêm do slug, de forma determinística: a mesma carta tem
// sempre o mesmo rosto, que é o que permite reconhecê-la daqui a 3 dias.
// =====================================================================

import { COLORES_AVATAR, type Tarjeta } from '@/lib/nm/ejercicios-contenido'
import { semilla } from '@/lib/nm/ejercicios'

const PELE = ['#E8C9A0', '#D3A77A', '#B07F55', '#8A5E3C', '#F0D9BC'] as const
const CABELO = ['#2B2318', '#5C5346', '#8A7E6E', '#B9770C', '#3D362C'] as const

export function Cara({ t, tam = 96 }: { t: Tarjeta; tam?: number }) {
  const s = semilla(t.slug)
  const pele = PELE[s % PELE.length]
  const cabelo = CABELO[(s >> 3) % CABELO.length]
  // O penteado segue o gênero do nome. Sem isso, "Andrés" saía de coque:
  // não entrega a resposta, mas lê como erro e tira a atenção do que
  // interessa, que é associar o rosto ao nome.
  const penteado = t.genero === 'f' ? ((s >> 6) % 2 === 0 ? 1 : 3) : (s >> 6) % 2 === 0 ? 0 : 2
  const oculos = ((s >> 9) % 3) === 0
  const fundo = COLORES_AVATAR[t.color % COLORES_AVATAR.length]

  return (
    <svg
      width={tam}
      height={tam}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Retrato"
    >
      <circle cx="50" cy="50" r="50" fill={fundo} />

      {/* Ombros, cortados pela borda do círculo. */}
      <clipPath id={`c-${t.slug}`}>
        <circle cx="50" cy="50" r="50" />
      </clipPath>
      <g clipPath={`url(#c-${t.slug})`}>
        <ellipse cx="50" cy="108" rx="40" ry="30" fill={cabelo} opacity="0.2" />
      </g>

      {/* Cabelo atrás — o que dá a silhueta. */}
      {penteado === 0 && <circle cx="50" cy="46" r="33" fill={cabelo} />}
      {penteado === 1 && (
        <path d="M16 54 Q16 13 50 13 Q84 13 84 54 L84 80 Q70 64 50 64 Q30 64 16 80 Z" fill={cabelo} />
      )}
      {penteado === 2 && <path d="M17 50 Q17 14 50 14 Q83 14 83 50 L83 60 Q50 42 17 60 Z" fill={cabelo} />}
      {penteado === 3 && (
        <>
          <circle cx="50" cy="44" r="32" fill={cabelo} />
          <circle cx="50" cy="15" r="11" fill={cabelo} />
        </>
      )}

      {/* Rosto. */}
      <ellipse cx="50" cy="52" rx="25" ry="29" fill={pele} />

      {/* Franja por cima, variando com o penteado. */}
      {penteado === 1 && <path d="M25 38 Q50 25 75 38 Q50 32 25 38 Z" fill={cabelo} />}
      {penteado === 2 && <path d="M26 36 Q42 22 76 32 L75 40 Q50 29 26 44 Z" fill={cabelo} />}

      {/* Olhos. */}
      <circle cx="40" cy="51" r="3.2" fill="#2B2318" />
      <circle cx="60" cy="51" r="3.2" fill="#2B2318" />

      {oculos && (
        <g stroke="#3D362C" strokeWidth="2.2" fill="none">
          <circle cx="40" cy="51" r="9" />
          <circle cx="60" cy="51" r="9" />
          <path d="M49 51 h2" />
        </g>
      )}

      {/* Boca: um sorriso discreto. */}
      <path d="M43 65 Q50 71 57 65" stroke="#8A5E3C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  )
}
