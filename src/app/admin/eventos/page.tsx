import { createAdminClient } from '@/lib/supabase/admin'
import { EventosManager } from '@/components/admin/EventosManager'

export const dynamic = 'force-dynamic'

export default async function EventosAdminPage() {
  const admin = createAdminClient()

  // Uma janela para trás para a sessão que acabou de rolar não sumir da
  // tela no minuto seguinte, quando ainda se quer conferir o link.
  const desde = new Date(Date.now() - 30 * 86400000).toISOString()
  const { data } = await admin
    .from('nm_evento')
    .select('id, titulo, especialista, descripcion, inicia_em, duracion_min, url')
    .gte('inicia_em', desde)
    .order('inicia_em', { ascending: true })

  const ids = (data ?? []).map((e) => e.id as string)
  const contagem = new Map<string, number>()
  if (ids.length) {
    const { data: lembretes } = await admin
      .from('nm_evento_recordatorio')
      .select('evento_id')
      .in('evento_id', ids)
    for (const r of lembretes ?? []) {
      const id = r.evento_id as string
      contagem.set(id, (contagem.get(id) ?? 0) + 1)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-bold text-slate-900">Sesiones en vivo</h1>
      <EventosManager
        eventos={(data ?? []).map((e) => ({
          id: e.id as string,
          titulo: e.titulo as string,
          especialista: e.especialista as string,
          descripcion: (e.descripcion as string | null) ?? null,
          iniciaEm: e.inicia_em as string,
          duracionMin: e.duracion_min as number,
          url: (e.url as string | null) ?? null,
          recordatorios: contagem.get(e.id as string) ?? 0,
        }))}
      />
    </div>
  )
}
