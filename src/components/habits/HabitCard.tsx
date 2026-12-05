import { Link } from 'react-router-dom'
import { buttonClass } from '../../lib/buttonStyles.ts'
import type { Habito, RegistroHabito } from '../../types/domain.ts'
import { Button } from '../ui/Button.tsx'
import { FrequencyBadge } from './FrequencyBadge.tsx'

type HabitCardProps = {
  habit: Habito
  todayRecord?: RegistroHabito
  showOwner: boolean
  pending: boolean
  onToggleToday: (completed: boolean) => void
}

export function HabitCard({ habit, todayRecord, showOwner, pending, onToggleToday }: HabitCardProps) {
  const done = todayRecord?.concluido === true
  const status = done
    ? 'Feito hoje'
    : todayRecord
      ? 'Marcado como não feito hoje'
      : 'Ainda não registrado hoje'

  return (
    <article className="rounded-2xl border border-line bg-card p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-serif text-2xl">
              <Link to={`/habitos/${habit.id_habito}`} className="hover:text-leaf">
                {habit.nome}
              </Link>
            </h2>
            <FrequencyBadge frequency={habit.frequencia} />
            {habit.ativo ? null : (
              <span className="rounded-full bg-line px-2.5 py-1 text-xs font-semibold text-muted">Inativo</span>
            )}
          </div>
          <p className="text-sm text-muted">{habit.categorias_habitos?.nome ?? 'Sem categoria'}</p>
          {showOwner ? <p className="text-sm text-muted">De {habit.perfis?.nome ?? 'pessoa sem nome'}</p> : null}
          <p className="text-sm text-ink-soft">{habit.descricao.trim() ? habit.descricao : 'Sem descrição.'}</p>
          <p className={done ? 'text-sm font-medium text-leaf' : 'text-sm text-muted'}>{status}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={done ? 'secondary' : 'primary'} loading={pending} onClick={() => onToggleToday(!done)}>
            {done ? 'Desfazer hoje' : 'Concluir hoje'}
          </Button>
          <Link to={`/habitos/${habit.id_habito}`} className={buttonClass('secondary')}>
            Abrir
          </Link>
        </div>
      </div>
    </article>
  )
}
