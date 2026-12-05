import type { Frequencia, PerfilAcesso, StatusMeta } from '../types/domain.ts'

export const FREQUENCY_OPTIONS: Array<{ value: Frequencia; label: string; hint: string }> = [
  { value: 'diario', label: 'Diário', hint: 'Todos os dias' },
  { value: 'semanal', label: 'Semanal', hint: 'Uma vez por semana' },
  { value: 'mensal', label: 'Mensal', hint: 'Uma vez por mês' },
]

export const STATUS_OPTIONS: Array<{ value: StatusMeta; label: string }> = [
  { value: 'ativa', label: 'Ativa' },
  { value: 'concluida', label: 'Concluída' },
  { value: 'cancelada', label: 'Cancelada' },
]

export function isFrequency(value: string): value is Frequencia {
  return FREQUENCY_OPTIONS.some((option) => option.value === value)
}

export function isStatus(value: string): value is StatusMeta {
  return STATUS_OPTIONS.some((option) => option.value === value)
}

export function isPerfil(value: string): value is PerfilAcesso {
  return value === 'admin' || value === 'usuario'
}

export function frequencyLabel(frequency: Frequencia): string {
  return FREQUENCY_OPTIONS.find((option) => option.value === frequency)?.label ?? frequency
}

export function statusLabel(status: StatusMeta): string {
  return STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status
}

export function roleLabel(perfil: PerfilAcesso): string {
  return perfil === 'admin' ? 'Administrador' : 'Usuário comum'
}

export function greeting(now = new Date()): string {
  const hour = now.getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function formatQuantity(value: number): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value)
}
