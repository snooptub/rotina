import type { CategoriaInput, Frequencia, HabitoInput, StatusMeta } from '../types/domain.ts'
import { isFrequency, isStatus } from './labels.ts'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type FieldErrors = Record<string, string>

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0
}

export function validateLogin(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!EMAIL.test(email.trim())) errors.email = 'Informe um e-mail válido.'
  if (password.length < 6) errors.password = 'A senha precisa ter pelo menos 6 caracteres.'
  return errors
}

export function validateRegister(
  name: string,
  email: string,
  password: string,
  confirmation: string,
): FieldErrors {
  const errors = validateLogin(email, password)
  if (name.trim().length < 2) errors.name = 'Informe seu nome com pelo menos 2 caracteres.'
  if (name.trim().length > 80) errors.name = 'Use no máximo 80 caracteres.'
  if (confirmation.length === 0) errors.confirmation = 'Confirme a senha.'
  else if (password !== confirmation) errors.confirmation = 'As senhas não coincidem.'
  return errors
}

export function validateHabit(input: HabitoInput): FieldErrors {
  const errors: FieldErrors = {}
  if (input.nome.trim().length < 2) errors.nome = 'Informe um nome com pelo menos 2 caracteres.'
  if (input.nome.trim().length > 80) errors.nome = 'Use no máximo 80 caracteres.'
  if (input.descricao.trim().length > 500) errors.descricao = 'Use no máximo 500 caracteres.'
  if (!isFrequency(input.frequencia)) errors.frequencia = 'Escolha uma frequência.'
  if (!input.id_categoria_habito) errors.id_categoria_habito = 'Escolha uma categoria.'
  return errors
}

export function validateRecord(observacao: string, dataRegistro: string, valor: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataRegistro)) errors.data_registro = 'Informe uma data válida.'
  if (observacao.trim().length > 500) errors.observacao = 'Use no máximo 500 caracteres.'
  const parsed = Number(valor.replace(',', '.'))
  if (valor.trim() === '' || Number.isNaN(parsed) || parsed < 0) {
    errors.valor_realizado = 'Informe um valor realizado maior ou igual a zero.'
  }
  return errors
}

export function validateProfileName(name: string): FieldErrors {
  const errors: FieldErrors = {}
  if (name.trim().length < 2) errors.nome = 'Informe um nome com pelo menos 2 caracteres.'
  if (name.trim().length > 80) errors.nome = 'Use no máximo 80 caracteres.'
  return errors
}

export function validateMeta(input: {
  meta_quantidade: string
  periodo: Frequencia
  data_inicio: string
  data_fim: string
  status: StatusMeta
}): FieldErrors {
  const errors: FieldErrors = {}
  const quantidade = Number(input.meta_quantidade.replace(',', '.'))
  if (input.meta_quantidade.trim() === '' || Number.isNaN(quantidade) || quantidade <= 0) {
    errors.meta_quantidade = 'Informe uma quantidade maior que zero.'
  }
  if (!isFrequency(input.periodo)) errors.periodo = 'Escolha um período.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.data_inicio)) errors.data_inicio = 'Informe a data de início.'
  if (input.data_fim && !/^\d{4}-\d{2}-\d{2}$/.test(input.data_fim)) {
    errors.data_fim = 'Informe uma data final válida.'
  } else if (input.data_fim && input.data_inicio && input.data_fim < input.data_inicio) {
    errors.data_fim = 'A data final não pode ser anterior ao início.'
  }
  if (!isStatus(input.status)) errors.status = 'Escolha um status.'
  return errors
}

export function validateCategoria(input: CategoriaInput): FieldErrors {
  const errors: FieldErrors = {}
  if (input.nome.trim().length < 2) errors.nome = 'Informe um nome com pelo menos 2 caracteres.'
  if (input.nome.trim().length > 60) errors.nome = 'Use no máximo 60 caracteres.'
  if (input.descricao.trim().length > 300) errors.descricao = 'Use no máximo 300 caracteres.'
  return errors
}
