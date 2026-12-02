import { redirect } from 'next/navigation'
import { getProfile } from '@/lib/session'
import { temAcessoNM } from '@/lib/nm/estado'
import { getMensagens } from '@/lib/nm/chat'
import { ChatSala } from '@/components/nm/ChatSala'
import { SinAcceso } from '@/components/nm/SinAcceso'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Chat — Neuro Miel' }

export default async function ChatPage() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  if (!(await temAcessoNM(profile.id))) return <SinAcceso />

  const mensagens = await getMensagens(profile.id)

  return <ChatSala mensagens={mensagens} />
}
