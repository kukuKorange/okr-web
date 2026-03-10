import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

export function useAuth() {
  const userStore = useUserStore()
  const router = useRouter()

  async function login(account: string, password: string) {
    await userStore.loginAction(account, password)
    router.push('/home')
  }

  async function register(nickname: string, email: string, password: string, phone?: string) {
    await userStore.registerAction(nickname, email, password, phone)
    router.push('/home')
  }

  function logout() {
    userStore.logout()
    router.push('/login')
  }

  return { login, register, logout }
}
