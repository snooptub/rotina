import type { TextareaHTMLAttributes } from 'react'
import { classNames } from '../../lib/classNames.ts'
import { controlClass } from './controls.ts'
import { Field } from './Field.tsx'

type TextAreaProps = {
  id: string
  label: string
  hint?: string
  error?: string
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>

export function TextArea({ id, label, hint, error, className, ...props }: TextAreaProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        className={classNames(controlClass, 'min-h-28 resize-y', error ? 'border-clay' : '', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      />
    </Field>
  )
}
