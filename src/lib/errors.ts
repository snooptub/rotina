function readField(error: unknown, field: 'message' | 'code'): string {
  if (typeof error !== 'object' || error === null || !(field in error)) return ''
  const value = (error as Record<string, unknown>)[field]
  return typeof value === 'string' ? value : ''
}

export function toErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : readField(error, 'message')
  const code = readField(error, 'code')
  const text = raw.toLowerCase()

  if (code === '23505' || text.includes('duplicate') || text.includes('already exists')) {
    return 'Já existe um registro desta data para este hábito.'
  }
  if (
    code === '42501' ||
    text.includes('row-level security') ||
    text.includes('permission denied') ||
    text.includes('not allowed')
  ) {
    return 'O banco recusou esta ação. Ela não é permitida para o seu perfil.'
  }
  if (code === '23514') {
    return 'Algum campo não passou na validação do banco.'
  }
  if (code === '23503') {
    return 'Esta categoria está em uso e não pode ser excluída.'
  }
  if (text.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.'
  }
  if (text.includes('email not confirmed')) {
    return 'Confirme o e-mail antes de entrar. Veja a caixa de entrada ou desative a confirmação no Supabase.'
  }
  if (text.includes('user already registered') || text.includes('already been registered')) {
    return 'Já existe uma conta com este e-mail.'
  }
  if (text.includes('password')) {
    return 'A senha não atende aos requisitos. Use pelo menos 6 caracteres.'
  }
  if (text.includes('failed to fetch') || text.includes('networkerror') || text.includes('network request failed')) {
    return 'Não foi possível conectar ao Supabase. Confira a internet e as variáveis do arquivo .env.'
  }
  if (text.includes('jwt') || code === 'PGRST301') {
    return 'Sua sessão expirou. Entre novamente.'
  }
  if (/[áàãâéêíóôõúç]/i.test(raw)) return raw
  if (raw.trim()) return raw
  return 'Algo deu errado. Tente novamente.'
}
