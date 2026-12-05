import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { controlClass } from '../components/ui/controls.ts'
import { useAuth } from '../hooks/useAuth.ts'
import { formatTimestamp } from '../lib/dates.ts'
import { toErrorMessage } from '../lib/errors.ts'
import { isPerfil, roleLabel } from '../lib/labels.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import { listProfiles, updateProfileRole } from '../services/profiles.ts'
import type { PerfilAcesso } from '../types/domain.ts'

export function AdminUsersPage() {
  const { profile } = useAuth()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<string | null>(null)
  const [tone, setTone] = useState<'success' | 'error'>('success')

  const peopleQuery = useQuery({ queryKey: queryKeys.profiles, queryFn: listProfiles })

  const changeRole = useMutation({
    mutationFn: (input: { id: string; perfil: PerfilAcesso; nome: string }) =>
      updateProfileRole(input.id, input.perfil),
    onSuccess: async (_result, variables) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.profiles })
      await queryClient.invalidateQueries({ queryKey: queryKeys.indicators })
      setTone('success')
      setMessage(`${variables.nome} agora é ${roleLabel(variables.perfil).toLowerCase()}.`)
    },
    onError: (error) => {
      setTone('error')
      setMessage(toErrorMessage(error))
    },
  })

  if (!profile) return null

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Administração"
        title="Pessoas"
        description="Aqui dá para ver todas as contas e mudar o perfil delas. O banco também só deixa um administrador fazer isso, e ninguém altera o próprio perfil."
      />

      {message ? <StatusBanner tone={tone} message={message} onDismiss={() => setMessage(null)} /> : null}

      {peopleQuery.isPending ? (
        <LoadingState label="Buscando pessoas..." />
      ) : peopleQuery.isError ? (
        <StatusBanner tone="error" message={toErrorMessage(peopleQuery.error)} />
      ) : (
        <ul className="grid gap-3">
          {peopleQuery.data.map((person) => {
            const isSelf = person.user_id === profile.user_id
            const pending = changeRole.isPending && changeRole.variables?.id === person.id_perfil
            return (
              <li
                key={person.id_perfil}
                className="grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-[1fr_220px] sm:items-center"
              >
                <div className="grid gap-1">
                  <h2 className="font-semibold">
                    {person.nome}
                    {isSelf ? <span className="ml-2 text-sm font-medium text-muted">você</span> : null}
                  </h2>
                  <p className="text-sm text-muted">
                    {person.habitCount} {person.habitCount === 1 ? 'hábito' : 'hábitos'} · desde{' '}
                    {formatTimestamp(person.created_at)}
                  </p>
                </div>
                <label className="grid gap-1 text-sm font-semibold">
                  Perfil
                  <select
                    className={controlClass}
                    value={person.perfil}
                    disabled={isSelf || pending}
                    onChange={(event) => {
                      const next = event.target.value
                      if (!isPerfil(next) || next === person.perfil) return
                      changeRole.mutate({ id: person.id_perfil, perfil: next, nome: person.nome })
                    }}
                  >
                    <option value="usuario">Usuário comum</option>
                    <option value="admin">Administrador</option>
                  </select>
                  {isSelf ? (
                    <span className="text-xs font-medium text-muted">Você não altera o próprio perfil.</span>
                  ) : null}
                </label>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
