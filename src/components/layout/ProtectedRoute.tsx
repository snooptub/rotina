import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import type { PerfilAcesso } from '../../types/domain.ts'
import { Button } from '../ui/Button.tsx'
import { LoadingState } from '../ui/LoadingState.tsx'
import { StatusBanner } from '../ui/StatusBanner.tsx'

type ProtectedRouteProps = {
  role?: PerfilAcesso
}

export function ProtectedRoute({ role }: ProtectedRouteProps) {
  const { loading, session, profile, profileError, signOut } = useAuth()

  if (loading) return <LoadingState full label="Conferindo a sua sessão..." />
  if (!session) return <Navigate to="/entrar" replace />

  if (profileError || !profile) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-4 px-6">
        <StatusBanner
          tone="error"
          message={profileError ?? 'Não foi possível carregar o seu perfil.'}
        />
        <Button variant="secondary" onClick={() => void signOut()}>
          Sair
        </Button>
      </main>
    )
  }

  if (role && profile.perfil !== role) {
    return <Navigate to="/habitos" replace state={{ denied: true }} />
  }

  return <Outlet />
}
