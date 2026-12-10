import { redirect } from 'next/navigation'
import { BottomNav } from '@/components/layout/BottomNav'
import { getProfile } from '@/lib/session'
import { registrarVisita, temAcessoNM } from '@/lib/nm/estado'
import { getPerfilNM } from '@/lib/nm/perfil'

// Shell das telas autenticadas do Neuro Miel.
//
// Sem cabeçalho global: cada tela traz o seu (a Inicio tem saudação, as
// internas têm a seta de voltar). Um header fixo por cima disso roubaria
// uma faixa da tela em celulares pequenos sem dizer nada de novo.
// A proteção de sessão é do middleware.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile()

  // Registra a visita do dia.
  //
  // Aqui, e não em cada página: o layout cobre toda tela autenticada, e
  // é a única forma de saber que alguém abriu o app SEM ter feito nada.
  // Quem entra e desiste na porta era invisível, e é justamente essa
  // pessoa que precisa ser entendida.
  if (profile) await registrarVisita(profile.id)

  // Os dois portões de entrada, nesta ordem: as boas-vindas e depois o
  // questionário. Ficam no layout, não nas páginas, porque são válidos
  // para TODA tela do app — com a checagem em cada página, bastava uma
  // nova esquecer para o protocolo começar sem perfil.
  //
  // A ordem importa: quem não tem acesso vai para a tela de SinAcceso
  // da própria página, e nunca para o questionário — lá ela ficaria
  // presa respondendo sobre um produto que não comprou.
  if (profile) {
    if (!profile.onboarding_completo) redirect('/bem-vinda')
    if ((await temAcessoNM(profile.id)) && !(await getPerfilNM(profile.id))) {
      redirect('/perfil-inicial')
    }
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col bg-cream-50">
      <main className="flex-1 pb-28">{children}</main>
      <BottomNav />
    </div>
  )
}
