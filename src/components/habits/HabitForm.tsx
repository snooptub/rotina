import { useState, type FormEvent } from 'react'
import { FREQUENCY_OPTIONS, frequencyLabel, isFrequency } from '../../lib/labels.ts'
import { hasErrors, validateHabit, type FieldErrors } from '../../lib/validation.ts'
import type { Categoria, HabitoInput, Perfil } from '../../types/domain.ts'
import { Button } from '../ui/Button.tsx'
import { SelectField } from '../ui/SelectField.tsx'
import { StatusBanner } from '../ui/StatusBanner.tsx'
import { TextArea } from '../ui/TextArea.tsx'
import { TextField } from '../ui/TextField.tsx'

type HabitFormProps = {
  initialValues: HabitoInput
  categories: Categoria[]
  ownerId: string
  owners: Perfil[] | null
  pending: boolean
  submitLabel: string
  errorMessage?: string | null
  onSubmit: (values: HabitoInput, ownerId: string) => void
  onCancel: () => void
}

export function HabitForm({
  initialValues,
  categories,
  ownerId,
  owners,
  pending,
  submitLabel,
  errorMessage,
  onSubmit,
  onCancel,
}: HabitFormProps) {
  const [values, setValues] = useState(initialValues)
  const [selectedOwner, setSelectedOwner] = useState(ownerId)
  const [errors, setErrors] = useState<FieldErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateHabit(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    onSubmit(values, selectedOwner)
  }

  return (
    <form className="grid max-w-xl gap-4" onSubmit={handleSubmit} noValidate>
      {errorMessage ? <StatusBanner tone="error" message={errorMessage} /> : null}
      <TextField
        id="habit-name"
        label="Nome"
        value={values.nome}
        maxLength={80}
        error={errors.nome}
        onChange={(event) => setValues((current) => ({ ...current, nome: event.target.value }))}
        placeholder="Ex.: Beber água"
      />
      <TextArea
        id="habit-description"
        label="Descrição"
        hint="Opcional. Até 500 caracteres."
        value={values.descricao}
        maxLength={500}
        error={errors.descricao}
        onChange={(event) => setValues((current) => ({ ...current, descricao: event.target.value }))}
        placeholder="Como você quer cumprir este hábito?"
      />
      <SelectField
        id="habit-category"
        label="Categoria"
        value={values.id_categoria_habito}
        error={errors.id_categoria_habito}
        options={categories.map((category) => ({
          value: category.id_categoria_habito,
          label: category.ativo ? category.nome : `${category.nome} (inativa)`,
        }))}
        onChange={(event) => setValues((current) => ({ ...current, id_categoria_habito: event.target.value }))}
      />
      <SelectField
        id="habit-frequency"
        label="Frequência"
        hint={FREQUENCY_OPTIONS.find((option) => option.value === values.frequencia)?.hint}
        value={values.frequencia}
        error={errors.frequencia}
        options={FREQUENCY_OPTIONS.map((option) => ({
          value: option.value,
          label: frequencyLabel(option.value),
        }))}
        onChange={(event) => {
          const next = event.target.value
          if (!isFrequency(next)) return
          setValues((current) => ({ ...current, frequencia: next }))
        }}
      />
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          className="h-4 w-4 accent-leaf"
          checked={values.ativo}
          onChange={(event) => setValues((current) => ({ ...current, ativo: event.target.checked }))}
        />
        Hábito ativo
      </label>
      {owners ? (
        <SelectField
          id="habit-owner"
          label="Pessoa"
          hint="Como administrador, você pode criar o hábito na conta de outra pessoa."
          value={selectedOwner}
          options={owners.map((owner) => ({
            value: owner.user_id,
            label: owner.nome,
          }))}
          onChange={(event) => setSelectedOwner(event.target.value)}
        />
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={pending} disabled={categories.length === 0}>
          {submitLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
