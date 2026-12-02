import { BottomNav } from '@/components/layout/BottomNav'

// Shell das telas autenticadas do Neuro Miel.
//
// Sem cabeçalho global: cada tela traz o seu (a Inicio tem saudação, as
// internas têm a seta de voltar). Um header fixo por cima disso roubaria
// uma faixa da tela em celulares pequenos sem dizer nada de novo.
// A proteção de sessão é do middleware.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col bg-cream-50">
      <main className="flex-1 pb-28">{children}</main>
      <BottomNav />
    </div>
  )
}
