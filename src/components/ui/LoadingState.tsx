type LoadingStateProps = {
  label?: string
  full?: boolean
}

export function LoadingState({ label = 'Carregando...', full = false }: LoadingStateProps) {
  return (
    <div
      className={full ? 'flex min-h-screen flex-col items-center justify-center gap-3 text-muted' : 'flex min-h-40 flex-col items-center justify-center gap-3 text-muted'}
      role="status"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-leaf" />
      <p>{label}</p>
    </div>
  )
}
