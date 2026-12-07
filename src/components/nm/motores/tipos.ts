import type { EjercicioInteractivo } from '@/lib/nm/ejercicios'

// O contrato comum dos motores.
//
// O motor não sabe salvar nem desenhar o resultado: ele joga a rodada e
// chama onTerminar. Quem persiste é o EjercicioRunner, num lugar só —
// cinco motores com cinco cópias da chamada à API seriam cinco jeitos
// diferentes de errar o tratamento de falha de rede.
export interface PropsMotor {
  ejercicio: EjercicioInteractivo
  /** Nível atual da aluna neste exercício (1 em diante). */
  nivel: number
  /** Semente do dia: mesmo dia, mesmo conteúdo. */
  semilla: number
  /** Pontuação 0-100 e o que vale guardar da rodada. */
  onTerminar: (puntaje: number, detalle?: Record<string, unknown>) => void
}
