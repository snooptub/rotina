import { classNames } from './classNames.ts'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-leaf text-white hover:bg-leaf-dark',
  secondary: 'border border-line bg-card text-ink hover:bg-white',
  ghost: 'bg-transparent text-ink-soft hover:bg-ink/5',
  danger: 'border border-clay/20 bg-clay-soft text-clay hover:bg-clay hover:text-white',
}

export function buttonClass(variant: ButtonVariant = 'primary', className?: string): string {
  return classNames(
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    className,
  )
}
