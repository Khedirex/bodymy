import { Suspense } from 'react'
import { LoginForm } from './LoginForm'

export const metadata = { title: 'Entrar — Neuro Miel' }

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-forest-600 text-3xl">
          <span aria-hidden>🍯</span>
        </div>
        <h1 className="font-serif text-3xl font-bold text-ink-900">Neuro Miel</h1>
        <p className="mt-1 text-ink-700">21 días para tu claridad mental.</p>
      </div>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
