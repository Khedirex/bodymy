'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

export interface EventoAdmin {
  id: string
  titulo: string
  especialista: string
  descripcion: string | null
  iniciaEm: string
  duracionMin: number
  url: string | null
  recordatorios: number
}

// Agenda das sessões ao vivo: criar, ver quem pediu lembrete e apagar.
export function EventosManager({ eventos }: { eventos: EventoAdmin[] }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [erro, setErro] = useState<string | null>(null)
  const [form, setForm] = useState({
    titulo: '',
    especialista: '',
    descripcion: '',
    iniciaEm: '',
    duracionMin: 60,
    url: '',
  })

  function criar(e: React.FormEvent) {
    e.preventDefault()
    setErro(null)
    startTransition(async () => {
      const res = await fetch('/api/admin/eventos', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string }
        setErro(j.error ?? 'No se pudo crear.')
        return
      }
      setForm({ titulo: '', especialista: '', descripcion: '', iniciaEm: '', duracionMin: 60, url: '' })
      router.refresh()
    })
  }

  function apagar(id: string, titulo: string) {
    if (!confirm(`¿Borrar "${titulo}"? Esto también borra sus comentarios y recordatorios.`)) return
    startTransition(async () => {
      const res = await fetch('/api/admin/eventos', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) setErro('No se pudo borrar.')
      router.refresh()
    })
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form
        onSubmit={criar}
        className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm lg:col-span-1"
      >
        <h2 className="font-semibold text-slate-700">Nueva sesión</h2>

        <label className="block">
          <span className="text-xs text-slate-500">Título *</span>
          <input
            required
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1.5"
          />
        </label>

        <label className="block">
          <span className="text-xs text-slate-500">Especialista</span>
          <input
            placeholder="Equipo Neuro Miel"
            value={form.especialista}
            onChange={(e) => setForm({ ...form, especialista: e.target.value })}
            className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1.5"
          />
        </label>

        <label className="block">
          <span className="text-xs text-slate-500">Descripción</span>
          <textarea
            rows={2}
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1.5"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-xs text-slate-500">Empieza *</span>
            <input
              required
              type="datetime-local"
              value={form.iniciaEm}
              onChange={(e) => setForm({ ...form, iniciaEm: e.target.value })}
              className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1.5"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-500">Duración (min)</span>
            <input
              type="number"
              min={5}
              max={480}
              value={form.duracionMin}
              onChange={(e) => setForm({ ...form, duracionMin: Number(e.target.value) })}
              className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1.5"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs text-slate-500">Enlace de la transmisión</span>
          <input
            type="url"
            placeholder="https://…"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1.5"
          />
        </label>
        <p className="text-xs text-slate-400">
          Sin enlace, la alumna ve el botón de recordatorio en vez de &ldquo;Unirme&rdquo;.
        </p>

        {erro && <p className="text-xs font-medium text-red-600">{erro}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded bg-slate-900 px-3 py-2 font-semibold text-white disabled:opacity-50"
        >
          {pending ? 'Guardando…' : 'Crear sesión'}
        </button>
      </form>

      <div className="lg:col-span-2">
        {eventos.length === 0 ? (
          <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-400">
            No hay sesiones agendadas.
          </p>
        ) : (
          <ul className="space-y-2">
            {eventos.map((e) => {
              const quando = new Date(e.iniciaEm)
              const passou = quando.getTime() + e.duracionMin * 60000 < Date.now()
              return (
                <li
                  key={e.id}
                  className={`rounded-lg border border-slate-200 p-4 text-sm ${
                    passou ? 'bg-slate-50' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{e.titulo}</p>
                      <p className="text-slate-600">{e.especialista}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {quando.toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short' })}
                        {' · '}
                        {e.duracionMin} min
                        {passou && ' · ya pasó'}
                      </p>
                      {e.url && (
                        <a
                          href={e.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 block truncate text-xs text-blue-600 hover:underline"
                        >
                          {e.url}
                        </a>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs text-slate-500">{e.recordatorios} recordatorios</p>
                      <button
                        type="button"
                        onClick={() => apagar(e.id, e.titulo)}
                        className="mt-2 rounded border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                      >
                        Borrar
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
