import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '../components/ui/Button.tsx'
import { ConfirmDialog } from '../components/ui/ConfirmDialog.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { StatusBanner } from '../components/ui/StatusBanner.tsx'
import { TextArea } from '../components/ui/TextArea.tsx'
import { TextField } from '../components/ui/TextField.tsx'
import { toErrorMessage } from '../lib/errors.ts'
import { queryKeys } from '../lib/queryKeys.ts'
import { hasErrors, validateCategoria, type FieldErrors } from '../lib/validation.ts'
import { createCategory, deleteCategory, listCategories, updateCategory } from '../services/categories.ts'
import type { Categoria, CategoriaInput } from '../types/domain.ts'

const emptyCategory: CategoriaInput = { nome: '', descricao: '', ativo: true }

export function AdminCategoriesPage() {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<Categoria | null>(null)
  const [values, setValues] = useState<CategoriaInput>(emptyCategory)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [feedback, setFeedback] = useState<string | null>(null)
  const [tone, setTone] = useState<'success' | 'error'>('success')
  const [pendingDelete, setPendingDelete] = useState<Categoria | null>(null)

  const categoriesQuery = useQuery({ queryKey: queryKeys.categories, queryFn: listCategories })

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        await updateCategory(editing.id_categoria_habito, values)
        return
      }
      await createCategory(values)
    },
    onSuccess: async () => {
      setTone('success')
      setFeedback(editing ? 'Categoria atualizada.' : 'Categoria criada.')
      setEditing(null)
      setValues(emptyCategory)
      await queryClient.invalidateQueries({ queryKey: queryKeys.categories })
      await queryClient.invalidateQueries({ queryKey: queryKeys.indicators })
    },
    onError: (error) => {
      setTone('error')
      setFeedback(toErrorMessage(error))
    },
  })

  const remove = useMutation({
    mutationFn: async () => {
      if (!pendingDelete) return
      await deleteCategory(pendingDelete.id_categoria_habito)
    },
    onSuccess: async () => {
      setPendingDelete(null)
      setTone('success')
      setFeedback('Categoria excluída.')
      await queryClient.invalidateQueries({ queryKey: queryKeys.categories })
      await queryClient.invalidateQueries({ queryKey: queryKeys.indicators })
    },
    onError: (error) => {
      setPendingDelete(null)
      setTone('error')
      setFeedback(toErrorMessage(error))
    },
  })

  function startEdit(category: Categoria) {
    setEditing(category)
    setValues({ nome: category.nome, descricao: category.descricao, ativo: category.ativo })
    setErrors({})
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateCategoria(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) return
    save.mutate()
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Administração"
        title="Categorias"
        description="Qualquer pessoa logada pode ver as categorias ativas. Criar, editar e apagar fica só com o administrador."
      />
      {feedback ? <StatusBanner tone={tone} message={feedback} onDismiss={() => setFeedback(null)} /> : null}

      <form className="grid max-w-xl gap-4 rounded-2xl border border-line bg-card p-4 sm:p-5" onSubmit={handleSubmit} noValidate>
        <h2 className="font-serif text-2xl">{editing ? 'Editar categoria' : 'Nova categoria'}</h2>
        <TextField
          id="category-name"
          label="Nome"
          value={values.nome}
          maxLength={60}
          error={errors.nome}
          onChange={(event) => setValues((current) => ({ ...current, nome: event.target.value }))}
        />
        <TextArea
          id="category-description"
          label="Descrição"
          value={values.descricao}
          maxLength={300}
          error={errors.descricao}
          onChange={(event) => setValues((current) => ({ ...current, descricao: event.target.value }))}
        />
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            className="h-4 w-4 accent-leaf"
            checked={values.ativo}
            onChange={(event) => setValues((current) => ({ ...current, ativo: event.target.checked }))}
          />
          Categoria ativa
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={save.isPending}>
            {editing ? 'Salvar categoria' : 'Criar categoria'}
          </Button>
          {editing ? (
            <Button
              variant="secondary"
              onClick={() => {
                setEditing(null)
                setValues(emptyCategory)
                setErrors({})
              }}
            >
              Cancelar
            </Button>
          ) : null}
        </div>
      </form>

      {categoriesQuery.isPending ? (
        <LoadingState label="Buscando categorias..." />
      ) : categoriesQuery.isError ? (
        <StatusBanner tone="error" message={toErrorMessage(categoriesQuery.error)} />
      ) : categoriesQuery.data.length === 0 ? (
        <EmptyState title="Nenhuma categoria" description="Crie a primeira para que os hábitos possam usá-la." />
      ) : (
        <ul className="grid gap-3">
          {categoriesQuery.data.map((category) => (
            <li
              key={category.id_categoria_habito}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{category.nome}</h2>
                  <span
                    className={
                      category.ativo
                        ? 'rounded-full bg-leaf-soft px-2 py-0.5 text-xs font-semibold text-leaf'
                        : 'rounded-full bg-line px-2 py-0.5 text-xs font-semibold text-muted'
                    }
                  >
                    {category.ativo ? 'Ativa' : 'Inativa'}
                  </span>
                </div>
                <p className="text-sm text-muted">{category.descricao.trim() ? category.descricao : 'Sem descrição.'}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => startEdit(category)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => setPendingDelete(category)}>
                  Excluir
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Excluir categoria?"
        description="Se algum hábito usar esta categoria, o banco recusa a exclusão."
        confirmLabel="Excluir"
        pending={remove.isPending}
        onConfirm={() => remove.mutate()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
