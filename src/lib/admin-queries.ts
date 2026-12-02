import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { calcularRacha } from '@/lib/nm/estado'
import { todayISO, diffDays } from '@/lib/dates'
import type { Product, Entitlement } from '@/types/db'

// =====================================================================
// Consultas do painel admin. TODAS usam a service role (enxergam tudo,
// ignoram RLS). Só devem ser chamadas após o guard de admin.
// =====================================================================

// Escapa o termo de busca para uso no filtro .or() do PostgREST.
function safeSearch(q: string): string {
  return q.replace(/[(),*]/g, ' ').trim().slice(0, 80)
}

export async function getAdminOverview() {
  const admin = createAdminClient()
  const hoje = todayISO()
  const seteDiasAtras = new Date(Date.now() - 7 * 86400000).toISOString()

  const [{ count: totalAlunas }, { count: acessosHoje }, { count: acessosSemana }, ultimos, semEmail] =
    await Promise.all([
      admin.from('profiles').select('id', { count: 'exact', head: true }),
      admin
        .from('entitlements')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', `${hoje}T00:00:00`),
      admin
        .from('entitlements')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', seteDiasAtras),
      // Sem filtro de provider: a venda hoje é Hotmart, e o painel mostrava
      // só Kiwify — ou seja, não mostrava compra nenhuma.
      admin
        .from('webhook_events')
        .select('id, provider, event_id, processed, created_at, payload')
        .order('created_at', { ascending: false })
        .limit(10),
      // Comprou e NÃO recebeu o e-mail de acesso. Esta lista existe para que
      // uma falha de envio apareça aqui em vez de virar reclamação.
      admin
        .from('entitlements')
        .select('user_id, created_at, acesso_email_erro, profile:profiles(nome, email), product:products(nome)')
        .eq('status', 'ativo')
        .is('acesso_email_em', null)
        .order('created_at', { ascending: false })
        .limit(50),
    ])

  // O elo entre a venda e o acesso. Sem hotmart_product_id, o webhook não
  // encontra o produto, devolve 500 e a compra fica sem liberar nada — foi
  // exatamente assim que uma venda ficou enterrada antes. Melhor a falha
  // aparecer aqui, grande, do que numa reclamação.
  const { data: nm } = await admin
    .from('products')
    .select('id, nome, hotmart_product_id')
    .eq('slug', 'neuro-miel')
    .maybeSingle()

  return {
    produtoPrincipal: nm
      ? {
          id: nm.id as string,
          nome: nm.nome as string,
          hotmartId: (nm.hotmart_product_id as string | null) ?? null,
        }
      : null,
    totalAlunas: totalAlunas ?? 0,
    acessosHoje: acessosHoje ?? 0,
    acessosSemana: acessosSemana ?? 0,
    ultimosWebhooks: (ultimos.data ?? []) as Array<{
      id: string
      provider: string
      event_id: string
      processed: boolean
      created_at: string
      payload: Record<string, unknown> | null
    }>,
    semEmailAcesso: (semEmail.data ?? []).map((r) => {
      const perfil = r.profile as unknown as { nome?: string; email?: string } | null
      const produto = r.product as unknown as { nome?: string } | null
      return {
        alunaId: r.user_id as string,
        nome: perfil?.nome ?? null,
        email: perfil?.email ?? null,
        produto: produto?.nome ?? '—',
        erro: (r.acesso_email_erro as string) ?? null,
        created_at: r.created_at as string,
      }
    }),
  }
}

export interface AlunaRow {
  id: string
  nome: string | null
  email: string | null
  created_at: string
  produtosAtivos: string[]
  ultimoLogin: string | null
}

export async function listAlunas(opts: { q?: string; page?: number; perPage?: number }) {
  const admin = createAdminClient()
  const page = Math.max(1, opts.page ?? 1)
  const perPage = opts.perPage ?? 20
  const from = (page - 1) * perPage

  let query = admin
    .from('profiles')
    .select('id, nome, email, created_at', { count: 'exact' })
  const q = opts.q ? safeSearch(opts.q) : ''
  if (q) query = query.or(`nome.ilike.%${q}%,email.ilike.%${q}%`)
  query = query.order('created_at', { ascending: false }).range(from, from + perPage - 1)

  const { data, count } = await query
  const rows = (data ?? []) as Array<{ id: string; nome: string | null; email: string | null; created_at: string }>
  const ids = rows.map((r) => r.id)

  // Produtos ativos por aluna.
  const porAluna = new Map<string, string[]>()
  if (ids.length) {
    const { data: ents } = await admin
      .from('entitlements')
      .select('user_id, product:products(nome)')
      .in('user_id', ids)
      .eq('status', 'ativo')
    for (const e of ents ?? []) {
      const nome = (e.product as unknown as { nome?: string })?.nome
      if (!nome) continue
      const arr = porAluna.get(e.user_id as string) ?? []
      arr.push(nome)
      porAluna.set(e.user_id as string, arr)
    }
  }

  // Último login (auth.users) — uma chamada por linha (tabela interna).
  const logins = await Promise.all(
    ids.map(async (id) => {
      const { data } = await admin.auth.admin.getUserById(id)
      return [id, (data.user as { last_sign_in_at?: string } | null)?.last_sign_in_at ?? null] as const
    }),
  )
  const loginMap = new Map(logins)

  const out: AlunaRow[] = rows.map((r) => ({
    ...r,
    produtosAtivos: porAluna.get(r.id) ?? [],
    ultimoLogin: loginMap.get(r.id) ?? null,
  }))

  return { rows: out, total: count ?? 0, page, perPage }
}

export interface EntitlementView extends Entitlement {
  produtoNome: string
  produtoSlug: string
}

/**
 * A ficha de uma aluna no painel — agora com os dados do Neuro Miel.
 *
 * O histórico de webhooks continua aqui porque é o que responde à pergunta
 * mais comum do suporte ("ela comprou e não recebeu?"): sem ele, a resposta
 * exige abrir a Hotmart em outra aba.
 */
export async function getAlunaFicha(id: string) {
  const admin = createAdminClient()

  const { data: profile } = await admin.from('profiles').select('*').eq('id', id).maybeSingle()
  if (!profile) return null

  const { data: authRes } = await admin.auth.admin.getUserById(id)
  const authUser = authRes.user as
    | { email?: string; created_at?: string; last_sign_in_at?: string; email_confirmed_at?: string }
    | null

  const { data: entsRaw } = await admin
    .from('entitlements')
    .select('*, product:products(nome, slug)')
    .eq('user_id', id)
    .order('created_at', { ascending: false })
  const entitlements: EntitlementView[] = (entsRaw ?? []).map((e) => ({
    ...(e as Entitlement),
    produtoNome: (e.product as unknown as { nome?: string })?.nome ?? '?',
    produtoSlug: (e.product as unknown as { slug?: string })?.slug ?? '',
  }))

  const [{ data: protocolo }, { data: dias }, { count: ejercicios }, { count: frascos }, { data: mensagens }] =
    await Promise.all([
      admin.from('nm_protocolo').select('inicio_em').eq('user_id', id).maybeSingle(),
      admin
        .from('nm_dia')
        .select('fecha, animo, energia, enfoque, sueno, tareas, nota')
        .eq('user_id', id)
        .order('fecha', { ascending: false })
        .limit(21),
      admin.from('nm_ejercicio_log').select('ejercicio', { count: 'exact', head: true }).eq('user_id', id),
      admin.from('nm_receta').select('id', { count: 'exact', head: true }).eq('user_id', id),
      admin
        .from('nm_chat')
        .select('autor, texto, created_at')
        .eq('user_id', id)
        .order('created_at', { ascending: false })
        .limit(10),
    ])

  const registros = (dias ?? []) as Array<{
    fecha: string
    animo: number | null
    energia: number | null
    enfoque: number | null
    sueno: number | null
    tareas: string[] | null
    nota: string | null
  }>

  const inicioEm = (protocolo?.inicio_em as string | undefined) ?? null
  const hoje = todayISO()
  const dia = inicioEm ? Math.max(1, diffDays(hoje, inicioEm) + 1) : null
  const racha = calcularRacha(registros.map((r) => r.fecha), hoje)

  // Histórico de webhooks desta aluna (por e-mail no payload).
  const email = (profile.email as string) ?? authUser?.email ?? ''
  let webhooks: Array<{ event_id: string; processed: boolean; created_at: string; payload: Record<string, unknown> | null }> = []
  if (email) {
    const { data: wh } = await admin
      .from('webhook_events')
      .select('event_id, processed, created_at, payload')
      .order('created_at', { ascending: false })
      .limit(200)
    webhooks = (wh ?? [])
      .filter((w) => {
        const p = (w.payload ?? {}) as Record<string, unknown>
        const e =
          (p.customer_email as string) ?? ((p.Customer as { email?: string })?.email) ?? ''
        return e?.toLowerCase() === email.toLowerCase()
      })
      .slice(0, 20)
  }

  return {
    profile: profile as { id: string; nome: string | null; email: string | null; onboarding_completo: boolean; created_at: string },
    auth: {
      created_at: authUser?.created_at ?? null,
      last_sign_in_at: authUser?.last_sign_in_at ?? null,
      confirmado: Boolean(authUser?.email_confirmed_at),
    },
    entitlements,
    webhooks,
    // Neuro Miel:
    neuroMiel: {
      inicioEm,
      dia,
      racha,
      diasRegistrados: registros.length,
      tareasHechas: registros.reduce((s, r) => s + (r.tareas?.length ?? 0), 0),
      ejerciciosHechos: ejercicios ?? 0,
      frascosPreparados: frascos ?? 0,
      registros,
      mensagens: (mensagens ?? []) as Array<{ autor: string; texto: string | null; created_at: string }>,
    },
  }
}

// Lista de produtos ATIVOS (para o seletor de "conceder acesso").
export async function listProductsSimple(): Promise<Pick<Product, 'id' | 'nome' | 'slug' | 'tipo'>[]> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('products')
    .select('id, nome, slug, tipo')
    .eq('ativo', true)
    .order('nome', { ascending: true })
  return (data ?? []) as Pick<Product, 'id' | 'nome' | 'slug' | 'tipo'>[]
}

// --- Produtos (Parte 3) ---------------------------------------------
export interface ProductAdminRow extends Product {
  compradores: number
}

export async function listProductsAdmin(): Promise<ProductAdminRow[]> {
  const admin = createAdminClient()
  const { data: products } = await admin
    .from('products')
    .select('*')
    .order('created_at', { ascending: true })

  const { data: ents } = await admin
    .from('entitlements')
    .select('product_id')
    .eq('status', 'ativo')
  const counts = new Map<string, number>()
  for (const e of ents ?? []) {
    const pid = e.product_id as string
    counts.set(pid, (counts.get(pid) ?? 0) + 1)
  }

  return (products ?? []).map((p) => ({
    ...(p as Product),
    compradores: counts.get((p as Product).id) ?? 0,
  }))
}

export interface UpsellRow {
  id: string
  upsell_product_id: string
  ordem: number
  ativo: boolean
  produto: Pick<Product, 'id' | 'nome' | 'slug' | 'tipo'> | null
}

export async function getProductAdmin(id: string): Promise<{
  product: Product
  upsells: UpsellRow[]
  todos: Pick<Product, 'id' | 'nome' | 'slug' | 'tipo'>[]
} | null> {
  const admin = createAdminClient()
  const { data: product } = await admin.from('products').select('*').eq('id', id).maybeSingle()
  if (!product) return null

  const { data: ups } = await admin
    .from('product_upsells')
    .select('id, upsell_product_id, ordem, ativo')
    .eq('product_id', id)
    .order('ordem', { ascending: true })

  const upsellIds = (ups ?? []).map((u) => u.upsell_product_id as string)
  const { data: upProds } = upsellIds.length
    ? await admin.from('products').select('id, nome, slug, tipo').in('id', upsellIds)
    : { data: [] as Pick<Product, 'id' | 'nome' | 'slug' | 'tipo'>[] }
  const prodMap = new Map((upProds ?? []).map((p) => [p.id, p as Pick<Product, 'id' | 'nome' | 'slug' | 'tipo'>]))

  const upsells: UpsellRow[] = (ups ?? []).map((u) => ({
    id: u.id as string,
    upsell_product_id: u.upsell_product_id as string,
    ordem: u.ordem as number,
    ativo: u.ativo as boolean,
    produto: prodMap.get(u.upsell_product_id as string) ?? null,
  }))

  const { data: todos } = await admin
    .from('products')
    .select('id, nome, slug, tipo')
    .order('nome', { ascending: true })

  return {
    product: product as Product,
    upsells,
    todos: (todos ?? []) as Pick<Product, 'id' | 'nome' | 'slug' | 'tipo'>[],
  }
}

