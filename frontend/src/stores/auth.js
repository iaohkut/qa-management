import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { USERS } from '@/mock/data.js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('qa_user') || 'null'))

  const isLoggedIn = computed(() => !!user.value)
  const role = computed(() => user.value?.role || null)
  const userName = computed(() => user.value?.name || '')
  const userInitials = computed(() => {
    if (!user.value?.name) return '?'
    return user.value.name.split(' ').map(w => w[0]).slice(-2).join('').toUpperCase()
  })

  function login(account, password) {
    const found = USERS.find(u => u.account === account && u.password === password)
    if (!found) return { success: false, message: 'Sai tài khoản hoặc mật khẩu' }
    user.value = found
    localStorage.setItem('qa_user', JSON.stringify(found))
    return { success: true, role: found.role }
  }

  function logout() {
    user.value = null
    localStorage.removeItem('qa_user')
  }

  return { user, isLoggedIn, role, userName, userInitials, login, logout }
})
