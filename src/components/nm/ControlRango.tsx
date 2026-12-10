'use client'

import { faixaDe } from '@/lib/nm/controles'

// O controle de 0 a 100 do Neuro Miel, com a palavra da faixa em vez do
// número: um "80%" solto não diz nada a quem está registrando como
// dormiu. Usado no seguimiento diário e na linha de base do questionário.
//
// `valor === null` é "sin registrar": o polegar fica no meio, mas o rótulo
// não finge um 50 que ela não deu.
export function ControlRango({
  id,
  label,
  escala,
  valor,
  onChange,
}: {
  id: string
  label: string
  escala: readonly string[]
  valor: number | null
  onChange: (v: number) => void
}) {
  const semResposta = valor === null
  const atual = valor ?? 50
  const faixa = semResposta ? 'Sin registrar' : faixaDe(escala, atual)

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink-900">
          {label}
        </label>
        <span
          className={`text-[15px] font-bold ${semResposta ? 'text-ink-500' : 'text-honey-700'}`}
        >
          {faixa}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={atual}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={faixa}
        className={`h-2 w-full cursor-pointer appearance-none rounded-full bg-cream-200 ${
          semResposta ? 'accent-ink-500' : 'accent-honey-500'
        }`}
        // Sem resposta, a barra fica TODA vazia. Com o preenchimento de
        // 50% por baixo, o controle dizia "Sin registrar" e mostrava
        // meio copo cheio — e a aluna seguia achando que já respondeu.
        style={{
          background: semResposta
            ? '#F5E6D3'
            : `linear-gradient(to right, #E9A82A ${atual}%, #F5E6D3 ${atual}%)`,
        }}
      />
    </div>
  )
}
