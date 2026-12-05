import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../components/layout/AuthLayout.tsx'
import { Button } from '../components/ui/Button.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { TextField } from '../components/ui/TextField.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { hasErrors, validateRegister, type FieldErrors } from '../lib/validation.ts'

export function RegisterPage() {
  const { signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateRegister(name, email, password, confirmation)
    setErrors(nextErrors)
    setFormError(null)
    setInfo(null)
    if (hasErrors(nextErrors)) return
    setSubmitting(true)
    const result = await signUp(name, email, password)
    setSubmitting(false)
    if (result.error) setFormError(result.error)
    if (result.info) setInfo(result.info)
  }

  return (
    <AuthLayout
      title="Criar conta"
      subtitle="A primeira pessoa cadastrada vira administradora. As próximas entram como usuário comum."
      footer={
        <p>
          Já tem conta?{' '}
          <Link to="/entrar" className="font-semibold text-leaf">
            Entrar
          </Link>
        </p>
      }
    >
      <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
        {formError ? <StatusBanner tone="error" message={formError} /> : null}
        {info ? <StatusBanner tone="info" message={info} /> : null}
        <TextField
          id="register-name"
          label="Nome"
          autoComplete="name"
          value={name}
          maxLength={80}
          error={errors.name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          id="register-email"
          label="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          id="register-password"
          label="Senha"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={password}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <TextField
          id="register-confirmation"
          label="Confirmar senha"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={confirmation}
          error={errors.confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            className="h-4 w-4 accent-leaf"
            checked={showPassword}
            onChange={(event) => setShowPassword(event.target.checked)}
          />
          Mostrar senha
        </label>
        <Button type="submit" loading={submitting}>
          Criar conta
        </Button>
      </form>
    </AuthLayout>
  )
}
