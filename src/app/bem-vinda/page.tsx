import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { Onboarding } from './Onboarding'

export const metadata = { title: 'Bienvenida — Neuro Miel' }
export const dynamic = 'force-dynamic'

export default async function BemVindaPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')

  return <Onboarding nome={profile.nome} />
}
