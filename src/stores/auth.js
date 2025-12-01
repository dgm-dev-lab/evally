import { reactive, computed } from 'vue'

const state = reactive({
  isAuthenticated: localStorage.getItem('evalli_auth') === 'true',
  user: JSON.parse(localStorage.getItem('evalli_user') || 'null')
})

export function useAuth() {
  const isAuthenticated = computed(() => state.isAuthenticated)
  const user = computed(() => state.user)

  function login(email, password) {
    // Default credentials: pro@beauty.com / 123456
    if (email === 'pro@beauty.com' && password === '123456') {
      const userData = {
        id: 'USR-2024-001',
        name: 'Ana Carolina Silva',
        email: 'pro@beauty.com',
        avatar: null,
        plan: 'Pro',
        planPrice: 59.90,
        businessName: 'Studio Ana Carolina',
        phone: '(11) 99999-9999',
        createdAt: '2024-01-15'
      }
      
      state.user = userData
      state.isAuthenticated = true
      localStorage.setItem('evalli_auth', 'true')
      localStorage.setItem('evalli_user', JSON.stringify(userData))
      
      return { success: true }
    }
    
    return { success: false, message: 'E-mail ou senha incorretos' }
  }

  function register(data) {
    const userData = {
      id: `USR-${Date.now()}`,
      name: data.name,
      email: data.email,
      avatar: null,
      plan: 'Pro',
      planPrice: 59.90,
      businessName: data.businessName || 'Meu Estúdio',
      phone: data.phone || '',
      createdAt: new Date().toISOString().split('T')[0]
    }
    
    state.user = userData
    state.isAuthenticated = true
    localStorage.setItem('evalli_auth', 'true')
    localStorage.setItem('evalli_user', JSON.stringify(userData))
    
    return { success: true }
  }

  function logout() {
    state.user = null
    state.isAuthenticated = false
    localStorage.removeItem('evalli_auth')
    localStorage.removeItem('evalli_user')
  }

  function updateUser(data) {
    state.user = { ...state.user, ...data }
    localStorage.setItem('evalli_user', JSON.stringify(state.user))
  }

  return {
    isAuthenticated,
    user,
    login,
    register,
    logout,
    updateUser
  }
}

