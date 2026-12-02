import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { captureException } from '@/lib/observability'
import type { Product } from '@/types/db'
import type { PostgrestError } from '@supabase/supabase-js'

// =====================================================================
// Consultas gerais de catálogo/compra.
//
// O conteúdo do Neuro Miel não passa por aqui — ele vive em src/lib/nm/.
// O que resta neste arquivo é o que fala de PRODUTO: o que a aluna
// comprou. É o elo entre a compra e o app.
// =====================================================================

function logDbError(fn: string, error: PostgrestError, ctx: Record<string, unknown> = {}) {
  captureException(new Error(`[queries.${fn}] ${error.message}`), { code: error.code, ...ctx })
}

/** Os produtos que a aluna tem ativos — usado na tela "Mi cuenta". */
export async function getMyAccesses(userId: string): Promise<Product[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('entitlements')
    .select('product:products(*), status')
    .eq('user_id', userId)
    .eq('status', 'ativo')
  if (error) {
    logDbError('getMyAccesses', error, { userId })
    return []
  }
  return (data ?? []).map((r) => r.product as unknown as Product).filter(Boolean)
}
