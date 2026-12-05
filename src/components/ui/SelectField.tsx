import type { SelectHTMLAttributes } from 'react'
import { classNames } from '../../lib/classNames.ts'
import { controlClass } from './controls.ts'
import { Field } from './Field.tsx'

type SelectOption = {
  value: string
  label: string
}

type SelectFieldProps = {
  id: string
  label: string
  hint?: string
  error?: string
  options: SelectOption[]
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>

export function SelectField({ id, label, hint, error, options, className, ...props }: SelectFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        className={classNames(controlClass, error ? 'border-clay' : '', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  )
}
