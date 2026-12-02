// =====================================================================
// Logros — as conquistas de "Mi progreso".
//
// Cada logro é um predicado sobre os números do protocolo, não um registro
// no banco. Isso significa que: (a) não há estado para sincronizar, (b)
// corrigir um critério corrige o histórico de todas as alunas de uma vez,
// e (c) um logro novo não exige migração nenhuma.
// =====================================================================

export interface NumerosProtocolo {
  /** Dia atual do protocolo (1 em diante). */
  dia: number
  /** Dias com pelo menos um registro de seguimiento. */
  diasRegistrados: number
  /** Dias seguidos até hoje. */
  racha: number
  /** Tarefas marcadas em todo o protocolo. */
  tareasHechas: number
  /** Ejercicios mentales concluídos. */
  ejerciciosHechos: number
  /** Frascos preparados. */
  frascosPreparados: number
}

export interface Logro {
  slug: string
  titulo: string
  descripcion: string
  icone: 'medal' | 'jar' | 'brain' | 'trend' | 'moon' | 'calendar'
  /** True quando a aluna já conquistou. */
  cumple: (n: NumerosProtocolo) => boolean
  /** 0..1 — para a barrinha de "quase lá" nos que ainda faltam. */
  avance: (n: NumerosProtocolo) => number
}

const razao = (feito: number, meta: number) =>
  meta <= 0 ? 1 : Math.min(1, Math.max(0, feito / meta))

export const LOGROS: Logro[] = [
  {
    slug: 'primer-frasco',
    titulo: 'Primer frasco',
    descripcion: 'Preparaste tu Neuro Miel por primera vez.',
    icone: 'jar',
    cumple: (n) => n.frascosPreparados >= 1,
    avance: (n) => razao(n.frascosPreparados, 1),
  },
  {
    slug: 'primera-semana',
    titulo: 'Primera semana',
    descripcion: 'Completaste la fase de Activación.',
    icone: 'calendar',
    cumple: (n) => n.dia > 7,
    avance: (n) => razao(n.dia - 1, 7),
  },
  {
    slug: 'racha-7',
    titulo: '7 días seguidos',
    descripcion: 'Una semana sin saltarte un solo registro.',
    icone: 'trend',
    cumple: (n) => n.racha >= 7,
    avance: (n) => razao(n.racha, 7),
  },
  {
    slug: 'mente-despierta',
    titulo: 'Mente despierta',
    descripcion: '20 ejercicios mentales completados.',
    icone: 'brain',
    cumple: (n) => n.ejerciciosHechos >= 20,
    avance: (n) => razao(n.ejerciciosHechos, 20),
  },
  {
    slug: 'constancia',
    titulo: 'Constancia',
    descripcion: '50 tareas marcadas a lo largo del protocolo.',
    icone: 'medal',
    cumple: (n) => n.tareasHechas >= 50,
    avance: (n) => razao(n.tareasHechas, 50),
  },
  {
    slug: 'protocolo-completo',
    titulo: 'Protocolo completo',
    descripcion: 'Los 21 días, de principio a fin.',
    icone: 'moon',
    cumple: (n) => n.dia > 21,
    avance: (n) => razao(n.dia - 1, 21),
  },
]

export interface LogroEstado extends Logro {
  conquistado: boolean
  progreso: number
}

/** Os logros já resolvidos para esta aluna, conquistados primeiro. */
export function logrosDe(n: NumerosProtocolo): LogroEstado[] {
  return LOGROS.map((l) => ({
    ...l,
    conquistado: l.cumple(n),
    progreso: l.cumple(n) ? 1 : l.avance(n),
  })).sort((a, b) => {
    if (a.conquistado !== b.conquistado) return a.conquistado ? -1 : 1
    return b.progreso - a.progreso
  })
}
