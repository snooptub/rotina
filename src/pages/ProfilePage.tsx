import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button } from '../components/ui/Button.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { TextField } from '../components/ui/TextField.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { toErrorMessage } from '../lib/errors.ts'
import { roleLabel } from '../lib/labels.ts'
import { hasErrors, validateProfileName, type FieldErrors } from '../lib/validation.ts'
import { updateProfileName } from '../services/profiles.ts'

export function ProfilePage() {
  const { profile, session, refreshProfile } = useAuth()
  const [name, setName] = useState(profile?.nome ?? '')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [success, setSuccess] = useState<string | null>(null)

  const save = useMutation({
    mutationFn: () => {
      if (!profile) throw new Error('Perfil indisponível.')
      return updateProfileName(profile.id_perfil, name)
    },
    onSuccess: async () => {
      await refreshProfile()
      setSuccess('Nome atualizado.')
    },
  })

  if (!profile) return null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateProfileName(name)
    setErrors(nextErrors)
    setSuccess(null)
    if (hasErrors(nextErrors)) return
    save.mutate()
  }

  return (
    <div className="grid max-w-xl gap-6">
      <PageHeader
        eyebrow="Conta"
        title="Meu perfil"
        description="O nome aparece na saudação e, para o administrador, na lista de pessoas."
      />
      {success ? <StatusBanner tone="success" message={success} onDismiss={() => setSuccess(null)} /> : null}
      {save.isError ? <StatusBanner tone="error" message={toErrorMessage(save.error)} /> : null}
      <form className="grid gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5" onSubmit={handleSubmit} noValidate>
        <TextField
          id="profile-name"
          label="Nome"
          value={name}
          maxLength={80}
          error={errors.nome}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField id="profile-email" label="E-mail" value={session?.user.email ?? ''} readOnly />
        <TextField id="profile-role" label="Perfil" value={roleLabel(profile.perfil)} readOnly />
        <p className="text-sm text-muted">
          O perfil de acesso não muda nesta tela. Um administrador altera o perfil das outras pessoas.
        </p>
        <div>
          <Button type="submit" loading={save.isPending}>
            Salvar nome
          </Button>
        </div>
      </form>
    </div>
  )
}
