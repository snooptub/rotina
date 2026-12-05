import { frequencyLabel } from '../../lib/labels.ts'
import type { Frequencia } from '../../types/domain.ts'

type FrequencyBadgeProps = {
  frequency: Frequencia
}

export function FrequencyBadge({ frequency }: FrequencyBadgeProps) {
  return (
    <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">
      {frequencyLabel(frequency)}
    </span>
  )
}
