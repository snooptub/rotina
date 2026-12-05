import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { HabitCard } from '../components/habits/HabitCard.tsx'
import { IconPlus } from '../components/icons/Icons.tsx'
import { Button } from '../components/ui/Button.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { Stat } from '../components/ui/Stat.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { useLocationNotice } from '../hooks/useLocationNotice.ts'
import { controlClass } from '../components/ui/controls.ts'
import { todayISODate } from '../lib/dates.ts'
import { toErrorMessage } from '../lib/errors.ts'
import { FREQUENCY_OPTIONS, greeting, isFrequency } from '../lib/labels.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import { classNames } from '../lib/classNames.ts'
import { listHabits } from '../services/habits.ts'
import { listRecordsOnDate, saveRecord } from '../services/records.ts'
import type { Frequencia, Habito } from '../types/domain.ts'

type Scope = 'todos' | 'meus'

export function HabitsPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { notice, dismiss } = useLocationNotice()
  const [feedback, setFeedback] = useState<string | null>(null)
  const [feedbackTone, setFeedbackTone] = useState<'success' | 'error'>('success')
  const [search, setSearch] = useState('')
  const [frequency, setFrequency] = useState<Frequencia | 'todas'>('todas')
  const [scope, setScope] = useState<Scope>('todos')
  const [showInactive, setShowInactive] = useState(false)
  const today = todayISODate()

  const habitsQuery = useQuery({ queryKey: queryKeys.habits, queryFn: listHabits })
  const todayQuery = useQuery({
    queryKey: queryKeys.todayRecords(today),
    queryFn: () => listRecordsOnDate(today),
  })

  const toggleToday = useMutation({
    mutationFn: (input: { habit: Habito; completed: boolean; existingId?: string; valor: number; observacao: string }) =>
      saveRecord({
        idHabito: input.habit.id_habito,
        dataRegistro: today,
        concluido: input.completed,
        valorRealizado: input.valor,
        observacao: input.observacao,
        existingId: input.existingId,
      }),
    onSuccess: async (_result, variables) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.habits })
      await queryClient.invalidateQueries({ queryKey: queryKeys.todayRecords(today) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.records(variables.habit.id_habito) })
      setFeedbackTone('success')
      setFeedback(variables.completed ? 'Dia marcado como concluído.' : 'Conclusão de hoje desfeita.')
    },
    onError: (error) => {
      setFeedbackTone('error')
      setFeedback(toErrorMessage(error))
    },
  })

  const recordsByHabit = useMemo(
    () => new Map((todayQuery.data ?? []).map((record) => [record.id_habito, record])),
    [todayQuery.data],
  )

  if (!profile) return null

  const scoped = (habitsQuery.data ?? []).filter((habit) => {
    if (scope === 'meus' && habit.user_id !== profile.user_id) return false
    if (!showInactive && !habit.ativo) return false
    return true
  })
  const term = search.trim().toLowerCase()
  const filtered = scoped.filter((habit) => {
    if (frequency !== 'todas' && habit.frequencia !== frequency) return false
    if (!term) return true
    return (
      habit.nome.toLowerCase().includes(term) ||
      habit.descricao.toLowerCase().includes(term) ||
      (habit.perfis?.nome ?? '').toLowerCase().includes(term) ||
      (habit.categorias_habitos?.nome ?? '').toLowerCase().includes(term)
    )
  })
  const doneToday = scoped.filter((habit) => recordsByHabit.get(habit.id_habito)?.concluido).length
  const isAdmin = profile.perfil === 'admin'
  const banner = feedback ? { tone: feedbackTone, message: feedback } : notice

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={greeting()}
        title={`${profile.nome.split(' ')[0]}, sua rotina de hoje`}
        description={
          isAdmin
            ? 'Você vê os hábitos de todas as pessoas. O banco também libera essa leitura para o administrador.'
            : 'Você cria hábitos, define metas e registra a evolução. O banco recusa o que for de outra pessoa.'
        }
        actions={
          <Button onClick={() => navigate('/habitos/novo')}>
            <IconPlus />
            Novo hábito
          </Button>
        }
      />

      {banner ? (
        <StatusBanner
          tone={banner.tone}
          message={banner.message}
          onDismiss={() => {
            setFeedback(null)
            dismiss()
          }}
        />
      ) : null}
      {todayQuery.isError ? <StatusBanner tone="error" message={toErrorMessage(todayQuery.error)} /> : null}

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Hábitos" value={String(scoped.length)} />
        <Stat label="Concluídos hoje" value={String(doneToday)} />
        <Stat
          label="Perfil"
          value={isAdmin ? 'Admin' : 'Comum'}
          hint={isAdmin ? 'Acesso a todas as contas' : 'Acesso só aos seus dados'}
        />
      </section>

      <section className="grid gap-3 rounded-2xl border border-line bg-card/80 p-4 md:grid-cols-[1fr_180px_auto] md:items-end">
        <label className="grid gap-1 text-sm font-semibold">
          Buscar
          <input
            className={controlClass}
            value={search}
            placeholder="Nome, categoria ou descrição"
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Frequência
          <select
            className={controlClass}
            value={frequency}
            onChange={(event) => {
              const next = event.target.value
              if (next === 'todas' || isFrequency(next)) setFrequency(next)
            }}
          >
            <option value="todas">Todas</option>
            {FREQUENCY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              className="h-4 w-4 accent-leaf"
              checked={showInactive}
              onChange={(event) => setShowInactive(event.target.checked)}
            />
            Mostrar inativos
          </label>
          {isAdmin ? (
            <div className="flex rounded-xl border border-line bg-white p-1" role="group" aria-label="Alcance da lista">
              <button
                type="button"
                className={classNames(
                  'rounded-lg px-3 py-2 text-sm font-semibold',
                  scope === 'todos' ? 'bg-leaf text-white' : 'text-ink-soft',
                )}
                aria-pressed={scope === 'todos'}
                onClick={() => setScope('todos')}
              >
                Todos
              </button>
              <button
                type="button"
                className={classNames(
                  'rounded-lg px-3 py-2 text-sm font-semibold',
                  scope === 'meus' ? 'bg-leaf text-white' : 'text-ink-soft',
                )}
                aria-pressed={scope === 'meus'}
                onClick={() => setScope('meus')}
              >
                Somente os meus
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {habitsQuery.isPending ? (
        <LoadingState label="Buscando hábitos..." />
      ) : habitsQuery.isError ? (
        <StatusBanner tone="error" message={toErrorMessage(habitsQuery.error)} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={scoped.length === 0 ? 'Nenhum hábito por aqui ainda' : 'Nenhum hábito combina com este filtro'}
          description={
            scoped.length === 0
              ? 'Crie o primeiro hábito, defina uma meta e marque os dias em que ele foi cumprido.'
              : 'Limpe a busca ou escolha outra frequência.'
          }
          action={
            scoped.length === 0 ? (
              <Link to="/habitos/novo" className="font-semibold text-leaf">
                Criar hábito
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-3">
          {filtered.map((habit) => {
            const todayRecord = recordsByHabit.get(habit.id_habito)
            const valor = todayRecord && todayRecord.valor_realizado > 0 ? todayRecord.valor_realizado : 1
            return (
              <li key={habit.id_habito}>
                <HabitCard
                  habit={habit}
                  todayRecord={todayRecord}
                  showOwner={isAdmin}
                  pending={toggleToday.isPending && toggleToday.variables?.habit.id_habito === habit.id_habito}
                  onToggleToday={(completed) =>
                    toggleToday.mutate({
                      habit,
                      completed,
                      existingId: todayRecord?.id_registro_habito,
                      valor: completed ? valor : (todayRecord?.valor_realizado ?? 0),
                      observacao: todayRecord?.observacao ?? '',
                    })
                  }
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
