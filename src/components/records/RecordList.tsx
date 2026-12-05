import { formatLongDate } from '../../lib/dates.ts'
import { formatQuantity } from '../../lib/labels.ts'
import type { RegistroHabito } from '../../types/domain.ts'
import { Button } from '../ui/Button.tsx'
import { EmptyState } from '../ui/EmptyState.tsx'

type RecordListProps = {
  records: RegistroHabito[]
  onEdit: (record: RegistroHabito) => void
  onDelete: (record: RegistroHabito) => void
}

export function RecordList({ records, onEdit, onDelete }: RecordListProps) {
  if (records.length === 0) {
    return (
      <EmptyState
        title="Nenhum dia registrado"
        description="Use o formulário ao lado para marcar o primeiro dia deste hábito."
      />
    )
  }

  return (
    <ul className="grid max-h-[32rem] gap-3 overflow-auto pr-1">
      {records.map((record) => (
        <li key={record.id_registro_habito} className="rounded-2xl border border-line bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="grid gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold">{formatLongDate(record.data_registro)}</h3>
                <span
                  className={
                    record.concluido
                      ? 'rounded-full bg-leaf-soft px-2 py-0.5 text-xs font-semibold text-leaf'
                      : 'rounded-full bg-clay-soft px-2 py-0.5 text-xs font-semibold text-clay'
                  }
                >
                  {record.concluido ? 'Concluído' : 'Não feito'}
                </span>
              </div>
              <p className="text-sm text-ink-soft">Valor realizado: {formatQuantity(record.valor_realizado)}</p>
              <p className="text-sm text-muted">{record.observacao.trim() ? record.observacao : 'Sem observação.'}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => onEdit(record)}>
                Editar
              </Button>
              <Button variant="danger" onClick={() => onDelete(record)}>
                Excluir
              </Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
