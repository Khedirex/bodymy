// =====================================================================
// Ejercicios mentales — o catálogo e a sessão do dia.
//
// A "sesión de hoy" não é aleatória nem igual para todo mundo: é derivada
// do dia do protocolo, de forma DETERMINÍSTICA. Assim a aluna que fecha e
// reabre o app vê a mesma lista, e duas alunas no mesmo dia veem a mesma
// sessão — o que torna o suporte ao vivo possível ("hoy toca el de colores").
// =====================================================================

export type CategoriaSlug = 'memoria' | 'enfoque' | 'relajacion'

export interface Categoria {
  slug: CategoriaSlug
  label: string
}

export const CATEGORIAS: Categoria[] = [
  { slug: 'memoria', label: 'Memoria' },
  { slug: 'enfoque', label: 'Enfoque' },
  { slug: 'relajacion', label: 'Relajación' },
]

export type Dificultad = 'Fácil' | 'Medio' | 'Difícil'

export interface Ejercicio {
  slug: string
  titulo: string
  categoria: CategoriaSlug
  minutos: number
  dificultad: Dificultad
  /** Uma linha: o que a aluna vai fazer. */
  consigna: string
  /** Os passos da execução, em ordem. */
  pasos: string[]
  icone: 'brain' | 'sparkle' | 'wind' | 'book'
}

export const EJERCICIOS: Ejercicio[] = [
  {
    slug: 'memoria-palabras',
    titulo: 'Memoria de palabras',
    categoria: 'memoria',
    minutos: 5,
    dificultad: 'Fácil',
    consigna: 'Memoriza 10 palabras y recupéralas sin mirar.',
    pasos: [
      'Lee la lista de 10 palabras una sola vez, sin apurarte.',
      'Tapa la lista y espera 30 segundos mirando por la ventana.',
      'Escribe todas las que recuerdes, en cualquier orden.',
      'Compara. No importa el número: importa repetirlo mañana.',
    ],
    icone: 'brain',
  },
  {
    slug: 'secuencia-colores',
    titulo: 'Secuencia de colores',
    categoria: 'memoria',
    minutos: 7,
    dificultad: 'Medio',
    consigna: 'Repite secuencias de color cada vez más largas.',
    pasos: [
      'Empieza con 3 colores. Dilos en voz alta.',
      'Agrega uno más y repite la secuencia completa desde el principio.',
      'Sigue hasta que falles dos veces seguidas.',
      'Anota hasta dónde llegaste: ese es tu número de hoy.',
    ],
    icone: 'sparkle',
  },
  {
    slug: 'respiracion-478',
    titulo: 'Respiración 4-7-8',
    categoria: 'relajacion',
    minutos: 4,
    dificultad: 'Fácil',
    consigna: 'Cuatro rondas para bajar el ruido mental.',
    pasos: [
      'Inhala por la nariz contando hasta 4.',
      'Retén el aire contando hasta 7.',
      'Exhala por la boca, despacio, contando hasta 8.',
      'Repite 4 rondas. Si te mareas, para y respira normal.',
    ],
    icone: 'wind',
  },
  {
    slug: 'lectura-recuerdo',
    titulo: 'Lectura y recuerdo',
    categoria: 'memoria',
    minutos: 8,
    dificultad: 'Medio',
    consigna: 'Lee un párrafo y cuéntalo con tus palabras.',
    pasos: [
      'Elige un párrafo de cualquier libro o noticia.',
      'Léelo una vez, con atención.',
      'Cierra el texto y cuéntalo en voz alta como si se lo explicaras a alguien.',
      'Vuelve al texto y mira qué se te escapó.',
    ],
    icone: 'book',
  },
  {
    slug: 'lista-mercado',
    titulo: 'Recuerda la lista del mercado',
    categoria: 'memoria',
    minutos: 6,
    dificultad: 'Medio',
    consigna: 'Memoriza 12 ingredientes en 60 segundos.',
    pasos: [
      'Escribe 12 ingredientes en un papel.',
      'Mírala durante 60 segundos. Agrúpalos mentalmente de 3 en 3.',
      'Da la vuelta al papel y recítalos.',
      'Los que falten, repítelos en voz alta tres veces.',
    ],
    icone: 'brain',
  },
  {
    slug: 'cuenta-regresiva',
    titulo: 'Cuenta regresiva de 7 en 7',
    categoria: 'enfoque',
    minutos: 5,
    dificultad: 'Difícil',
    consigna: 'Desde 300, resta 7 sin anotar nada.',
    pasos: [
      'Empieza en 300 y resta 7 en voz alta.',
      'Si te pierdes, vuelve al último número correcto.',
      'Sigue durante 3 minutos.',
      'Anota hasta dónde llegaste.',
    ],
    icone: 'sparkle',
  },
  {
    slug: 'atencion-sostenida',
    titulo: 'Atención sostenida',
    categoria: 'enfoque',
    minutos: 6,
    dificultad: 'Medio',
    consigna: 'Un objeto, seis minutos, nada más.',
    pasos: [
      'Elige un objeto pequeño y ponlo delante de ti.',
      'Míralo sin hacer nada más durante 6 minutos.',
      'Cada vez que la mente se vaya, vuelve al objeto sin juzgarte.',
      'Al terminar, anota cuántas veces se fue.',
    ],
    icone: 'wind',
  },
  {
    slug: 'escaneo-corporal',
    titulo: 'Escaneo corporal',
    categoria: 'relajacion',
    minutos: 9,
    dificultad: 'Fácil',
    consigna: 'Recorre el cuerpo de los pies a la cabeza.',
    pasos: [
      'Acuéstate o siéntate con la espalda apoyada.',
      'Lleva la atención a los pies y sube muy despacio.',
      'En cada zona, suelta lo que esté apretado.',
      'Termina en la cara: mandíbula, ojos, frente.',
    ],
    icone: 'wind',
  },
]

export const ejercicioPorSlug = (slug: string): Ejercicio | null =>
  EJERCICIOS.find((e) => e.slug === slug) ?? null

/** Quantos exercícios entram na sessão de um dia. */
export const EJERCICIOS_POR_SESION = 4

/**
 * A sessão do dia: 4 exercícios escolhidos a partir do número do dia.
 *
 * Rotação simples por deslocamento — o dia 1 começa no índice 0, o dia 2
 * no 1, e assim por diante, dando a volta no catálogo. É determinístico
 * (mesma entrada, mesma saída) e cobre todo o catálogo ao longo das três
 * semanas, sem repetir dois exercícios iguais no mesmo dia.
 */
export function sesionDelDia(dia: number): Ejercicio[] {
  if (EJERCICIOS.length === 0) return []
  const inicio = Math.max(0, dia - 1) % EJERCICIOS.length
  return Array.from({ length: Math.min(EJERCICIOS_POR_SESION, EJERCICIOS.length) }, (_, i) => {
    return EJERCICIOS[(inicio + i) % EJERCICIOS.length]
  })
}

/** O destaque da tela: o primeiro da sessão de hoje. */
export const ejercicioDelDia = (dia: number): Ejercicio | null => sesionDelDia(dia)[0] ?? null
