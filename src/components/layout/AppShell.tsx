import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import { classNames } from '../../lib/classNames.ts'
import { roleLabel } from '../../lib/labels.ts'
import { Logo } from '../brand/Logo.tsx'
import { IconLogout } from '../icons/Icons.tsx'
import { Button } from '../ui/Button.tsx'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  classNames(
    'rounded-full px-3 py-2 text-sm font-semibold',
    isActive ? 'bg-leaf text-white' : 'text-ink-soft hover:bg-ink/5',
  )

export function AppShell() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  if (!profile) return null

  const links = [
    { to: '/habitos', label: 'Hábitos', end: false },
    { to: '/perfil', label: 'Perfil', end: false },
    ...(profile.perfil === 'admin'
      ? [
          { to: '/admin/indicadores', label: 'Indicadores', end: false },
          { to: '/admin/categorias', label: 'Categorias', end: false },
          { to: '/admin/usuarios', label: 'Usuários', end: false },
        ]
      : []),
  ]

  async function handleSignOut() {
    await signOut()
    navigate('/entrar', { replace: true })
  }

  return (
    <div className="min-h-screen">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-card focus:px-3 focus:py-2"
      >
        Ir para o conteúdo
      </a>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <Logo />
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">{profile.nome}</p>
                <p className="text-xs text-muted">{roleLabel(profile.perfil)}</p>
              </div>
              <span className="rounded-full bg-leaf-soft px-2.5 py-1 text-xs font-semibold text-leaf sm:hidden">
                {roleLabel(profile.perfil)}
              </span>
              <Button variant="ghost" onClick={() => void handleSignOut()} aria-label="Sair">
                <IconLogout />
                <span className="hidden sm:inline">Sair</span>
              </Button>
            </div>
          </div>
          <nav className="flex flex-wrap gap-1" aria-label="Principal">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 text-sm text-muted sm:px-6">
        Rotina guarda hábitos, metas e a evolução de cada dia. A permissão de cada perfil vale na tela e no banco.
      </footer>
    </div>
  )
}
