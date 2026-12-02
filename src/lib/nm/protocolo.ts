// =====================================================================
// NEURO MIEL — o protocolo de 21 dias.
//
// 3 fases de 7 dias, 4 tarefas por dia, ~15 minutos. O conteúdo vive no
// código (versionado, sem query para montar a tela); o banco guarda só o
// que é da aluna: o que ela marcou, como se sentiu e quando preparou o
// frasco.
//
// Puro (sem server-only): usado no servidor e nos componentes.
// =====================================================================

export const NM_NOME = 'Neuro Miel'
export const NM_TOTAL_DIAS = 21
export const NM_MINUTOS_DIA = 15

export type FaseSlug = 'activacion' | 'enfoque' | 'claridad'

export interface Fase {
  numero: 1 | 2 | 3
  slug: FaseSlug
  nome: string
  resumo: string
  diaInicio: number
  diaFim: number
}

export const FASES: Fase[] = [
  {
    numero: 1,
    slug: 'activacion',
    nome: 'Activación',
    resumo: 'Tu cuerpo empieza a recibir la miel con romero cada mañana.',
    diaInicio: 1,
    diaFim: 7,
  },
  {
    numero: 2,
    slug: 'enfoque',
    nome: 'Enfoque',
    resumo: 'La memoria entra en juego: ejercicios cortos, todos los días.',
    diaInicio: 8,
    diaFim: 14,
  },
  {
    numero: 3,
    slug: 'claridad',
    nome: 'Claridad',
    resumo: 'Todo junto y sostenido — es cuando se nota de verdad.',
    diaInicio: 15,
    diaFim: 21,
  },
]

export const faseDoDia = (dia: number): Fase =>
  FASES.find((f) => dia >= f.diaInicio && dia <= f.diaFim) ?? FASES[0]

export type MomentoSlug = 'manana' | 'mediodia' | 'dia' | 'noche'

export interface Momento {
  slug: MomentoSlug
  label: string
  ordem: number
}

export const MOMENTOS: Momento[] = [
  { slug: 'manana', label: 'Mañana · en ayunas', ordem: 1 },
  { slug: 'mediodia', label: 'Mediodía', ordem: 2 },
  { slug: 'dia', label: 'Durante el día', ordem: 3 },
  { slug: 'noche', label: 'Noche', ordem: 4 },
]

/** Uma tarefa do dia. O slug é a chave no banco — nunca o texto. */
export interface Tarefa {
  slug: string
  momento: MomentoSlug
  titulo: string
  /** Texto curto de apoio, quando ajuda. */
  detalhe?: string
  icone: 'drop' | 'brain' | 'water' | 'moon'
}

/**
 * A rotina de cada fase. As quatro tarefas são as mesmas dentro da fase —
 * o que muda entre fases é o que entra: na Activación ainda não há
 * ejercicio de memoria, e na Claridad a respiração ganha o diário.
 */
export const ROTINA: Record<FaseSlug, Tarefa[]> = {
  activacion: [
    { slug: 'miel', momento: 'manana', titulo: '1 cucharada de Neuro Miel con romero', detalhe: 'En ayunas, antes de cualquier otra cosa.', icone: 'drop' },
    { slug: 'caminata', momento: 'mediodia', titulo: 'Caminata corta · 10 min', detalhe: 'Al aire libre si puedes.', icone: 'brain' },
    { slug: 'agua', momento: 'dia', titulo: 'Hidratación · 8 vasos de agua', icone: 'water' },
    { slug: 'respiracion', momento: 'noche', titulo: 'Respiración 4-7-8 antes de dormir', icone: 'moon' },
  ],
  enfoque: [
    { slug: 'miel', momento: 'manana', titulo: '1 cucharada de Neuro Miel con romero', detalhe: 'En ayunas, antes de cualquier otra cosa.', icone: 'drop' },
    { slug: 'memoria', momento: 'mediodia', titulo: 'Ejercicio de memoria · 10 min', icone: 'brain' },
    { slug: 'agua', momento: 'dia', titulo: 'Hidratación · 8 vasos de agua', icone: 'water' },
    { slug: 'respiracion', momento: 'noche', titulo: 'Respiración 4-7-8 antes de dormir', icone: 'moon' },
  ],
  claridad: [
    { slug: 'miel', momento: 'manana', titulo: '1 cucharada de Neuro Miel con romero', detalhe: 'En ayunas, antes de cualquier otra cosa.', icone: 'drop' },
    { slug: 'memoria', momento: 'mediodia', titulo: 'Ejercicio de memoria · 10 min', icone: 'brain' },
    { slug: 'agua', momento: 'dia', titulo: 'Hidratación · 8 vasos de agua', icone: 'water' },
    { slug: 'diario', momento: 'noche', titulo: 'Diario de claridad · 3 líneas', detalhe: 'Qué recordaste hoy que antes se te escapaba.', icone: 'moon' },
  ],
}

export const rotinaDoDia = (dia: number): Tarefa[] => ROTINA[faseDoDia(dia).slug]

/** Quantos dias de protocolo cabem num frasco preparado. */
export const NM_DIAS_POR_FRASCO = 7
