import { create } from 'zustand'
import type { Progress, Settings, User } from '@/lib/types'
import { clearToken, getToken, setToken } from '@/lib/api'

interface AppState {
  token: string
  user: User | null
  settings: Settings | null
  progress: Progress | null
  hydrated: boolean
  setAuth: (token: string, user: User, settings: Settings, progress: Progress) => void
  setSettings: (settings: Settings) => void
  setProgress: (progress: Progress) => void
  setUser: (user: User) => void
  markHydrated: () => void
  logout: () => void
}

export const useAppStore = create<AppState>((set) => ({
  token: getToken(),
  user: null,
  settings: null,
  progress: null,
  hydrated: false,
  setAuth: (token, user, settings, progress) => {
    setToken(token)
    set({ token, user, settings, progress })
  },
  setSettings: (settings) => set({ settings }),
  setProgress: (progress) => set({ progress }),
  setUser: (user) => set({ user }),
  markHydrated: () => set({ hydrated: true }),
  logout: () => {
    clearToken()
    set({ token: '', user: null, settings: null, progress: null })
  },
}))