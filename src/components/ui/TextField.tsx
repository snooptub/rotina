import type { InputHTMLAttributes } from 'react'
import { classNames } from '../../lib/classNames.ts'
import { controlClass } from './controls.ts'
import { Field } from './Field.tsx'

type TextFieldProps = {
  id: string
  label: string
  hint?: string
  error?: string
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>

export function TextField({ id, label, hint, error, className, ...props }: TextFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        className={classNames(controlClass, error ? 'border-clay' : '', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      />
    </Field>
  )
}
