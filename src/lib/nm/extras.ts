// =====================================================================
// Extras: o bônus em destaque e a biblioteca de apoio.
//
// `desbloqueaDia` é o que a tela usa para o cadeado. O número vive aqui,
// perto do item, e não espalhado na tela: um item novo só precisa de uma
// linha nesta lista.
// =====================================================================

export type TipoExtra = 'pdf' | 'audio' | 'checklist' | 'diario'

export interface ItemBiblioteca {
  slug: string
  titulo: string
  tipo: TipoExtra
  /** O que aparece embaixo do título ("PDF · 42 páginas"). */
  detalhe: string
  /** Rota interna ou arquivo. Null quando ainda não há material publicado. */
  href: string | null
  /** A partir de que dia do protocolo abre. 1 = sempre disponível. */
  desbloqueaDia: number
  /** Quando está bloqueado, o que dizer no lugar do botão. */
  icone: 'book' | 'headphones' | 'cart' | 'pencil'
}

export interface BonoDestaque {
  etiqueta: string
  titulo: string
  subtitulo: string
  href: string
  cta: string
}

export const BONO: BonoDestaque = {
  etiqueta: 'Bono exclusivo',
  titulo: 'Guía de variaciones de Neuro Miel',
  subtitulo: 'Con canela, limón y jengibre.',
  href: '/receta',
  cta: 'Ver las recetas',
}

export const BIBLIOTECA: ItemBiblioteca[] = [
  {
    slug: 'recetario',
    titulo: 'Recetario: recetas con miel',
    tipo: 'pdf',
    detalhe: 'Las 3 variaciones del protocolo',
    href: '/receta',
    desbloqueaDia: 1,
    icone: 'book',
  },
  {
    slug: 'meditacion-enfoque',
    titulo: 'Meditación para el enfoque',
    tipo: 'audio',
    detalhe: 'Respiración 4-7-8 · 4 min',
    href: '/ejercicios/respiracion-478',
    desbloqueaDia: 1,
    icone: 'headphones',
  },
  {
    slug: 'lista-compras',
    titulo: 'Lista de compras del protocolo',
    tipo: 'checklist',
    detalhe: 'Todo lo que necesitas para las 3 semanas',
    href: '/extras/compras',
    desbloqueaDia: 1,
    icone: 'cart',
  },
  {
    slug: 'diario-claridad',
    titulo: 'Diario de claridad mental',
    tipo: 'diario',
    detalhe: 'Se desbloquea en el día 15',
    href: '/seguimiento',
    desbloqueaDia: 15,
    icone: 'pencil',
  },
]

export const estaDesbloqueado = (item: ItemBiblioteca, dia: number): boolean =>
  dia >= item.desbloqueaDia && item.href !== null

/** A lista de compras do protocolo inteiro, agrupada por onde se compra. */
export const LISTA_COMPRAS: { grupo: string; itens: string[] }[] = [
  {
    grupo: 'Para el frasco',
    itens: [
      '750 g de miel pura de abeja (3 frascos de 250 g)',
      '6 ramas de romero fresco',
      '3 frascos de vidrio con tapa',
      '1 cuchara de madera',
    ],
  },
  {
    grupo: 'Para las variaciones',
    itens: ['1 rama de canela entera', '1 limón', '30 g de jengibre fresco'],
  },
  {
    grupo: 'Para los ejercicios',
    itens: ['Un cuaderno pequeño', 'Un bolígrafo que te guste usar'],
  },
]
