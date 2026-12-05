import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { HabitForm } from '../components/habits/HabitForm.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import { toErrorMessage } from '../lib/errors.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import { listCategories } from '../services/categories.ts'
import { createHabit, getHabit, updateHabit } from '../services/habits.ts'
import { listProfiles } from '../services/profiles.ts'
import type { HabitoInput } from '../types/domain.ts'

const emptyHabit: HabitoInput = {
  nome: '',
  descricao: '',
  frequencia: 'diario',
  id_categoria_habito: '',
  ativo: true,
}

type HabitFormPageProps = {
  mode: 'create' | 'edit'
}

export function HabitFormPage({ mode }: HabitFormPageProps) {
  const { id = '' } = useParams()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = mode === 'edit'

  const habitQuery = useQuery({
    queryKey: queryKeys.habit(id),
    queryFn: () => getHabit(id),
    enabled: isEdit && Boolean(id),
  })
  const categoriesQuery = useQuery({ queryKey: queryKeys.categories, queryFn: listCategories })
  const ownersQuery = useQuery({
    queryKey: queryKeys.profiles,
    queryFn: listProfiles,
    enabled: !isEdit && profile?.perfil === 'admin',
  })

  const save = useMutation({
    mutationFn: async (values: { input: HabitoInput; ownerId: string }) => {
      if (isEdit) {
        await updateHabit(id, values.input)
        return id
      }
      const created = await createHabit(values.input, values.ownerId)
      return created.id_habito
    },
    onSuccess: async (habitId) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.habits })
      await queryClient.invalidateQueries({ queryKey: queryKeys.profiles })
      await queryClient.invalidateQueries({ queryKey: queryKeys.indicators })
      if (habitId) await queryClient.invalidateQueries({ queryKey: queryKeys.habit(habitId) })
      navigate(`/habitos/${habitId}`, {
        replace: true,
        state: { success: isEdit ? 'Hábito atualizado.' : 'Hábito criado.' },
      })
    },
  })

  if (!profile) return null
  if (isEdit && habitQuery.isPending) return <LoadingState label="Carregando hábito..." />
  if (categoriesQuery.isPending || (ownersQuery.isPending && profile.perfil === 'admin' && !isEdit)) {
    return <LoadingState label="Carregando formulário..." />
  }
  if (isEdit && habitQuery.isError) {
    return <EmptyState title="Não foi possível abrir o hábito" description={toErrorMessage(habitQuery.error)} />
  }
  if (isEdit && !habitQuery.data) {
    return (
      <EmptyState
        title="Hábito não encontrado"
        description="Ele pode ter sido apagado ou pertencer a outra pessoa."
      />
    )
  }
  if (categoriesQuery.isError) {
    return <EmptyState title="Não foi possível carregar as categorias" description={toErrorMessage(categoriesQuery.error)} />
  }

  const habit = habitQuery.data
  const categories = (categoriesQuery.data ?? []).filter(
    (category) => category.ativo || category.id_categoria_habito === habit?.id_categoria_habito,
  )
  const owners = !isEdit && profile.perfil === 'admin' ? (ownersQuery.data ?? null) : null

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow={isEdit ? 'Editar' : 'Novo hábito'}
        title={isEdit ? habit?.nome ?? 'Editar hábito' : 'Criar hábito'}
        description={
          isEdit
            ? 'Altere o nome, a categoria, a frequência ou se o hábito continua ativo.'
            : 'Escolha uma categoria ativa. Depois você define a meta e marca cada dia.'
        }
      />
      {ownersQuery.isError && !isEdit ? (
        <StatusBanner tone="error" message={toErrorMessage(ownersQuery.error)} />
      ) : null}
      {categories.length === 0 ? (
        <EmptyState
          title="Nenhuma categoria ativa"
          description="Peça a um administrador para cadastrar uma categoria antes de criar o hábito."
        />
      ) : (
        <HabitForm
          key={isEdit ? habit?.id_habito : 'new'}
          initialValues={
            habit
              ? {
                  nome: habit.nome,
                  descricao: habit.descricao,
                  frequencia: habit.frequencia,
                  id_categoria_habito: habit.id_categoria_habito,
                  ativo: habit.ativo,
                }
              : { ...emptyHabit, id_categoria_habito: categories[0]?.id_categoria_habito ?? '' }
          }
          categories={categories}
          ownerId={habit?.user_id ?? profile.user_id}
          owners={owners}
          pending={save.isPending}
          submitLabel={isEdit ? 'Salvar alterações' : 'Criar hábito'}
          errorMessage={save.isError ? toErrorMessage(save.error) : null}
          onSubmit={(input, ownerId) => save.mutate({ input, ownerId })}
          onCancel={() => navigate(isEdit ? `/habitos/${id}` : '/habitos')}
        />
      )}
    </div>
  )
}
