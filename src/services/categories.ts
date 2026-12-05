import { getSupabase } from '../lib/supabase.ts'
import type { Categoria, CategoriaInput } from '../types/domain.ts'

const columns = 'id_categoria_habito, nome, descricao, ativo'

export async function listCategories(): Promise<Categoria[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('categorias_habitos')
    .select(columns)
    .order('nome', { ascending: true })
  if (error) throw error
  return ((data ?? []) as Categoria[]).map((row) => ({
    ...row,
    descricao: row.descricao ?? '',
  }))
}

export async function createCategory(input: CategoriaInput): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('categorias_habitos').insert({
    nome: input.nome.trim(),
    descricao: input.descricao.trim(),
    ativo: input.ativo,
  })
  if (error) throw error
}

export async function updateCategory(id: string, input: CategoriaInput): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase
    .from('categorias_habitos')
    .update({
      nome: input.nome.trim(),
      descricao: input.descricao.trim(),
      ativo: input.ativo,
    })
    .eq('id_categoria_habito', id)
  if (error) throw error
}

export async function deleteCategory(id: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('categorias_habitos').delete().eq('id_categoria_habito', id)
  if (error) throw error
}
