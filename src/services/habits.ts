import { getSupabase } from '../lib/supabase.ts'
import type { Frequencia, Habito, HabitoInput } from '../types/domain.ts'

type NomeEmbed = { nome: string } | Array<{ nome: string }> | null

type HabitoRow = {
  id_habito: string
  id_categoria_habito: string
  user_id: string
  nome: string
  descricao: string
  frequencia: Frequencia
  ativo: boolean
  categorias_habitos: NomeEmbed
  perfis: NomeEmbed
}

const columns =
  'id_habito, id_categoria_habito, user_id, nome, descricao, frequencia, ativo, categorias_habitos(nome), perfis(nome)'

function oneNome(value: NomeEmbed): { nome: string } | null {
  if (!value) return null
  if (Array.isArray(value)) return value[0] ?? null
  return value
}

function toHabito(row: HabitoRow): Habito {
  return {
    id_habito: row.id_habito,
    id_categoria_habito: row.id_categoria_habito,
    user_id: row.user_id,
    nome: row.nome,
    descricao: row.descricao ?? '',
    frequencia: row.frequencia,
    ativo: row.ativo,
    categorias_habitos: oneNome(row.categorias_habitos),
    perfis: oneNome(row.perfis),
  }
}

export async function listHabits(): Promise<Habito[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase.from('habitos').select(columns).order('nome', { ascending: true })
  if (error) throw error
  return ((data ?? []) as HabitoRow[]).map(toHabito)
}

export async function getHabit(id: string): Promise<Habito | null> {
  const supabase = getSupabase()
  const { data, error } = await supabase.from('habitos').select(columns).eq('id_habito', id).maybeSingle()
  if (error) throw error
  if (!data) return null
  return toHabito(data as HabitoRow)
}

export async function createHabit(input: HabitoInput, userId: string): Promise<Habito> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('habitos')
    .insert({
      user_id: userId,
      id_categoria_habito: input.id_categoria_habito,
      nome: input.nome.trim(),
      descricao: input.descricao.trim(),
      frequencia: input.frequencia,
      ativo: input.ativo,
    })
    .select(columns)
    .single()
  if (error) throw error
  return toHabito(data as HabitoRow)
}

export async function updateHabit(id: string, input: HabitoInput): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase
    .from('habitos')
    .update({
      id_categoria_habito: input.id_categoria_habito,
      nome: input.nome.trim(),
      descricao: input.descricao.trim(),
      frequencia: input.frequencia,
      ativo: input.ativo,
    })
    .eq('id_habito', id)
  if (error) throw error
}

export async function deleteHabit(id: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('habitos').delete().eq('id_habito', id)
  if (error) throw error
}
