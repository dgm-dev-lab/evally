import { reactive, computed } from 'vue'
import apiClient from '../views/api.js'
import { jwtDecode } from 'jwt-decode'

const state = reactive({
  isAuthenticated: !!localStorage.getItem('evalli_token') && localStorage.getItem('evalli_token') !== 'undefined',
  user: (() => {
    const userJson = localStorage.getItem('evalli_user');
    return userJson && userJson !== 'undefined' ? JSON.parse(userJson) : null;
  })()
})

// Se um token existir no refresh da página, configure o header do apiClient
if (state.isAuthenticated) {
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${localStorage.getItem('evalli_token')}`;
}

export function useAuth() {
  const isAuthenticated = computed(() => state.isAuthenticated)
  const user = computed(() => state.user)

  async function login(email, password) {
    try {
      // Envia o payload como um objeto JSON. O Axios irá serializá-lo corretamente.
      const response = await apiClient.post('/auth/login', { email, password })
      const { token } = response.data

      // Imprime o token JWT no console do navegador
      console.log('JWT Token recebido:', token)

      // Decodifica o token para obter as informações do usuário
      const user = jwtDecode(token)

      // Armazenar token e dados do usuário
      localStorage.setItem('evalli_token', token)
      localStorage.setItem('evalli_user', JSON.stringify(user))

      // Atualizar o header padrão do apiClient para futuras requisições
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`

      // Atualizar o estado global
      state.user = user
      state.isAuthenticated = true

      return { success: true }
    } catch (error) {
      // Limpar estado em caso de erro
      logout()
      // Lançar erro para ser tratado no componente da view
      const errorMessage = error.response?.data?.message || 'E-mail ou senha inválidos.'
      throw new Error(errorMessage)
    }
  }

  async function register(data) {
    try {
      // Mapeia o payload do formulário para o esperado pela API
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        business_name: data.businessName
      }

      // O endpoint de registro também espera JSON, então enviamos o payload diretamente.
      // O apiClient já está configurado com 'Content-Type': 'application/json'.
      const response = await apiClient.post('/auth/register-owner', payload)
      const { token } = response.data

      // Após o registro, a API provavelmente retorna o token e os dados do usuário
      // Se a API de registro também só retorna o token, decodificamos ele.
      // Se ela retorna o usuário, usamos: const { token, user } = response.data
      const user = jwtDecode(token)

      // RF-02: Armazenar token e dados do usuário após registro
      localStorage.setItem('evalli_token', token)
      localStorage.setItem('evalli_user', JSON.stringify(user))

      // Atualizar o header padrão do apiClient para futuras requisições
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`

      // Atualizar o estado global
      state.user = user
      state.isAuthenticated = true

      return { success: true }
    } catch (error) {
      // RF-03: Tratar erros da API
      const errorMessage = error.response?.data?.message || 'Não foi possível criar a conta.'
      throw new Error(errorMessage)
    }
  }

  function logout() {
    localStorage.removeItem('evalli_token')
    localStorage.removeItem('evalli_user')
    state.user = null
    state.isAuthenticated = false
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
