import { useLocation, useNavigate } from 'react-router-dom'

export type Notice = {
  tone: 'success' | 'error'
  message: string
}

type LocationState = {
  success?: string
  denied?: boolean
}

export function useLocationNotice(): { notice: Notice | null; dismiss: () => void } {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as LocationState | null
  const notice: Notice | null = state?.success
    ? { tone: 'success', message: state.success }
    : state?.denied
      ? { tone: 'error', message: 'Esta área é restrita a administradores.' }
      : null

  function dismiss() {
    if (!state?.success && !state?.denied) return
    navigate(location.pathname, { replace: true, state: null })
  }

  return { notice, dismiss }
}
