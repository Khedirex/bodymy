// =====================================================================
// O conteúdo dos exercícios interativos.
//
// Separado do catálogo porque cresce por outro motivo: o catálogo muda
// quando um exercício nasce ou morre; isto muda quando se quer mais
// variedade. Juntos, um arquivo de 400 linhas viraria 2.000.
//
// Tudo em espanhol do México, com palavras do dia a dia: o público tem
// 45-60+ e a dificuldade tem de vir do exercício, não do vocabulário.
// =====================================================================

import { barajarCon, semilla } from './ejercicios'

// ---------------------------------------------------------------------
// Palavras soltas — para 'memoria-palabras'
//
// Substantivos concretos e comuns. Abstratos ("libertad") são mais
// difíceis de evocar e mudariam a dificuldade sem avisar.
// ---------------------------------------------------------------------
export const PALABRAS: string[] = [
  'ventana', 'cuchara', 'naranja', 'zapato', 'puente', 'reloj', 'cobija',
  'maceta', 'cuaderno', 'sombrero', 'llave', 'espejo', 'canasta', 'pino',
  'botón', 'lámpara', 'vecino', 'camino', 'jarra', 'almohada', 'cartera',
  'escalera', 'pulsera', 'tijeras', 'servilleta', 'bufanda', 'cepillo',
  'abanico', 'bicicleta', 'cortina', 'florero', 'guitarra', 'hormiga',
  'ladrillo', 'manzana', 'nube', 'panadería', 'queso', 'ramo', 'semilla',
  'tortilla', 'uva', 'vela', 'zanahoria', 'alfombra', 'barco', 'caracol',
  'durazno', 'enchufe', 'fogata',
]

// ---------------------------------------------------------------------
// Lista de compras — para 'lista-mercado'
//
// Agrupada por seção do mercado. O agrupamento é de propósito: a lista
// sorteada mistura seções, e isso impede que ela resolva tudo com uma
// categoria só ("eran todas frutas") em vez de recordar item a item.
// ---------------------------------------------------------------------
export const MERCADO: Record<string, string[]> = {
  Frutas: ['plátano', 'papaya', 'melón', 'fresa', 'mango', 'guayaba', 'limón', 'pera'],
  Verduras: ['jitomate', 'cebolla', 'calabacita', 'espinaca', 'chile', 'ajo', 'nopal', 'elote'],
  Despensa: ['arroz', 'frijol', 'avena', 'aceite', 'azúcar', 'sal', 'harina', 'canela'],
  Refrigerados: ['leche', 'huevos', 'queso', 'yogur', 'mantequilla', 'crema'],
  Hogar: ['jabón', 'servilletas', 'detergente', 'focos', 'escoba', 'bolsas'],
}

const TODO_MERCADO = Object.values(MERCADO).flat()

// ---------------------------------------------------------------------
// Nomes e rostos — para 'nombres-caras'
//
// Rostos são AVATARES desenhados (iniciais + cor), nunca fotos de pessoas
// reais: usar rosto de gente de verdade num produto pago levanta uma
// questão de imagem que não vale a pena, e o exercício funciona igual.
//
// A profissão entra porque a evidência de recuperação espaçada que
// sustenta este exercício testa a associação nome-rosto-ocupação, não só
// o nome.
// ---------------------------------------------------------------------
export interface Tarjeta {
  slug: string
  nombre: string
  ocupacion: string
  /** Índice da paleta do avatar (0-5). */
  color: number
  /**
   * Só serve para escolher distratores do mesmo gênero.
   *
   * Sem isso, "enfermera" com Javier e Alberto entre as opções elimina
   * metade das alternativas de graça, e o exercício vira uma escolha
   * entre duas. É a mesma falha da inicial no avatar: uma pista que
   * responde sem lembrar.
   */
  genero: 'f' | 'm'
}

export const TARJETAS: Tarjeta[] = [
  { slug: 'carmen-r', nombre: 'Carmen', ocupacion: 'maestra', color: 0, genero: 'f' },
  { slug: 'rosa-l', nombre: 'Rosa', ocupacion: 'enfermera', color: 1, genero: 'f' },
  { slug: 'alberto-m', nombre: 'Alberto', ocupacion: 'panadero', color: 2, genero: 'm' },
  { slug: 'lucia-g', nombre: 'Lucía', ocupacion: 'contadora', color: 3, genero: 'f' },
  { slug: 'miguel-s', nombre: 'Miguel', ocupacion: 'jardinero', color: 4, genero: 'm' },
  { slug: 'elena-v', nombre: 'Elena', ocupacion: 'farmacéutica', color: 5, genero: 'f' },
  { slug: 'javier-t', nombre: 'Javier', ocupacion: 'carpintero', color: 0, genero: 'm' },
  { slug: 'pilar-n', nombre: 'Pilar', ocupacion: 'costurera', color: 1, genero: 'f' },
  { slug: 'ramon-c', nombre: 'Ramón', ocupacion: 'mecánico', color: 2, genero: 'm' },
  { slug: 'teresa-o', nombre: 'Teresa', ocupacion: 'cocinera', color: 3, genero: 'f' },
  { slug: 'andres-p', nombre: 'Andrés', ocupacion: 'veterinario', color: 4, genero: 'm' },
  { slug: 'marisol-d', nombre: 'Marisol', ocupacion: 'bibliotecaria', color: 5, genero: 'f' },
]

export const tarjetaPorSlug = (slug: string): Tarjeta | null =>
  TARJETAS.find((t) => t.slug === slug) ?? null

/** As cores dos avatares. Todas levam texto escuro por cima. */
export const COLORES_AVATAR = [
  '#F3C456', // honey-300
  '#B4CDBA', // forest-200
  '#EBD9C2', // cream-300
  '#F8D894', // honey-200
  '#DCE8DE', // forest-100
  '#FCEBC8', // honey-100
] as const

// ---------------------------------------------------------------------
// Como cada nível vira uma rodada concreta
// ---------------------------------------------------------------------

/** Quantos itens a lista tem no nível dado. Nível 1 = 5 itens. */
export const itensDoNivel = (nivel: number) => 4 + nivel

/**
 * Segundos de estudo. Encolhe conforme sobe: no nível 1 são ~4s por
 * item, e no topo pouco mais de 2s. Se o tempo crescesse junto com a
 * lista, o exercício ficaria mais LONGO, não mais difícil.
 */
export function segundosDeEstudio(nivel: number): number {
  const itens = itensDoNivel(nivel)
  const porItem = Math.max(2.2, 4.2 - nivel * 0.2)
  return Math.round(itens * porItem)
}

/** A rodada de 'memoria-palabras': o que estudar e os distratores. */
export function rondaPalabras(nivel: number, sem: number) {
  const itens = itensDoNivel(nivel)
  const baralho = barajarCon(PALABRAS, sem)
  const objetivo = baralho.slice(0, itens)
  // Tantos distratores quanto alvos: com menos, dá para acertar no chute.
  const distratores = baralho.slice(itens, itens * 2)
  return {
    objetivo,
    opciones: barajarCon([...objetivo, ...distratores], sem + 7),
    segundos: segundosDeEstudio(nivel),
  }
}

/** A rodada de 'lista-mercado', misturando seções do mercado. */
export function rondaMercado(nivel: number, sem: number) {
  const itens = itensDoNivel(nivel)
  const baralho = barajarCon(TODO_MERCADO, sem)
  const objetivo = baralho.slice(0, itens)
  const distratores = baralho.slice(itens, itens * 2)
  return {
    objetivo,
    opciones: barajarCon([...objetivo, ...distratores], sem + 7),
    segundos: segundosDeEstudio(nivel),
  }
}

/** As cartas de hoje em 'nombres-caras'. Nível 1 = 3 caras. */
export function rondaTarjetas(nivel: number, sem: number): Tarjeta[] {
  const quantas = Math.min(TARJETAS.length, 2 + nivel)
  return barajarCon(TARJETAS, sem).slice(0, quantas)
}

/** A conta de 'cuenta-regresiva': de onde parte e quanto subtrai. */
export function rondaCalculo(nivel: number, sem: number) {
  // O passo cresce antes do ponto de partida: restar de 7 em 7 é muito
  // mais difícil que restar de 3 em 3, e subir o número inicial sem
  // subir o passo só alonga o exercício.
  const pasos = [3, 3, 4, 6, 7, 7, 8, 9, 13]
  const inicios = [100, 150, 200, 200, 300, 400, 500, 600, 700]
  const i = Math.min(pasos.length - 1, Math.max(0, nivel - 1))
  const jitter = sem % 20 // varia o ponto de partida sem mudar a conta
  return { inicio: inicios[i] + jitter, paso: pasos[i], respuestas: 10 }
}

/** Exposição em milissegundos de 'mirada-rapida', por nível. */
export function msDelNivel(nivel: number): number {
  // De meio segundo a ~60ms. A faixa segue o paradigma do UFOV, cujos
  // treinos trabalham em dezenas de milissegundos.
  const escala = [500, 400, 320, 260, 210, 170, 140, 120, 100, 90, 80, 72, 66, 60]
  return escala[Math.min(escala.length - 1, Math.max(0, nivel - 1))]
}

/** A partir de que nível entra cada complicação do UFOV. */
export const NIVEL_PERIFERICO = 5
export const NIVEL_DISTRACTORES = 9

export { semilla }
