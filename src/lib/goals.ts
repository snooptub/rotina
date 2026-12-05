import type { MetaHabito, RegistroHabito } from '../types/domain.ts'

export type MetaProgresso = {
  realizado: number
  alvo: number
  percentual: number
}

export function metaProgresso(meta: MetaHabito, registros: RegistroHabito[]): MetaProgresso {
  const realizado = registros.reduce((soma, registro) => {
    if (registro.data_registro < meta.data_inicio) return soma
    if (meta.data_fim && registro.data_registro > meta.data_fim) return soma
    return soma + registro.valor_realizado
  }, 0)
  const alvo = meta.meta_quantidade
  const percentual = alvo <= 0 ? 0 : Math.min(100, Math.round((realizado / alvo) * 100))
  return { realizado, alvo, percentual }
}
