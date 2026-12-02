import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAlunaFicha, listProductsSimple } from '@/lib/admin-queries'
import { AlunaActions } from '@/components/admin/AlunaActions'

export const dynamic = 'force-dynamic'

function fmt(dt: string | null) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('es-419', { dateStyle: 'short', timeStyle: 'short' })
}

export default async function AlunaFichaPage({ params }: { params: { id: string } }) {
  const [ficha, produtos] = await Promise.all([getAlunaFicha(params.id), listProductsSimple()])
  if (!ficha) notFound()

  const { profile, auth, entitlements, webhooks, neuroMiel: nm } = ficha

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/alunas" className="hover:underline">← Alumnas</Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Coluna esquerda: dados + progresso */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h1 className="text-lg font-bold text-slate-900">{profile.nome ?? '(sin nombre)'}</h1>
            <p className="text-sm text-slate-600">{profile.email}</p>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <dt className="text-slate-500">Registro</dt><dd className="text-slate-800">{fmt(auth.created_at ?? profile.created_at)}</dd>
              <dt className="text-slate-500">Último acceso</dt><dd className="text-slate-800">{fmt(auth.last_sign_in_at)}</dd>
              <dt className="text-slate-500">Correo confirmado</dt><dd className="text-slate-800">{auth.confirmado ? 'sí' : 'no'}</dd>
              <dt className="text-slate-500">Onboarding</dt><dd className="text-slate-800">{profile.onboarding_completo ? 'completo' : 'pendiente'}</dd>
            </dl>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">Neuro Miel</h2>
            {nm.inicioEm ? (
              <>
                <div className="grid grid-cols-3 gap-3 text-center sm:grid-cols-6">
                  <div><p className="text-2xl font-bold text-slate-900">{nm.dia ?? '—'}</p><p className="text-xs text-slate-500">día</p></div>
                  <div><p className="text-2xl font-bold text-slate-900">{nm.racha}</p><p className="text-xs text-slate-500">racha</p></div>
                  <div><p className="text-2xl font-bold text-slate-900">{nm.diasRegistrados}</p><p className="text-xs text-slate-500">registros</p></div>
                  <div><p className="text-2xl font-bold text-slate-900">{nm.tareasHechas}</p><p className="text-xs text-slate-500">tareas</p></div>
                  <div><p className="text-2xl font-bold text-slate-900">{nm.ejerciciosHechos}</p><p className="text-xs text-slate-500">ejercicios</p></div>
                  <div><p className="text-2xl font-bold text-slate-900">{nm.frascosPreparados}</p><p className="text-xs text-slate-500">frascos</p></div>
                </div>
                <p className="mt-3 text-xs text-slate-500">Empezó el {nm.inicioEm}</p>
              </>
            ) : (
              <p className="text-sm text-slate-400">Todavía no empezó el protocolo.</p>
            )}

            {nm.registros.length > 0 && (
              <table className="mt-4 w-full text-sm">
                <thead className="text-left text-slate-500">
                  <tr>
                    <th className="py-1 font-medium">Fecha</th>
                    <th className="py-1 font-medium">Ánimo</th>
                    <th className="py-1 font-medium">Ene/Enf/Sue</th>
                    <th className="py-1 font-medium">Tareas</th>
                  </tr>
                </thead>
                <tbody>
                  {nm.registros.map((r) => (
                    <tr key={r.fecha} className="border-t border-slate-100">
                      <td className="py-1.5 text-slate-700">{r.fecha}</td>
                      <td className="py-1.5 text-slate-600">{r.animo ?? '—'}</td>
                      <td className="py-1.5 text-slate-600">
                        {r.energia ?? '—'} / {r.enfoque ?? '—'} / {r.sueno ?? '—'}
                      </td>
                      <td className="py-1.5 text-slate-600">{r.tareas?.length ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Chat</h2>
            {nm.mensagens.length === 0 ? (
              <p className="text-sm text-slate-400">Sin mensajes.</p>
            ) : (
              <ul className="space-y-2">
                {nm.mensagens.map((m, i) => (
                  <li key={i} className="border-t border-slate-100 pt-2 text-sm">
                    <p className="text-slate-800">
                      <span className="mr-1 text-xs font-semibold uppercase text-slate-400">{m.autor}</span>
                      {m.texto}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{fmt(m.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Accesos</h2>
            {entitlements.length === 0 ? (
              <p className="text-sm text-slate-400">Sin accesos.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-left text-slate-500">
                  <tr><th className="py-1 font-medium">Producto</th><th className="py-1 font-medium">Estado</th><th className="py-1 font-medium">Origen</th><th className="py-1 font-medium">Fecha</th></tr>
                </thead>
                <tbody>
                  {entitlements.map((e) => (
                    <tr key={e.id} className="border-t border-slate-100">
                      <td className="py-1.5 text-slate-800">{e.produtoNome}</td>
                      <td className="py-1.5">{e.status === 'ativo' ? <span className="text-emerald-700">ativo</span> : <span className="text-slate-400">{e.status}</span>}</td>
                      <td className="py-1.5 text-slate-600">{e.origem}</td>
                      <td className="py-1.5 text-slate-600">{fmt(e.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Histórico de webhooks</h2>
            {webhooks.length === 0 ? (
              <p className="text-sm text-slate-400">Sin webhooks para este correo.</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {webhooks.map((w) => (
                  <li key={w.event_id} className="flex justify-between border-t border-slate-100 py-1">
                    <span className="font-mono text-xs text-slate-500">{w.event_id}</span>
                    <span className="text-slate-600">{fmt(w.created_at)} · {w.processed ? 'ok' : 'pendiente'}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Coluna direita: ações */}
        <div>
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Acciones</h2>
          <AlunaActions
            alunaId={profile.id}
            alunaEmail={profile.email ?? ''}
            entitlements={entitlements.map((e) => ({ product_id: e.product_id, produtoNome: e.produtoNome, status: e.status }))}
            produtos={produtos.map((p) => ({ id: p.id, nome: p.nome, slug: p.slug }))}
          />
        </div>
      </div>
    </div>
  )
}
