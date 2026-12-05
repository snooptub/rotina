import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { toErrorMessage } from '../lib/errors.ts'
import { isSupabaseConfigured, supabase } from '../lib/supabase.ts'
import type { Perfil } from '../types/domain.ts'
import { AuthContext, type AuthResult } from './auth-context.ts'

async function fetchProfile(userId: string): Promise<Perfil | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('perfis')
    .select('id_perfil, user_id, nome, perfil, created_at')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return (data as Perfil | null) ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Perfil | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(configured)

  useEffect(() => {
    if (!supabase) return
    let active = true

    supabase.auth.getSession().then(
      ({ data }) => {
        if (!active) return
        setSession(data.session)
        setAuthLoading(false)
      },
      () => {
        if (!active) return
        setAuthLoading(false)
      },
    )

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setAuthLoading(false)
      if (!next) {
        setProfile(null)
        setProfileError(null)
      }
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user.id ?? null

  useEffect(() => {
    if (!userId) return
    let active = true

    fetchProfile(userId)
      .then((next) => {
        if (!active) return
        if (!next) {
          setProfileError(
            'Não encontramos o perfil desta conta. Execute o arquivo supabase/schema.sql no Supabase.',
          )
          return
        }
        setProfile(next)
      })
      .catch((error: unknown) => {
        if (!active) return
        setProfileError(toErrorMessage(error))
      })

    return () => {
      active = false
    }
  }, [userId])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Supabase não configurado.', info: null }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) return { error: toErrorMessage(error), info: null }
    return { error: null, info: null }
  }, [])

  const signUp = useCallback(async (name: string, email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Supabase não configurado.', info: null }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() } },
    })
    if (error) return { error: toErrorMessage(error), info: null }
    if (!data.session) {
      return {
        error: null,
        info: 'Conta criada. Se o Supabase pedir confirmação, abra o e-mail antes de entrar.',
      }
    }
    return { error: null, info: null }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!session) return
    const next = await fetchProfile(session.user.id)
    if (!next) {
      setProfile(null)
      setProfileError('Não encontramos o perfil desta conta.')
      return
    }
    setProfile(next)
    setProfileError(null)
  }, [session])

  const loading = authLoading || (Boolean(session) && profile === null && profileError === null)

  const value = useMemo(
    () => ({
      configured,
      loading,
      session,
      profile,
      profileError,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [configured, loading, session, profile, profileError, signIn, signUp, signOut, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
