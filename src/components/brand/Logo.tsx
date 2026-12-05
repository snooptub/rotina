import { classNames } from '../../lib/classNames.ts'
import { IconCheck } from '../icons/Icons.tsx'

type LogoProps = {
  tone?: 'default' | 'inverse'
}

export function Logo({ tone = 'default' }: LogoProps) {
  const inverse = tone === 'inverse'
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={classNames(
          'inline-flex h-10 w-10 items-center justify-center rounded-xl',
          inverse ? 'bg-paper text-leaf' : 'bg-leaf text-paper',
        )}
      >
        <IconCheck size={20} />
      </span>
      <span
        className={classNames(
          'font-serif text-xl font-semibold tracking-tight',
          inverse ? 'text-paper' : 'text-ink',
        )}
      >
        Rotina
      </span>
    </span>
  )
}
