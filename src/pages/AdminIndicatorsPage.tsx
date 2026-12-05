import { useQuery } from '@tanstack/react-query'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { Stat } from '../components/ui/Stat.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { toErrorMessage } from '../lib/errors.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import { fetchIndicators } from '../services/profiles.ts'

export function AdminIndicatorsPage() {
  const indicatorsQuery = useQuery({ queryKey: queryKeys.indicators, queryFn: fetchIndicators })

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Administração"
        title="Indicadores"
        description="Números gerais de todas as contas. A função do banco só responde para quem tem perfil de administrador."
      />

      {indicatorsQuery.isPending ? (
        <LoadingState label="Calculando indicadores..." />
      ) : indicatorsQuery.isError ? (
        <StatusBanner tone="error" message={toErrorMessage(indicatorsQuery.error)} />
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Usuários" value={String(indicatorsQuery.data.usuarios)} />
            <Stat label="Hábitos ativos" value={String(indicatorsQuery.data.habitos_ativos)} />
            <Stat label="Metas ativas" value={String(indicatorsQuery.data.metas_ativas)} />
            <Stat label="Metas concluídas" value={String(indicatorsQuery.data.metas_concluidas)} />
            <Stat label="Registros em 7 dias" value={String(indicatorsQuery.data.registros_7_dias)} />
            <Stat label="Registros em 30 dias" value={String(indicatorsQuery.data.registros_30_dias)} />
            <Stat label="Taxa de conclusão" value={`${indicatorsQuery.data.taxa_conclusao}%`} hint="Registros marcados como concluídos" />
          </section>

          <section className="grid gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5">
            <h2 className="font-serif text-2xl">Hábitos por categoria</h2>
            {indicatorsQuery.data.habitos_por_categoria.length === 0 ? (
              <p className="text-sm text-muted">Ainda não há categorias.</p>
            ) : (
              <ul className="grid gap-3">
                {indicatorsQuery.data.habitos_por_categoria.map((item) => {
                  const max = Math.max(
                    1,
                    ...indicatorsQuery.data.habitos_por_categoria.map((category) => category.total),
                  )
                  const width = `${Math.round((item.total / max) * 100)}%`
                  return (
                    <li key={item.nome} className="grid gap-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold">{item.nome}</span>
                        <span className="text-muted">{item.total}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-line">
                        <div className="h-2 rounded-full bg-leaf" style={{ width }} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
