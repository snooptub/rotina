import { createContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Perfil } from '../types/domain.ts'

export type AuthResult = {
  error: string | null
  info: string | null
}

export type AuthContextValue = {
  configured: boolean
  loading: boolean
  session: Session | null
  profile: Perfil | null
  profileError: string | null
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
