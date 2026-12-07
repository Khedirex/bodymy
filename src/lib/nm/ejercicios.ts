// =====================================================================
// Ejercicios mentales — catálogo, sessão do dia e dificuldade.
//
// Há dois tipos, e a diferença não é estética:
//
//  'guiado'      — instrução + cronômetro. É o certo para o que o app não
//                  consegue medir e que funciona melhor longe da tela:
//                  respiração, escaneo corporal, atenção num objeto.
//
//  'interactivo' — o app apresenta, cronometra, corrige e pontua. É o
//                  certo para memória. Antes esses também eram texto, e o
//                  app mandava a aluna pegar papel e caneta: sem correção
//                  não há pontuação, sem pontuação não há progressão, e
//                  sem dificuldade adaptativa não é treino, é passatempo.
//
// A "sesión de hoy" é DETERMINÍSTICA: mesma entrada, mesma saída. A aluna
// que fecha e reabre o app vê a mesma lista, e duas alunas no mesmo dia
// veem a mesma sessão — o que torna o suporte ao vivo possível.
//
// Puro (sem server-only): usado no servidor e nos componentes.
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

export type IconeEjercicio = 'brain' | 'sparkle' | 'wind' | 'book' | 'pulse' | 'user'

/** Os motores interativos. Cada um tem um componente dedicado. */
export type MotorSlug =
  | 'recuerdo-lista'
  | 'secuencia'
  | 'calculo'
  | 'mirada-rapida'
  | 'nombres-caras'

interface Base {
  slug: string
  titulo: string
  categoria: CategoriaSlug
  /** Duração sugerida. Nos interativos é estimativa, não trava a sessão. */
  minutos: number
  dificultad: Dificultad
  /** Uma linha: o que a aluna vai fazer. */
  consigna: string
  icone: IconeEjercicio
}

export interface EjercicioGuiado extends Base {
  tipo: 'guiado'
  /** Os passos da execução, em ordem. */
  pasos: string[]
}

export interface EjercicioInteractivo extends Base {
  tipo: 'interactivo'
  motor: MotorSlug
  /** Como jogar, em uma ou duas linhas. Não é passo a passo. */
  instruccion: string
}

export type Ejercicio = EjercicioGuiado | EjercicioInteractivo

export const esInteractivo = (e: Ejercicio): e is EjercicioInteractivo =>
  e.tipo === 'interactivo'

// ---------------------------------------------------------------------
// O catálogo
// ---------------------------------------------------------------------
export const EJERCICIOS: Ejercicio[] = [
  {
    tipo: 'interactivo',
    motor: 'mirada-rapida',
    slug: 'mirada-rapida',
    titulo: 'Mirada rápida',
    categoria: 'enfoque',
    minutos: 6,
    dificultad: 'Medio',
    consigna: 'Identifica lo que aparece en un parpadeo.',
    instruccion:
      'Una figura aparece en el centro por un instante. Dinos cuál era. Cada acierto la hace más rápida.',
    icone: 'sparkle',
  },
  {
    tipo: 'interactivo',
    motor: 'recuerdo-lista',
    slug: 'memoria-palabras',
    titulo: 'Memoria de palabras',
    categoria: 'memoria',
    minutos: 5,
    dificultad: 'Fácil',
    consigna: 'Memoriza las palabras y recupéralas sin verlas.',
    instruccion:
      'Verás una lista durante unos segundos. Después desaparece y tú marcas las que recuerdes.',
    icone: 'brain',
  },
  {
    tipo: 'interactivo',
    motor: 'secuencia',
    slug: 'secuencia-colores',
    titulo: 'Secuencia de colores',
    categoria: 'memoria',
    minutos: 7,
    dificultad: 'Medio',
    consigna: 'Repite secuencias cada vez más largas.',
    instruccion:
      'La secuencia se enciende y tú la repites en el mismo orden. Crece de a uno hasta que falles.',
    icone: 'sparkle',
  },
  {
    tipo: 'interactivo',
    motor: 'nombres-caras',
    slug: 'nombres-caras',
    titulo: 'Nombres y caras',
    categoria: 'memoria',
    minutos: 8,
    dificultad: 'Medio',
    consigna: 'Aprende nombres y recupéralos días después.',
    instruccion:
      'Conoces algunas caras con su nombre y te preguntamos poco después. Los que aciertes vuelven en días siguientes.',
    icone: 'user',
  },
  {
    tipo: 'interactivo',
    motor: 'recuerdo-lista',
    slug: 'lista-mercado',
    titulo: 'Recuerda la lista del mercado',
    categoria: 'memoria',
    minutos: 6,
    dificultad: 'Medio',
    consigna: 'Memoriza la compra y recupérala completa.',
    instruccion:
      'Una lista de mercado aparece unos segundos. Después marcas lo que recuerdes entre más opciones.',
    icone: 'brain',
  },
  {
    tipo: 'interactivo',
    motor: 'calculo',
    slug: 'cuenta-regresiva',
    titulo: 'Cuenta regresiva',
    categoria: 'enfoque',
    minutos: 5,
    dificultad: 'Difícil',
    consigna: 'Resta de cabeza, sin anotar nada.',
    instruccion:
      'Te damos un número de partida y cuánto restar. Escribes cada resultado; nosotros llevamos la cuenta.',
    icone: 'pulse',
  },
  {
    tipo: 'guiado',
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
    tipo: 'guiado',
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
    tipo: 'guiado',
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
  {
    tipo: 'guiado',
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

// ---------------------------------------------------------------------
// Dificuldade adaptativa
// ---------------------------------------------------------------------

/** Até onde a escada sobe em cada motor. */
export const NIVEL_MAXIMO: Record<MotorSlug, number> = {
  'recuerdo-lista': 11,
  secuencia: 12,
  calculo: 9,
  'mirada-rapida': 14,
  'nombres-caras': 6,
}

/**
 * O nível da próxima sessão, a partir do desempenho desta.
 *
 * Escada assimétrica, como nos protocolos de treino: sobe com acerto
 * alto, desce só quando o desempenho cai bastante, e fica onde está no
 * meio. Uma escada simétrica faz a aluna oscilar entre dois níveis para
 * sempre e nunca sentir que avançou.
 */
export function siguienteNivel(motor: MotorSlug, nivel: number, puntaje: number): number {
  const techo = NIVEL_MAXIMO[motor]
  if (puntaje >= 85) return Math.min(techo, nivel + 1)
  if (puntaje < 50) return Math.max(1, nivel - 1)
  return nivel
}

/**
 * Escolhe de forma determinística a partir de uma semente.
 *
 * Math.random() daria uma lista diferente a cada repintura do React, e a
 * aluna veria o conteúdo trocar no meio do exercício. Com semente, o
 * mesmo dia devolve sempre o mesmo conteúdo.
 */
export function semilla(texto: string): number {
  let h = 2166136261
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/** Embaralha com semente — mesma semente, mesma ordem. */
export function barajarCon<T>(itens: T[], sem: number): T[] {
  const out = [...itens]
  let s = sem || 1
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296
    const j = s % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
