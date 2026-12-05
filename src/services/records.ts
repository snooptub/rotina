import { toNumber } from '../lib/numbers.ts'
import { getSupabase } from '../lib/supabase.ts'
import type { RegistroHabito, RegistroInput } from '../types/domain.ts'

const columns = 'id_registro_habito, id_habito, data_registro, concluido, valor_realizado, observacao'

type RegistroRow = Omit<RegistroHabito, 'valor_realizado'> & { valor_realizado: unknown }

function toRegistro(row: RegistroRow): RegistroHabito {
  return {
    ...row,
    observacao: row.observacao ?? '',
    valor_realizado: toNumber(row.valor_realizado),
  }
}

export async function listRecords(habitId: string): Promise<RegistroHabito[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('registros_habitos')
    .select(columns)
    .eq('id_habito', habitId)
    .order('data_registro', { ascending: false })
  if (error) throw error
  return ((data ?? []) as RegistroRow[]).map(toRegistro)
}

export async function listRecordsOnDate(date: string): Promise<RegistroHabito[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('registros_habitos')
    .select(columns)
    .eq('data_registro', date)
  if (error) throw error
  return ((data ?? []) as RegistroRow[]).map(toRegistro)
}

export async function saveRecord(input: RegistroInput): Promise<void> {
  const supabase = getSupabase()
  const payload = {
    concluido: input.concluido,
    valor_realizado: input.valorRealizado,
    observacao: input.observacao.trim(),
  }

  if (input.existingId) {
    const { error } = await supabase
      .from('registros_habitos')
      .update(payload)
      .eq('id_registro_habito', input.existingId)
    if (error) throw error
    return
  }

  const { error } = await supabase.from('registros_habitos').insert({
    ...payload,
    id_habito: input.idHabito,
    data_registro: input.dataRegistro,
  })
  if (error) throw error
}

export async function deleteRecord(id: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('registros_habitos').delete().eq('id_registro_habito', id)
  if (error) throw error
}
