import { useState, type FormEvent } from 'react'
import { FREQUENCY_OPTIONS, STATUS_OPTIONS, frequencyLabel, isFrequency, isStatus } from '../../lib/labels.ts'
import { hasErrors, validateMeta, type FieldErrors } from '../../lib/validation.ts'
import type { Frequencia, MetaInput, StatusMeta } from '../../types/domain.ts'
import { Button } from '../ui/Button.tsx'
import { SelectField } from '../ui/SelectField.tsx'
import { TextField } from '../ui/TextField.tsx'

export type MetaFormValues = {
  meta_quantidade: string
  periodo: Frequencia
  data_inicio: string
  data_fim: string
  status: StatusMeta
}

type MetaFormProps = {
  initialValues: MetaFormValues
  pending: boolean
  submitLabel: string
  onSubmit: (values: MetaInput) => void
  onCancel: () => void
}

export function MetaForm({ initialValues, pending, submitLabel, onSubmit, onCancel }: MetaFormProps) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<FieldErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateMeta(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    onSubmit({
      meta_quantidade: Number(values.meta_quantidade.replace(',', '.')),
      periodo: values.periodo,
      data_inicio: values.data_inicio,
      data_fim: values.data_fim || null,
      status: values.status,
    })
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
      <TextField
        id="goal-quantity"
        label="Quantidade da meta"
        type="number"
        min="0.01"
        step="0.01"
        value={values.meta_quantidade}
        error={errors.meta_quantidade}
        onChange={(event) => setValues((current) => ({ ...current, meta_quantidade: event.target.value }))}
      />
      <SelectField
        id="goal-period"
        label="Período"
        value={values.periodo}
        error={errors.periodo}
        options={FREQUENCY_OPTIONS.map((option) => ({
          value: option.value,
          label: frequencyLabel(option.value),
        }))}
        onChange={(event) => {
          const next = event.target.value
          if (!isFrequency(next)) return
          setValues((current) => ({ ...current, periodo: next }))
        }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="goal-start"
          label="Data de início"
          type="date"
          value={values.data_inicio}
          error={errors.data_inicio}
          onChange={(event) => setValues((current) => ({ ...current, data_inicio: event.target.value }))}
        />
        <TextField
          id="goal-end"
          label="Data final"
          type="date"
          hint="Opcional."
          value={values.data_fim}
          error={errors.data_fim}
          onChange={(event) => setValues((current) => ({ ...current, data_fim: event.target.value }))}
        />
      </div>
      <SelectField
        id="goal-status"
        label="Status"
        value={values.status}
        error={errors.status}
        options={STATUS_OPTIONS}
        onChange={(event) => {
          const next = event.target.value
          if (!isStatus(next)) return
          setValues((current) => ({ ...current, status: next }))
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
