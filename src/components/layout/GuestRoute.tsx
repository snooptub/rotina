import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import { LoadingState } from '../ui/LoadingState.tsx'

type GuestRouteProps = {
  children: ReactNode
}

export function GuestRoute({ children }: GuestRouteProps) {
  const { loading, session } = useAuth()
  if (loading) return <LoadingState full label="Conferindo a sua sessão..." />
  if (session) return <Navigate to="/" replace />
  return children
}
