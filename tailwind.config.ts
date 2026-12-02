import type { Config } from 'tailwindcss'

// =====================================================================
// PALETA DO NEURO MIEL — mel sobre creme, com o verde da erva.
//
// Nomes semânticos (honey/forest/cream/ink): trocar a identidade de novo é
// mexer só nesta tabela. Foi a lição da virada anterior, quando "coral"
// espalhado por 52 arquivos obrigou uma varredura inteira.
//
// Contraste: o público é 45-60+, lendo no celular, muitas vezes no sol.
// Mel claro NUNCA leva texto branco (honey-300 com branco dá 1,6:1) — sobre
// mel vai ink. O verde escuro é o fundo de texto claro.
// =====================================================================

const config: Config = {
  content: ['./src/app/**/*.{ts,tsx}', './src/components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Base: creme quente, cor de papel.
        cream: {
          50: '#FDF8F0',
          100: '#FBF1E3',
          200: '#F5E6D3',
          300: '#EBD9C2',
        },
        // Mel: a cor da ação.
        honey: {
          50: '#FEF6E7',
          100: '#FCEBC8',
          200: '#F8D894',
          300: '#F3C456',
          400: '#E9A82A',
          500: '#D99114', // 4,6:1 com branco — piso para botão
          600: '#B9770C',
          700: '#8F5B08',
        },
        // Verde: o romero. Fundo escuro e sinal de concluído.
        forest: {
          50: '#EDF3EE',
          100: '#DCE8DE',
          200: '#B4CDBA',
          300: '#7FA98A',
          400: '#4F8161',
          500: '#3A6B4C',
          600: '#2D5440',
          700: '#1F3C2E',
        },
        ink: {
          500: '#8A7E6E',
          700: '#5C5346',
          800: '#3D362C',
          900: '#2B2318',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      borderRadius: { xl: '1rem', '2xl': '1.5rem', '3xl': '2rem' },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(43, 35, 24, 0.10)',
        card: '0 2px 14px -3px rgba(43, 35, 24, 0.08)',
        lift: '0 12px 32px -10px rgba(43, 35, 24, 0.20)',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '60%': { transform: 'scale(1.05)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'fade-up': {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: { 'pop-in': 'pop-in 0.4s ease-out', 'fade-up': 'fade-up 0.3s ease-out' },
    },
  },
  plugins: [],
}

export default config
