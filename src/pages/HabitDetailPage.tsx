import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FrequencyBadge } from '../components/habits/FrequencyBadge.tsx'
import { MetaForm, type MetaFormValues } from '../components/metas/MetaForm.tsx'
import { MetaList } from '../components/metas/MetaList.tsx'
import { RecordForm, type RecordFormValues } from '../components/records/RecordForm.tsx'
import { RecordList } from '../components/records/RecordList.tsx'
import { WeekStrip } from '../components/records/WeekStrip.tsx'
import { buttonClass } from '../lib/buttonStyles.ts'
import { Button } from '../components/ui/Button.tsx'
import { ConfirmDialog } from '../components/ui/ConfirmDialog.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { Stat } from '../components/ui/Stat.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { useLocationNotice, type Notice } from '../hooks/useLocationNotice.ts'
import { todayISODate } from '../lib/dates.ts'
import { toErrorMessage } from '../lib/errors.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import { summarizeRecords } from '../lib/stats.ts'
import { hasErrors, validateRecord, type FieldErrors } from '../lib/validation.ts'
import { deleteHabit, getHabit } from '../services/habits.ts'
import { createGoal, deleteGoal, listGoals, updateGoal } from '../services/goals.ts'
import { deleteRecord, listRecords, saveRecord } from '../services/records.ts'
import type { MetaHabito, MetaInput, RegistroHabito } from '../types/domain.ts'

function blankForm(date = todayISODate()): RecordFormValues {
  return { data_registro: date, concluido: true, valor_realizado: '1', observacao: '' }
}

function blankMeta(frequencia: MetaFormValues['periodo'] = 'diario'): MetaFormValues {
  return {
    meta_quantidade: '1',
    periodo: frequencia,
    data_inicio: todayISODate(),
    data_fim: '',
    status: 'ativa',
  }
}

function metaToForm(goal: MetaHabito): MetaFormValues {
  return {
    meta_quantidade: String(goal.meta_quantidade),
    periodo: goal.periodo,
    data_inicio: goal.data_inicio,
    data_fim: goal.data_fim ?? '',
    status: goal.status,
  }
}

type PendingDelete = { kind: 'habito' } | { kind: 'registro'; item: RegistroHabito } | { kind: 'meta'; item: MetaHabito }

export function HabitDetailPage() {
  const { id = '' } = useParams()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { notice, dismiss } = useLocationNotice()
  const [feedback, setFeedback] = useState<Notice | null>(null)
  const [form, setForm] = useState<RecordFormValues>(blankForm)
  const [editingId, setEditingId] = useState<string | undefined>(undefined)
  const [initializedFor, setInitializedFor] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const [goalMode, setGoalMode] = useState<MetaHabito | 'nova' | null>(null)

  const habitQuery = useQuery({
    queryKey: queryKeys.habit(id),
    queryFn: () => getHabit(id),
    enabled: Boolean(id),
  })
  const recordsQuery = useQuery({
    queryKey: queryKeys.records(id),
    queryFn: () => listRecords(id),
    enabled: Boolean(id),
  })
  const goalsQuery = useQuery({
    queryKey: queryKeys.goals(id),
    queryFn: () => listGoals(id),
    enabled: Boolean(id),
  })

  const loadedRecords = recordsQuery.data
  if (loadedRecords && initializedFor !== id) {
    const today = todayISODate()
    const existing = loadedRecords.find((record) => record.data_registro === today)
    setInitializedFor(id)
    setForm(
      existing
        ? {
            data_registro: today,
            concluido: existing.concluido,
            valor_realizado: String(existing.valor_realizado),
            observacao: existing.observacao,
          }
        : blankForm(today),
    )
    setEditingId(existing?.id_registro_habito)
  }

  const save = useMutation({
    mutationFn: async () => {
      const habit = habitQuery.data
      if (!habit) throw new Error('Hábito não encontrado.')
      const existing = (recordsQuery.data ?? []).find((record) => record.data_registro === form.data_registro)
      await saveRecord({
        idHabito: habit.id_habito,
        dataRegistro: form.data_registro,
        concluido: form.concluido,
        valorRealizado: Number(form.valor_realizado.replace(',', '.')),
        observacao: form.observacao,
        existingId: existing?.id_registro_habito,
      })
      return Boolean(existing)
    },
    onSuccess: async (updated) => {
      setFeedback({ tone: 'success', message: updated ? 'Registro atualizado.' : 'Registro salvo.' })
      const refreshed = await listRecords(id)
      const existing = refreshed.find((record) => record.data_registro === form.data_registro)
      setEditingId(existing?.id_registro_habito)
      queryClient.setQueryData(queryKeys.records(id), refreshed)
      await queryClient.invalidateQueries({ queryKey: queryKeys.todayRecords(todayISODate()) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.indicators })
    },
    onError: (error) => setFeedback({ tone: 'error', message: toErrorMessage(error) }),
  })

  const saveGoal = useMutation({
    mutationFn: async (input: MetaInput) => {
      if (goalMode && goalMode !== 'nova') {
        await updateGoal(goalMode.id_meta_habito, input)
        return
      }
      await createGoal(id, input)
    },
    onSuccess: async () => {
      setGoalMode(null)
      setFeedback({ tone: 'success', message: 'Meta salva.' })
      await queryClient.invalidateQueries({ queryKey: queryKeys.goals(id) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.indicators })
    },
    onError: (error) => setFeedback({ tone: 'error', message: toErrorMessage(error) }),
  })

  const remove = useMutation({
    mutationFn: async () => {
      if (!pendingDelete) return null
      if (pendingDelete.kind === 'habito') {
        await deleteHabit(id)
        return pendingDelete
      }
      if (pendingDelete.kind === 'registro') {
        await deleteRecord(pendingDelete.item.id_registro_habito)
        return pendingDelete
      }
      await deleteGoal(pendingDelete.item.id_meta_habito)
      return pendingDelete
    },
    onSuccess: async (result) => {
      setPendingDelete(null)
      if (!result) return
      if (result.kind === 'habito') {
        await queryClient.invalidateQueries({ queryKey: queryKeys.habits })
        navigate('/habitos', { replace: true, state: { success: 'Hábito excluído.' } })
        return
      }
      if (result.kind === 'registro') {
        if (result.item.id_registro_habito === editingId) {
          setForm(blankForm())
          setEditingId(undefined)
        }
        await queryClient.invalidateQueries({ queryKey: queryKeys.records(id) })
        await queryClient.invalidateQueries({ queryKey: queryKeys.todayRecords(todayISODate()) })
        setFeedback({ tone: 'success', message: 'Registro excluído.' })
      } else {
        if (goalMode && goalMode !== 'nova' && goalMode.id_meta_habito === result.item.id_meta_habito) {
          setGoalMode(null)
        }
        await queryClient.invalidateQueries({ queryKey: queryKeys.goals(id) })
        setFeedback({ tone: 'success', message: 'Meta excluída.' })
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.indicators })
    },
    onError: (error) => {
      setPendingDelete(null)
      setFeedback({ tone: 'error', message: toErrorMessage(error) })
    },
  })

  function applyDate(date: string) {
    const existing = (recordsQuery.data ?? []).find((record) => record.data_registro === date)
    setForm(
      existing
        ? {
            data_registro: date,
            concluido: existing.concluido,
            valor_realizado: String(existing.valor_realizado),
            observacao: existing.observacao,
          }
        : blankForm(date),
    )
    setEditingId(existing?.id_registro_habito)
    setFieldErrors({})
  }

  function handleSave() {
    const nextErrors = validateRecord(form.observacao, form.data_registro, form.valor_realizado)
    setFieldErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    save.mutate()
  }

  if (!profile) return null
  if (habitQuery.isPending || recordsQuery.isPending || goalsQuery.isPending) {
    return <LoadingState label="Carregando hábito..." />
  }
  if (habitQuery.isError || recordsQuery.isError || goalsQuery.isError) {
    return (
      <EmptyState
        title="Não foi possível abrir o hábito"
        description={toErrorMessage(habitQuery.error ?? recordsQuery.error ?? goalsQuery.error)}
      />
    )
  }
  if (!habitQuery.data) {
    return (
      <EmptyState
        title="Hábito não encontrado"
        description="Ele pode ter sido apagado ou pertencer a outra pessoa."
      />
    )
  }

  const habit = habitQuery.data
  const records = recordsQuery.data ?? []
  const goals = goalsQuery.data ?? []
  const summary = summarizeRecords(records.map((record) => ({ date: record.data_registro, completed: record.concluido })))
  const banner = feedback ?? notice
  const showOwner = profile.perfil === 'admin'
  const deleteCopy =
    pendingDelete?.kind === 'habito'
      ? {
          title: 'Excluir hábito?',
          description: 'Esta ação também apaga as metas e os registros deste hábito.',
        }
      : pendingDelete?.kind === 'meta'
        ? { title: 'Excluir meta?', description: 'A meta sai da lista. Os registros do hábito continuam.' }
        : { title: 'Excluir registro?', description: 'O dia sai do histórico e deixa de contar na meta.' }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Hábito"
        title={habit.nome}
        description={habit.descricao.trim() ? habit.descricao : 'Sem descrição.'}
        actions={
          <>
            <Link to={`/habitos/${habit.id_habito}/editar`} className={buttonClass('secondary')}>
              Editar
            </Link>
            <Button variant="danger" onClick={() => setPendingDelete({ kind: 'habito' })}>
              Excluir
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <FrequencyBadge frequency={habit.frequencia} />
        <span>{habit.categorias_habitos?.nome ?? 'Sem categoria'}</span>
        {habit.ativo ? null : <span className="font-semibold text-clay">Inativo</span>}
        {showOwner ? <span>De {habit.perfis?.nome ?? 'pessoa sem nome'}</span> : null}
      </div>

      {showOwner && habit.user_id !== profile.user_id ? (
        <StatusBanner
          tone="info"
          message={`Os registros e as metas deste hábito ficam na conta de ${habit.perfis?.nome ?? 'outra pessoa'}.`}
        />
      ) : null}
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

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Concluídos" value={`${summary.done}/${summary.total}`} hint="Dias registrados" />
        <Stat label="Taxa" value={`${summary.rate}%`} />
        <Stat label="Sequência" value={String(summary.streak)} hint="Dias seguidos concluídos" />
      </section>

      <section className="grid gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl">Metas</h2>
            <p className="text-sm text-muted">O progresso soma o valor realizado dos registros dentro do intervalo.</p>
          </div>
          {goalMode ? null : (
            <Button onClick={() => setGoalMode('nova')}>Nova meta</Button>
          )}
        </div>
        {goalMode ? (
          <MetaForm
            key={goalMode === 'nova' ? 'nova' : goalMode.id_meta_habito}
            initialValues={goalMode === 'nova' ? blankMeta(habit.frequencia) : metaToForm(goalMode)}
            pending={saveGoal.isPending}
            submitLabel={goalMode === 'nova' ? 'Criar meta' : 'Salvar meta'}
            onSubmit={(values) => saveGoal.mutate(values)}
            onCancel={() => setGoalMode(null)}
          />
        ) : (
          <MetaList
            goals={goals}
            records={records}
            onEdit={(goal) => setGoalMode(goal)}
            onDelete={(goal) => setPendingDelete({ kind: 'meta', item: goal })}
          />
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="grid gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5">
          <div>
            <h2 className="font-serif text-2xl">Registrar dia</h2>
            <p className="text-sm text-muted">Escolha um dia da semana ou informe outra data.</p>
          </div>
          <WeekStrip records={records} selectedDate={form.data_registro} onSelectDate={applyDate} />
          <RecordForm
            values={form}
            errors={fieldErrors}
            pending={save.isPending}
            editing={Boolean(editingId)}
            onChange={(next) => {
              if (next.data_registro !== form.data_registro) {
                applyDate(next.data_registro)
                return
              }
              setForm(next)
            }}
            onSubmit={handleSave}
            onCancelEdit={() => applyDate(todayISODate())}
          />
        </div>
        <div className="grid content-start gap-4">
          <h2 className="font-serif text-2xl">Histórico</h2>
          <RecordList
            records={records}
            onEdit={(record) => applyDate(record.data_registro)}
            onDelete={(record) => setPendingDelete({ kind: 'registro', item: record })}
          />
        </div>
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={deleteCopy.title}
        description={deleteCopy.description}
        confirmLabel="Excluir"
        pending={remove.isPending}
        onConfirm={() => remove.mutate()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
