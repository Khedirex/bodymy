import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { captureException } from '@/lib/observability'
import type { CampoControle } from './controles'

// =====================================================================
// O questionário de entrada do Neuro Miel.
//
// A LINHA do nm_perfil é o que libera o protocolo: enquanto ela não
// existe, não há `nm_protocolo` e nenhuma tela do app abre. Isso é de
// propósito — o protocolo é ancorado numa data, e ancorar antes de saber
// se ela pode tomar mel (alergia, diabetes, gravidez) seria marcar o dia
// 1 de alguém que talvez não deva começar.
//
// As perguntas vivem aqui, em dados, e não espalhadas no JSX: a rota da
// API valida a resposta contra ESTA lista, então nenhuma opção chega ao
// banco sem existir na tela.
// =====================================================================

export const RANGOS_EDAD = [
  { valor: 'menos-35', label: 'Menos de 35' },
  { valor: '35-44', label: '35 a 44' },
  { valor: '45-54', label: '45 a 54' },
  { valor: '55-64', label: '55 a 64' },
  { valor: '65-mas', label: '65 o más' },
] as const

export const MOLESTIAS = [
  { valor: 'nombres', label: 'Se me escapan los nombres' },
  { valor: 'objetos', label: 'Olvido dónde dejé las cosas' },
  { valor: 'palabras', label: 'Pierdo la palabra a media frase' },
  { valor: 'concentracion', label: 'Me cuesta concentrarme' },
  { valor: 'niebla', label: 'Siento la cabeza nublada' },
] as const

// A linha de base usa os MESMOS três controles do seguimiento diário,
// importados de um lugar só. É o que torna a resposta de hoje um día 0
// comparável: o gráfico de claridad é a média destes três, então a curva
// começa no número que ela deu aqui.
//
// Memória de propósito não está entre eles: ela é medida pelos exercícios,
// com pontuação objetiva, e não por autoavaliação.
export { CONTROLES as CONTROLES_BASE } from './controles'

// As quatro perguntas de segurança. A receita é mel com romero: mel é
// açúcar, romero em quantidade medicinal não é para quem está grávida, e
// alergia a mel ou pólen é motivo para NÃO tomar.
//
// `grave` marca o que pede uma conversa com médico ANTES de começar, e é
// o que decide se a tela de aviso aparece.
export const ALERTAS = [
  {
    campo: 'alergia',
    label: 'Tengo alergia a la miel, al polen o al romero',
    aviso: 'No tomes la miel. Habla con tu médico antes de empezar la receta.',
  },
  {
    campo: 'embarazo',
    label: 'Estoy embarazada o amamantando',
    aviso:
      'El romero en cantidad medicinal no se recomienda en el embarazo ni en la lactancia. Consulta a tu médico antes de preparar el frasco.',
  },
  {
    campo: 'diabetes',
    label: 'Tengo diabetes o azúcar alta',
    aviso:
      'La miel es azúcar. Pregúntale a tu médico qué cantidad puedes tomar al día antes de empezar.',
  },
  {
    campo: 'med_habitual',
    label: 'Tomo algún medicamento todos los días',
    aviso:
      'Comenta con tu médico que vas a tomar miel con romero a diario, por si conviene separarlo de tu medicación.',
  },
] as const

export type CampoAlerta = (typeof ALERTAS)[number]['campo']
export type CampoBase = CampoControle

export interface PerfilNM {
  edadRango: string | null
  molestia: string | null
  base: Record<CampoBase, number | null>
  alertas: Record<CampoAlerta, boolean>
  completadoEm: string
}

/**
 * O perfil da aluna, ou null quando ela ainda não respondeu.
 *
 * O null é o portão: o layout das telas autenticadas manda para o
 * questionário, e a rota que cria o protocolo só grava depois daqui.
 */
export const getPerfilNM = cache(async (userId: string): Promise<PerfilNM | null> => {
  if (!userId) return null
  const supabase = createClient()
  const { data, error } = await supabase
    .from('nm_perfil')
    .select(
      'edad_rango, molestia, base_energia, base_enfoque, base_sueno, med_habitual, diabetes, embarazo, alergia, completado_em',
    )
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    captureException(new Error(`[nm.getPerfilNM] ${error.message}`), {
      code: error.code,
      userId,
    })
    // Devolver null aqui prenderia a aluna num questionário que ela já
    // respondeu. Uma falha de leitura não é "não respondeu": deixamos
    // passar e seguimos com o protocolo que ela já tem.
    return null
  }
  if (!data) return null

  return {
    edadRango: (data.edad_rango as string | null) ?? null,
    molestia: (data.molestia as string | null) ?? null,
    base: {
      energia: (data.base_energia as number | null) ?? null,
      enfoque: (data.base_enfoque as number | null) ?? null,
      sueno: (data.base_sueno as number | null) ?? null,
    },
    alertas: {
      alergia: Boolean(data.alergia),
      embarazo: Boolean(data.embarazo),
      diabetes: Boolean(data.diabetes),
      med_habitual: Boolean(data.med_habitual),
    },
    completadoEm: data.completado_em as string,
  }
})

/**
 * A linha de base vale como día 0 do gráfico de claridad?
 *
 * Só se ela mexeu nos três controles. A média de um ou dois não é o mesmo
 * número que a média de três, e misturar os dois cálculos na mesma curva
 * inventaria uma queda (ou uma subida) que não aconteceu.
 */
export function claridadBase(perfil: PerfilNM | null): number | null {
  if (!perfil) return null
  const valores = [perfil.base.energia, perfil.base.enfoque, perfil.base.sueno]
  if (valores.some((v) => typeof v !== 'number')) return null
  return Math.round((valores as number[]).reduce((s, v) => s + v, 0) / valores.length)
}
