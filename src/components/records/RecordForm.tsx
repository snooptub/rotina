import type { FormEvent } from 'react'
import type { FieldErrors } from '../../lib/validation.ts'
import { Button } from '../ui/Button.tsx'
import { TextArea } from '../ui/TextArea.tsx'
import { TextField } from '../ui/TextField.tsx'

export type RecordFormValues = {
  data_registro: string
  concluido: boolean
  valor_realizado: string
  observacao: string
}

type RecordFormProps = {
  values: RecordFormValues
  errors: FieldErrors
  pending: boolean
  editing: boolean
  onChange: (values: RecordFormValues) => void
  onSubmit: () => void
  onCancelEdit?: () => void
}

export function RecordForm({
  values,
  errors,
  pending,
  editing,
  onChange,
  onSubmit,
  onCancelEdit,
}: RecordFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
      <TextField
        id="record-date"
        label="Data"
        type="date"
        value={values.data_registro}
        error={errors.data_registro}
        onChange={(event) => onChange({ ...values, data_registro: event.target.value })}
      />
      <TextField
        id="record-value"
        label="Valor realizado"
        type="number"
        min="0"
        step="0.01"
        value={values.valor_realizado}
        error={errors.valor_realizado}
        hint="Quantidade feita neste dia. Entra na soma da meta."
        onChange={(event) => onChange({ ...values, valor_realizado: event.target.value })}
      />
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input
          type="checkbox"
          className="h-4 w-4 accent-leaf"
          checked={values.concluido}
          onChange={(event) => onChange({ ...values, concluido: event.target.checked })}
        />
        Concluído neste dia
      </label>
      <TextArea
        id="record-note"
        label="Observação"
        hint="Opcional. Até 500 caracteres."
        value={values.observacao}
        maxLength={500}
        error={errors.observacao}
        onChange={(event) => onChange({ ...values, observacao: event.target.value })}
        placeholder="Como foi o dia?"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={pending}>
          {editing ? 'Salvar alterações' : 'Salvar registro'}
        </Button>
        {editing && onCancelEdit ? (
          <Button variant="ghost" onClick={onCancelEdit}>
            Cancelar edição
          </Button>
        ) : null}
      </div>
    </form>
  )
}
