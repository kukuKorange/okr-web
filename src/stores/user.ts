import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as authApi from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const accessToken = ref(localStorage.getItem('access_token') || '')
  const refreshToken = ref(localStorage.getItem('refresh_token') || '')
  const user = ref<any>(null)

  const isLoggedIn = computed(() => !!accessToken.value)

  function setTokens(access: string, refresh: string) {
    accessToken.value = access
    refreshToken.value = refresh
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
  }

  function setUser(u: any) {
    user.value = u
  }

  async function fetchProfile() {
    try {
      const res: any = await authApi.getProfile()
      user.value = res.data
    } catch {
      // ignore
    }
  }

  async function loginAction(account: string, password: string) {
    const res: any = await authApi.login({ account, password })
    setTokens(res.data.access_token, res.data.refresh_token)
    setUser(res.data.user)
  }

  async function registerAction(nickname: string, email: string, password: string, phone?: string) {
    const res: any = await authApi.register({ nickname, email, password, phone })
    setTokens(res.data.access_token, res.data.refresh_token)
    setUser(res.data.user)
  }

  function logout() {
    accessToken.value = ''
    refreshToken.value = ''
    user.value = null
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }

  return {
    accessToken,
    refreshToken,
    user,
    isLoggedIn,
    setTokens,
    setUser,
    fetchProfile,
    loginAction,
    registerAction,
    logout,
  }
})
