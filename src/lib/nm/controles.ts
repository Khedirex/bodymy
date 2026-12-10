// Os três controles de 0 a 100 do Neuro Miel.
//
// Vivem aqui, fora de qualquer tela, porque são usados em DOIS lugares
// com significados que precisam coincidir: a linha de base do
// questionário de entrada e o seguimiento de todo dia. O gráfico de
// claridad compara um com o outro — se as escalas divergirem, o día 0
// passa a medir outra coisa e a curva mente.
//
// Sem 'server-only': o formulário é um componente de cliente.

export const CONTROLES = [
  {
    campo: 'energia',
    label: 'Energía',
    escala: ['Muy baja', 'Baja', 'Normal', 'Alta', 'Muy alta'],
  },
  {
    campo: 'enfoque',
    label: 'Enfoque',
    escala: ['Disperso', 'Flojo', 'Normal', 'Bueno', 'Excelente'],
  },
  {
    campo: 'sueno',
    label: 'Calidad del sueño',
    escala: ['Muy malo', 'Ligero', 'Normal', 'Profundo', 'Reparador'],
  },
] as const

export type CampoControle = (typeof CONTROLES)[number]['campo']

/**
 * A palavra da faixa em que o valor caiu.
 *
 * 0–19 → a primeira, 20–39 → a segunda … 100 → a última. O Math.min
 * segura o 100, que senão cairia num índice que não existe.
 */
export function faixaDe(escala: readonly string[], valor: number): string {
  return escala[Math.min(escala.length - 1, Math.floor((valor / 100) * escala.length))]
}
