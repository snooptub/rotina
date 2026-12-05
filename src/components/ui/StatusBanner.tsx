type StatusBannerProps = {
  tone: 'success' | 'error' | 'info'
  message: string
  onDismiss?: () => void
}

const tones = {
  success: 'border-leaf/20 bg-leaf-soft text-leaf-dark',
  error: 'border-clay/20 bg-clay-soft text-clay',
  info: 'border-gold/20 bg-gold-soft text-gold',
}

export function StatusBanner({ tone, message, onDismiss }: StatusBannerProps) {
  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${tones[tone]}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <p>{message}</p>
      {onDismiss ? (
        <button type="button" className="font-semibold" onClick={onDismiss}>
          Fechar
        </button>
      ) : null}
    </div>
  )
}
