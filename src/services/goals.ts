import { toNumber } from '../lib/numbers.ts'
import { getSupabase } from '../lib/supabase.ts'
import type { Frequencia, MetaHabito, MetaInput, StatusMeta } from '../types/domain.ts'

const columns = 'id_meta_habito, id_habito, meta_quantidade, periodo, data_inicio, data_fim, status'

type MetaRow = Omit<MetaHabito, 'meta_quantidade' | 'periodo' | 'status'> & {
  meta_quantidade: unknown
  periodo: Frequencia
  status: StatusMeta
}

function toMeta(row: MetaRow): MetaHabito {
  return {
    id_meta_habito: row.id_meta_habito,
    id_habito: row.id_habito,
    meta_quantidade: toNumber(row.meta_quantidade),
    periodo: row.periodo,
    data_inicio: row.data_inicio,
    data_fim: row.data_fim,
    status: row.status,
  }
}

export async function listGoals(habitId: string): Promise<MetaHabito[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('metas_habitos')
    .select(columns)
    .eq('id_habito', habitId)
    .order('data_inicio', { ascending: false })
  if (error) throw error
  return ((data ?? []) as MetaRow[]).map(toMeta)
}

export async function createGoal(habitId: string, input: MetaInput): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('metas_habitos').insert({
    id_habito: habitId,
    meta_quantidade: input.meta_quantidade,
    periodo: input.periodo,
    data_inicio: input.data_inicio,
    data_fim: input.data_fim,
    status: input.status,
  })
  if (error) throw error
}

export async function updateGoal(id: string, input: MetaInput): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase
    .from('metas_habitos')
    .update({
      meta_quantidade: input.meta_quantidade,
      periodo: input.periodo,
      data_inicio: input.data_inicio,
      data_fim: input.data_fim,
      status: input.status,
    })
    .eq('id_meta_habito', id)
  if (error) throw error
}

export async function deleteGoal(id: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('metas_habitos').delete().eq('id_meta_habito', id)
  if (error) throw error
}
