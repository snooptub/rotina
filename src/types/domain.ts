export type PerfilAcesso = 'admin' | 'usuario'

export type Frequencia = 'diario' | 'semanal' | 'mensal'

export type StatusMeta = 'ativa' | 'concluida' | 'cancelada'

export type Perfil = {
  id_perfil: string
  user_id: string
  nome: string
  perfil: PerfilAcesso
  created_at: string
}

export type Categoria = {
  id_categoria_habito: string
  nome: string
  descricao: string
  ativo: boolean
}

export type CategoriaInput = {
  nome: string
  descricao: string
  ativo: boolean
}

export type Habito = {
  id_habito: string
  id_categoria_habito: string
  user_id: string
  nome: string
  descricao: string
  frequencia: Frequencia
  ativo: boolean
  categorias_habitos: { nome: string } | null
  perfis: { nome: string } | null
}

export type HabitoInput = {
  nome: string
  descricao: string
  frequencia: Frequencia
  id_categoria_habito: string
  ativo: boolean
}

export type MetaHabito = {
  id_meta_habito: string
  id_habito: string
  meta_quantidade: number
  periodo: Frequencia
  data_inicio: string
  data_fim: string | null
  status: StatusMeta
}

export type MetaInput = {
  meta_quantidade: number
  periodo: Frequencia
  data_inicio: string
  data_fim: string | null
  status: StatusMeta
}

export type RegistroHabito = {
  id_registro_habito: string
  id_habito: string
  data_registro: string
  concluido: boolean
  valor_realizado: number
  observacao: string
}

export type RegistroInput = {
  idHabito: string
  dataRegistro: string
  concluido: boolean
  valorRealizado: number
  observacao: string
  existingId?: string
}

export type Indicadores = {
  usuarios: number
  habitos_ativos: number
  metas_ativas: number
  metas_concluidas: number
  registros_7_dias: number
  registros_30_dias: number
  taxa_conclusao: number
  habitos_por_categoria: Array<{ nome: string; total: number }>
}
