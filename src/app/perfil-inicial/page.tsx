import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { createClient } from '@/lib/supabase/server'
import { temAcessoNM } from '@/lib/nm/estado'
import { ALERTAS, MOLESTIAS, RANGOS_EDAD, getPerfilNM } from '@/lib/nm/perfil'
import { SinAcceso } from '@/components/nm/SinAcceso'
import { Cuestionario } from './Cuestionario'

export const metadata = { title: 'Tu perfil — Neuro Miel' }
export const dynamic = 'force-dynamic'

export default async function PerfilInicialPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!profile.onboarding_completo) redirect('/bem-vinda')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  // Já respondeu: esta tela não tem mais nada a fazer. Deixá-la aberta
  // seria um jeito de sobrescrever a linha de base sem querer.
  if (await getPerfilNM(profile.id)) redirect('/')

  // Quem já tem protocolo andando (as compradoras de antes do
  // questionário) não está "ativando" nada: o texto do botão muda para
  // não prometer um dia 1 que não vai acontecer.
  const supabase = createClient()
  const { data: protocolo } = await supabase
    .from('nm_protocolo')
    .select('user_id')
    .eq('user_id', profile.id)
    .maybeSingle()

  return (
    <Cuestionario
      nome={profile.nome}
      jaComecou={Boolean(protocolo)}
      rangosEdad={RANGOS_EDAD}
      molestias={MOLESTIAS}
      alertas={ALERTAS}
    />
  )
}
