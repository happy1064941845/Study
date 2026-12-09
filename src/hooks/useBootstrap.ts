import { useEffect } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/store/useAppStore'

/**
 * 会话恢复：有令牌则拉取当前用户；失能则清退
 */
export function useBootstrap(): { ready: boolean } {
  const hydrated = useAppStore((s) => s.hydrated)
  const token = useAppStore((s) => s.token)
  const setUser = useAppStore((s) => s.setUser)
  const setSettings = useAppStore((s) => s.setSettings)
  const setProgress = useAppStore((s) => s.setProgress)
  const markHydrated = useAppStore((s) => s.markHydrated)
  const logout = useAppStore((s) => s.logout)

  useEffect(() => {
    if (hydrated) return
    const boot = async () => {
      if (!token) {
        markHydrated()
        return
      }
      try {
        const data = await api.me()
        setUser(data.user)
        setSettings(data.settings)
        setProgress(data.progress)
      } catch {
        logout()
      } finally {
        markHydrated()
      }
    }
    boot()
  }, [hydrated, token, setUser, setSettings, setProgress, markHydrated, logout])

  return { ready: hydrated }
}