import { getSupabase } from '../lib/supabase.ts'
import type { Indicadores, Perfil, PerfilAcesso } from '../types/domain.ts'

export type PerfilComHabitos = Perfil & {
  habitCount: number
}

type PerfilRow = Perfil & {
  habitos?: Array<{ id_habito: string }> | null
}

export async function listProfiles(): Promise<PerfilComHabitos[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('perfis')
    .select('id_perfil, user_id, nome, perfil, created_at, habitos(id_habito)')
    .order('created_at', { ascending: true })
  if (error) throw error
  return ((data ?? []) as PerfilRow[]).map((row) => ({
    id_perfil: row.id_perfil,
    user_id: row.user_id,
    nome: row.nome,
    perfil: row.perfil,
    created_at: row.created_at,
    habitCount: row.habitos?.length ?? 0,
  }))
}

export async function updateProfileName(idPerfil: string, nome: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('perfis').update({ nome: nome.trim() }).eq('id_perfil', idPerfil)
  if (error) throw error
}

export async function updateProfileRole(idPerfil: string, perfil: PerfilAcesso): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('perfis').update({ perfil }).eq('id_perfil', idPerfil)
  if (error) throw error
}

export async function fetchIndicators(): Promise<Indicadores> {
  const supabase = getSupabase()
  const { data, error } = await supabase.rpc('indicadores_gerais')
  if (error) throw error
  const payload = data as Indicadores
  return {
    usuarios: payload.usuarios ?? 0,
    habitos_ativos: payload.habitos_ativos ?? 0,
    metas_ativas: payload.metas_ativas ?? 0,
    metas_concluidas: payload.metas_concluidas ?? 0,
    registros_7_dias: payload.registros_7_dias ?? 0,
    registros_30_dias: payload.registros_30_dias ?? 0,
    taxa_conclusao: Number(payload.taxa_conclusao ?? 0),
    habitos_por_categoria: payload.habitos_por_categoria ?? [],
  }
}
