import 'server-only'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { temAcessoNM } from './estado'
import type { SupabaseClient, User } from '@supabase/supabase-js'

// =====================================================================
// O portão comum das rotas /api/nm/*.
//
// Cada rota validava sessão e acesso por conta própria — e bastava uma
// esquecer para o conteúdo vazar. Aqui a checagem é uma só, e a rota que
// não chamar este guard não compila (não tem de onde tirar o `user`).
// =====================================================================

export type Guard =
  | { ok: true; user: User; supabase: SupabaseClient }
  | { ok: false; res: NextResponse }

export async function guardNM(): Promise<Guard> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, res: NextResponse.json({ erro: 'nao_autenticado' }, { status: 401 }) }
  }
  if (!(await temAcessoNM(user.id))) {
    return { ok: false, res: NextResponse.json({ erro: 'sem_acesso' }, { status: 403 }) }
  }
  return { ok: true, user, supabase }
}

/** Lê o JSON do corpo sem derrubar a rota quando ele vem vazio ou torto. */
export async function lerCorpo<T extends object>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T
  } catch {
    return null
  }
}

/** Inteiro de 0 a 100, ou null quando o valor não serve. */
export function pct(valor: unknown): number | null {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return null
  return Math.max(0, Math.min(100, Math.round(valor)))
}
