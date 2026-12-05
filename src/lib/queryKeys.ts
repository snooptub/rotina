export const queryKeys = {
  habits: ['habitos'] as const,
  habit: (id: string) => ['habitos', id] as const,
  records: (habitId: string) => ['registros', habitId] as const,
  todayRecords: (date: string) => ['registros', 'dia', date] as const,
  goals: (habitId: string) => ['metas', habitId] as const,
  categories: ['categorias'] as const,
  profiles: ['perfis'] as const,
  indicators: ['indicadores'] as const,
}
