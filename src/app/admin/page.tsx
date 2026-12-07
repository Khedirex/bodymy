import Link from 'next/link'
import { getAdminOverview, getFunilNeuroMiel } from '@/lib/admin-queries'

export const dynamic = 'force-dynamic'

function fmt(dt: string) {
  return new Date(dt).toLocaleString('es-419', { dateStyle: 'short', timeStyle: 'short' })
}

function emailDoPayload(p: Record<string, unknown> | null): string {
  if (!p) return '—'
  const hotmart = (p.data as { buyer?: { email?: string } } | undefined)?.buyer?.email
  return (
    (p.customer_email as string) ??
    ((p.Customer as { email?: string })?.email) ??
    hotmart ??
    '—'
  )
}

export default async function AdminOverview() {
  const [o, funil] = await Promise.all([getAdminOverview(), getFunilNeuroMiel()])

  const cards = [
    { label: 'Total de alumnas', valor: o.totalAlunas },
    { label: 'Accesos otorgados hoy', valor: o.acessosHoje },
    { label: 'Accesos en los últimos 7 días', valor: o.acessosSemana },
  ]

  return (
    <div className="space-y-6">
      {o.produtoPrincipal && !o.produtoPrincipal.hotmartId && (
        <div className="rounded-lg border-2 border-red-300 bg-red-50 p-4">
          <p className="font-bold text-red-800">
            Neuro Miel no está conectado a Hotmart
          </p>
          <p className="mt-1 text-sm text-red-700">
            El producto no tiene <code>hotmart_product_id</code>. Mientras falte,
            cada compra responde error al webhook y <strong>nadie recibe acceso</strong>
            {' '}(Hotmart reintenta sola en cuanto lo completes, así que no se
            pierde ninguna venta ya hecha).
          </p>
          <p className="mt-2 text-sm text-red-700">
            Es el <strong>ID numérico</strong> del producto en Hotmart (el campo{' '}
            <code>data.product.id</code> del webhook), no el código del enlace{' '}
            <code>pay.hotmart.com/…</code>.
          </p>
          <Link
            href={`/admin/produtos/${o.produtoPrincipal.id}`}
            className="mt-3 inline-block rounded-md bg-red-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-800"
          >
            Completar ahora →
          </Link>
        </div>
      )}

      {/* O funil do produto que está à venda hoje. Antes disto, "entrou
          e não fez nada" era indistinguível de "nunca entrou". */}
      {funil.compraram > 0 && (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-700">
            Neuro Miel — compras reales
          </h2>

          <div className="mb-4 grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold text-slate-900">{funil.compraram}</p>
              <p className="text-xs text-slate-500">compraron</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{funil.entraram}</p>
              <p className="text-xs text-slate-500">entraron</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{funil.agiram}</p>
              <p className="text-xs text-slate-500">hicieron algo</p>
            </div>
          </div>

          <table className="w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="py-1 font-medium">Alumna</th>
                <th className="py-1 font-medium">Compró</th>
                <th className="py-1 font-medium">Última visita</th>
                <th className="py-1 font-medium">Día</th>
                <th className="py-1 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {funil.linhas.map((l) => (
                <tr key={l.email ?? l.compraEm} className="border-t border-slate-100">
                  <td className="py-1.5">
                    <span className="block text-slate-800">{l.nome ?? '(sin nombre)'}</span>
                    <span className="block text-xs text-slate-400">{l.email}</span>
                  </td>
                  <td className="py-1.5 text-slate-600">{fmt(l.compraEm)}</td>
                  <td className="py-1.5 text-slate-600">
                    {l.ultimaVisita ?? (l.diaDoProtocolo !== null ? '—' : 'nunca entró')}
                  </td>
                  <td className="py-1.5 text-slate-600">{l.diaDoProtocolo ?? '—'}</td>
                  <td className="py-1.5">
                    {l.acoes === 0 ? (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-amber-700">
                        0
                      </span>
                    ) : (
                      <span className="text-slate-800">{l.acoes}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-3 text-xs text-slate-400">
            El registro de visitas empezó el 7/12. Antes de esa fecha “última
            visita” aparece vacía aunque la alumna haya entrado.
          </p>
        </section>
      )}

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Visión general</h1>
        <Link
          href="/admin/alunas"
          className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Buscar alumna →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{c.valor}</p>
          </div>
        ))}
      </div>

      {/* Comprou e não recebeu o e-mail de acesso. É a lista que não existia
          quando 53 alunas ficaram sem instrução nenhuma. */}
      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">
          Compras sin correo de acceso{' '}
          {o.semEmailAcesso.length > 0 && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
              {o.semEmailAcesso.length}
            </span>
          )}
        </h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">Cuándo</th>
                <th className="px-3 py-2 font-medium">Alumna</th>
                <th className="px-3 py-2 font-medium">Producto</th>
                <th className="px-3 py-2 font-medium">Motivo</th>
              </tr>
            </thead>
            <tbody>
              {o.semEmailAcesso.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-slate-400">
                    Todas las compradoras recibieron su correo de acceso.
                  </td>
                </tr>
              ) : (
                o.semEmailAcesso.map((r) => (
                  <tr key={`${r.alunaId}-${r.created_at}`} className="border-b border-slate-100">
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{fmt(r.created_at)}</td>
                    <td className="px-3 py-2">
                      <Link href={`/admin/alunas/${r.alunaId}`} className="font-medium text-slate-900 underline">
                        {r.nome ?? r.email ?? r.alunaId}
                      </Link>
                      {r.nome && r.email ? (
                        <span className="block text-xs text-slate-500">{r.email}</span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{r.produto}</td>
                    <td className="px-3 py-2 text-xs text-slate-500">{r.erro ?? '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Abre la alumna y usa “Reenviar correo de acceso”.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Últimas compras (webhooks)</h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">Cuándo</th>
                <th className="px-3 py-2 font-medium">Plataforma</th>
                <th className="px-3 py-2 font-medium">Correo</th>
                <th className="px-3 py-2 font-medium">event_id</th>
                <th className="px-3 py-2 font-medium">Procesado</th>
              </tr>
            </thead>
            <tbody>
              {o.ultimosWebhooks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                    Todavía no se recibió ningún webhook.
                  </td>
                </tr>
              ) : (
                o.ultimosWebhooks.map((w) => (
                  <tr key={w.id} className="border-b border-slate-100">
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{fmt(w.created_at)}</td>
                    <td className="px-3 py-2 text-slate-600">{w.provider}</td>
                    <td className="px-3 py-2">{emailDoPayload(w.payload)}</td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-500">{w.event_id}</td>
                    <td className="px-3 py-2">
                      {w.processed ? (
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">sí</span>
                      ) : (
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">no</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
