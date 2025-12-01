<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth'
import { useToast } from '../stores/toast'
import { Eye, EyeOff, Mail, Lock, Sparkles } from 'lucide-vue-next'

const router = useRouter()
const { login } = useAuth()
const toast = useToast()

const email = ref('pro@beauty.com')
const password = ref('123456')
const showPassword = ref(false)
const isLoading = ref(false)

async function handleSubmit() {
  if (!email.value || !password.value) {
    toast.error('Por favor, preencha todos os campos')
    return
  }

  isLoading.value = true
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800))
  
  const result = login(email.value, password.value)
  
  if (result.success) {
    toast.success('Bem-vinda de volta! ✨')
    router.push('/agenda')
  } else {
    toast.error(result.message)
  }
  
  isLoading.value = false
}

function loginWithGoogle() {
  toast.info('Integrando com Google... Em breve!')
}
</script>

<template>
  <div class="min-h-screen flex">
    <!-- Left Panel - Decorative -->
    <div class="hidden lg:flex lg:w-1/2 bg-jade relative overflow-hidden">
      <!-- Decorative elements -->
      <div class="absolute inset-0 bg-pattern-dots opacity-5"></div>
      
      <!-- Gradient orbs -->
      <div class="absolute top-1/4 -left-20 w-96 h-96 bg-rose/20 rounded-full blur-3xl"></div>
      <div class="absolute bottom-1/4 -right-20 w-80 h-80 bg-rose-light/20 rounded-full blur-3xl"></div>
      
      <!-- Content -->
      <div class="relative z-10 flex flex-col justify-center px-16 text-white">
        <div class="mb-12">
          <div class="flex items-center gap-3 mb-8">
            <div class="w-12 h-12 bg-rose rounded-xl flex items-center justify-center">
              <Sparkles class="w-7 h-7 text-white" />
            </div>
            <span class="font-display text-3xl font-semibold tracking-tight">Evalli</span>
          </div>
          
          <h1 class="font-display text-5xl font-bold leading-tight mb-6">
            Sua gestão de<br/>
            <span class="text-rose-muted">beleza</span> simplificada
          </h1>
          
          <p class="text-white/70 text-lg leading-relaxed max-w-md">
            Controle agendamentos, clientes e finanças em um único lugar. 
            Feito para profissionais que querem crescer.
          </p>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-3 gap-8 border-t border-white/10 pt-8">
          <div>
            <p class="text-3xl font-display font-bold text-rose-muted">+2.500</p>
            <p class="text-white/60 text-sm">Profissionais</p>
          </div>
          <div>
            <p class="text-3xl font-display font-bold text-rose-muted">98%</p>
            <p class="text-white/60 text-sm">Satisfação</p>
          </div>
          <div>
            <p class="text-3xl font-display font-bold text-rose-muted">+50k</p>
            <p class="text-white/60 text-sm">Agendamentos/mês</p>
          </div>
        </div>
      </div>

      <!-- Decorative flowers/shapes -->
      <svg class="absolute bottom-0 right-0 w-64 h-64 text-rose/10" viewBox="0 0 200 200" fill="currentColor">
        <circle cx="100" cy="100" r="80" />
        <circle cx="150" cy="50" r="40" />
        <circle cx="50" cy="150" r="30" />
      </svg>
    </div>

    <!-- Right Panel - Login Form -->
    <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-cream">
      <div class="w-full max-w-md animate-fade-in">
        <!-- Mobile logo -->
        <div class="lg:hidden flex items-center gap-3 mb-10 justify-center">
          <div class="w-10 h-10 bg-rose rounded-xl flex items-center justify-center">
            <Sparkles class="w-6 h-6 text-white" />
          </div>
          <span class="font-display text-2xl font-semibold text-jade">Evalli</span>
        </div>

        <div class="text-center lg:text-left mb-10">
          <h2 class="font-display text-3xl font-bold text-jade mb-2">
            Bem-vinda de volta
          </h2>
          <p class="text-jade/60">
            Entre na sua conta para continuar
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-5">
          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">E-mail</label>
            <div class="relative">
              <Mail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="email"
                type="email"
                placeholder="seu@email.com"
                class="input-field pl-12"
              />
            </div>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">Senha</label>
            <div class="relative">
              <Lock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                class="input-field pl-12 pr-12"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-4 top-1/2 -translate-y-1/2 text-jade/40 hover:text-jade transition-colors"
              >
                <EyeOff v-if="showPassword" class="w-5 h-5" />
                <Eye v-else class="w-5 h-5" />
              </button>
            </div>
          </div>

          <!-- Remember & Forgot -->
          <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" class="w-4 h-4 rounded border-soft-gray text-rose focus:ring-rose" checked />
              <span class="text-sm text-jade/70">Lembrar de mim</span>
            </label>
            <router-link 
              to="/forgot-password" 
              class="text-sm text-rose hover:text-rose-light transition-colors"
            >
              Esqueceu a senha?
            </router-link>
          </div>

          <!-- Submit -->
          <Button 
            type="submit"
            :label="isLoading ? 'Entrando...' : 'Entrar'"
            :icon="isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-sign-in'"
            :disabled="isLoading"
            size="large"
          />
        </form>

        <!-- Divider -->
        <div class="flex items-center gap-4 my-8">
          <div class="flex-1 h-px bg-soft-gray"></div>
          <span class="text-sm text-jade/50">ou continue com</span>
          <div class="flex-1 h-px bg-soft-gray"></div>
        </div>

        <!-- Social Login -->
        <Button 
          @click="loginWithGoogle"
          label="Continuar com Google"
          icon="pi pi-google"
          outlined
          size="large"
        />

        <!-- Sign up link -->
        <p class="text-center mt-8 text-jade/60">
          Ainda não tem uma conta?
          <router-link to="/register" class="text-rose font-medium hover:text-rose-light transition-colors">
            Criar conta grátis
          </router-link>
        </p>

        <!-- Demo credentials -->
        <div class="mt-8 p-4 bg-rose-pale/50 rounded-xl border border-rose-muted/30">
          <p class="text-sm text-jade/70 text-center">
            <span class="font-medium">Demo:</span> pro@beauty.com / 123456
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

