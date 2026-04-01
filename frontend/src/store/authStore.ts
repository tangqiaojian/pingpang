import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { registerUnauthorizedHandler, setAuthToken, syncAuthTokenFromStorage } from '@/api/client'
import type { User } from '@/types'
import { login as apiLogin, register as apiRegister, getProfile as apiGetProfile } from '@/api/auth'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  hasHydrated: boolean
  login: (username: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string, nickname: string) => Promise<void>
  logout: () => void
  getProfile: () => Promise<void>
  setHasHydrated: (hasHydrated: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      hasHydrated: false,
      setHasHydrated: (hasHydrated: boolean) => set({ hasHydrated }),

      login: async (username: string, password: string) => {
        set({ isLoading: true })
        try {
          const response = await apiLogin({ username, password })

          setAuthToken(response.token)

          set({
            user: {
              id: response.user.id,
              username: response.user.username,
              nickname: response.user.nickname,
              avatar: '',
              bio: '',
              role: response.user.role,
              createdAt: response.user.createdAt,
              email: response.user.email,
            },
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (username: string, email: string, password: string, nickname: string) => {
        set({ isLoading: true })
        try {
          const response = await apiRegister({ username, email, password, nickname })

          setAuthToken(response.token)

          set({
            user: {
              id: response.user.id,
              username: response.user.username,
              nickname: response.user.nickname,
              avatar: '',
              bio: '',
              role: response.user.role,
              createdAt: response.user.createdAt,
              email: response.user.email,
            },
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => {
        setAuthToken(null)
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },

      getProfile: async () => {
        const token = syncAuthTokenFromStorage()
        if (!token) {
          set({ user: null, token: null, isAuthenticated: false })
          return
        }

        try {
          const user = await apiGetProfile()
          set({
            user,
            token,
            isAuthenticated: true,
          })
        } catch {
          setAuthToken(null)
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        syncAuthTokenFromStorage()
        state?.setHasHydrated(true)
      },
    },
  ),
)

registerUnauthorizedHandler(() => {
  useAuthStore.getState().logout()
})
