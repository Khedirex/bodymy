// =====================================================================
// As receitas do frasco. A principal é a do protocolo; as variações são
// o bônus (Extras). Tudo no código: receita é conteúdo editorial, não
// dado de aluna — versionar junto com a tela é o que mantém as duas
// coerentes.
// =====================================================================

export interface Ingrediente {
  /** Chave estável para o checklist. O texto pode mudar; o slug não. */
  slug: string
  cantidad: string
  nombre: string
}

export interface Paso {
  titulo: string
  detalhe: string
}

export interface Receta {
  slug: string
  etiqueta: string
  nombre: string
  resumo: string
  minutos: number
  ingredientes: Ingrediente[]
  pasos: Paso[]
}

export const RECETA_PRINCIPAL: Receta = {
  slug: 'neuro-miel-romero',
  etiqueta: 'Receta principal',
  nombre: 'Neuro Miel con romero',
  resumo: 'Prepara tu frasco para los próximos 7 días.',
  minutos: 10,
  ingredientes: [
    { slug: 'miel', cantidad: '250 g', nombre: 'de miel pura de abeja' },
    { slug: 'romero', cantidad: '2 ramas', nombre: 'de romero fresco' },
    { slug: 'frasco', cantidad: '1', nombre: 'frasco de vidrio limpio y seco' },
    { slug: 'cuchara', cantidad: '1', nombre: 'cuchara de madera' },
  ],
  pasos: [
    {
      titulo: 'Lava y seca bien el romero',
      detalhe:
        'Retira las hojas de las ramas y déjalas secar por completo sobre un paño limpio.',
    },
    {
      titulo: 'Coloca el romero en el frasco',
      detalhe:
        'Pon las hojas en el fondo del frasco de vidrio, sin apretarlas.',
    },
    {
      titulo: 'Cubre con la miel',
      detalhe:
        'Vierte los 250 g de miel despacio, hasta cubrir todo el romero. Remueve con la cuchara de madera para soltar el aire.',
    },
    {
      titulo: 'Reposa 24 horas',
      detalhe:
        'Tapa el frasco y déjalo en un lugar fresco y oscuro. Al día siguiente ya puedes tomar tu primera cucharada en ayunas.',
    },
  ],
}

/** As 7 variações do bônus. */
export const VARIACIONES: Receta[] = [
  {
    slug: 'neuro-miel-canela',
    etiqueta: 'Variación',
    nombre: 'Neuro Miel con canela',
    resumo: 'Para los días en que necesitas energía estable.',
    minutos: 10,
    ingredientes: [
      { slug: 'miel', cantidad: '250 g', nombre: 'de miel pura de abeja' },
      { slug: 'canela', cantidad: '1 rama', nombre: 'de canela entera' },
      { slug: 'frasco', cantidad: '1', nombre: 'frasco de vidrio limpio y seco' },
    ],
    pasos: [
      { titulo: 'Parte la rama de canela', detalhe: 'En trozos de unos 3 cm, para que suelte mejor su aroma.' },
      { titulo: 'Cubre con la miel', detalhe: 'Vierte la miel sobre la canela hasta cubrirla por completo.' },
      { titulo: 'Reposa 48 horas', detalhe: 'La canela tarda un poco más que el romero en infusionar.' },
    ],
  },
  {
    slug: 'neuro-miel-limon',
    etiqueta: 'Variación',
    nombre: 'Neuro Miel con limón',
    resumo: 'La más suave: buena para empezar la mañana.',
    minutos: 8,
    ingredientes: [
      { slug: 'miel', cantidad: '250 g', nombre: 'de miel pura de abeja' },
      { slug: 'limon', cantidad: '1', nombre: 'limón (solo la cáscara)' },
      { slug: 'frasco', cantidad: '1', nombre: 'frasco de vidrio limpio y seco' },
    ],
    pasos: [
      { titulo: 'Ralla la cáscara', detalhe: 'Solo la parte amarilla — la blanca amarga.' },
      { titulo: 'Mezcla con la miel', detalhe: 'Remueve bien con cuchara de madera.' },
      { titulo: 'Reposa 12 horas', detalhe: 'Guarda en la nevera y consume en 2 semanas.' },
    ],
  },
  {
    slug: 'neuro-miel-jengibre',
    etiqueta: 'Variación',
    nombre: 'Neuro Miel con jengibre',
    resumo: 'Para los días de cansancio o frío.',
    minutos: 12,
    ingredientes: [
      { slug: 'miel', cantidad: '250 g', nombre: 'de miel pura de abeja' },
      { slug: 'jengibre', cantidad: '30 g', nombre: 'de jengibre fresco' },
      { slug: 'frasco', cantidad: '1', nombre: 'frasco de vidrio limpio y seco' },
    ],
    pasos: [
      { titulo: 'Pela y corta el jengibre', detalhe: 'En láminas finas, lo más parejas posible.' },
      { titulo: 'Cubre con la miel', detalhe: 'Que ninguna lámina quede fuera de la miel.' },
      { titulo: 'Reposa 72 horas', detalhe: 'Cuanto más reposa, más intenso queda.' },
    ],
  },
]

export const TODAS_RECETAS = [RECETA_PRINCIPAL, ...VARIACIONES]

export const recetaPorSlug = (slug: string): Receta | null =>
  TODAS_RECETAS.find((r) => r.slug === slug) ?? null
