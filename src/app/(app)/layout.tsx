import { BottomNav } from '@/components/layout/BottomNav'
import { getUser } from '@/lib/session'
import { registrarVisita } from '@/lib/nm/estado'

// Shell das telas autenticadas do Neuro Miel.
//
// Sem cabeçalho global: cada tela traz o seu (a Inicio tem saudação, as
// internas têm a seta de voltar). Um header fixo por cima disso roubaria
// uma faixa da tela em celulares pequenos sem dizer nada de novo.
// A proteção de sessão é do middleware.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Registra a visita do dia.
  //
  // Aqui, e não em cada página: o layout cobre toda tela autenticada, e
  // é a única forma de saber que alguém abriu o app SEM ter feito nada.
  // Quem entra e desiste na porta era invisível, e é justamente essa
  // pessoa que precisa ser entendida.
  const user = await getUser()
  if (user) await registrarVisita(user.id)

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col bg-cream-50">
      <main className="flex-1 pb-28">{children}</main>
      <BottomNav />
    </div>
  )
}
