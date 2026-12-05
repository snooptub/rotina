import type { ReactNode } from 'react'
import { Logo } from '../brand/Logo.tsx'

type AuthLayoutProps = {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-leaf px-12 py-10 text-paper lg:flex">
        <Logo tone="inverse" />
        <div className="grid max-w-md gap-4">
          <p className="font-serif text-4xl leading-tight">Um dia marcado de cada vez.</p>
          <p className="text-paper/80">
            Rotina guarda os hábitos e o que foi feito em cada data. O que é seu fica com você.
            Quem administra enxerga o conjunto.
          </p>
        </div>
        <p className="text-sm text-paper/70">Desenvolvimento Front-end · Etapa 2</p>
      </section>
      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-serif text-4xl">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-muted">{footer}</div>
        </div>
      </section>
    </div>
  )
}
