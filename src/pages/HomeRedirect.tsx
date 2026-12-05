import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.ts'

export function HomeRedirect() {
  const { profile } = useAuth()
  if (!profile) return null
  if (profile.perfil === 'admin') return <Navigate to="/admin/indicadores" replace />
  return <Navigate to="/habitos" replace />
}
