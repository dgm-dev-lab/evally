<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth'
import { useToast } from '../stores/toast'
import { Eye, EyeOff, Mail, Lock, User, Phone, Building, Sparkles, ArrowLeft } from 'lucide-vue-next'

const router = useRouter()
const { register } = useAuth()
const toast = useToast()

const form = ref({
  name: '',
  email: '',
  phone: '',
  businessName: '',
  password: '',
  confirmPassword: ''
})
const showPassword = ref(false)
const isLoading = ref(false)
const acceptTerms = ref(false)

async function handleSubmit() {
  if (!form.value.name || !form.value.email || !form.value.password) {
    toast.error('Por favor, preencha os campos obrigatórios')
    return
  }

  if (form.value.password !== form.value.confirmPassword) {
    toast.error('As senhas não coincidem')
    return
  }

  if (form.value.password.length < 6) {
    toast.error('A senha deve ter pelo menos 6 caracteres')
    return
  }

  if (!acceptTerms.value) {
    toast.error('Você precisa aceitar os termos de uso')
    return
  }

  isLoading.value = true
  
  try {
    const result = await register(form.value)
    
    if (result.success) {
      toast.success('Conta criada com sucesso! 🎉')
      router.push('/agenda')
    }
  } catch (error) {
    // Exibe o erro vindo da API (ex: "E-mail já cadastrado")
    toast.error(error.message)
  }
  
  isLoading.value = false
}
</script>

<template>
  <div class="min-h-screen flex">
    <!-- Left Panel - Decorative -->
    <div class="hidden lg:flex lg:w-1/2 bg-jade relative overflow-hidden">
      <div class="absolute inset-0 bg-pattern-dots opacity-5"></div>
      
      <div class="absolute top-1/3 -left-20 w-96 h-96 bg-rose/20 rounded-full blur-3xl"></div>
      <div class="absolute bottom-1/3 -right-20 w-80 h-80 bg-rose-light/20 rounded-full blur-3xl"></div>
      
      <div class="relative z-10 flex flex-col justify-center px-16 text-white">
        <div class="mb-12">
          <div class="flex items-center gap-3 mb-8">
            <div class="w-12 h-12 bg-rose rounded-xl flex items-center justify-center">
              <Sparkles class="w-7 h-7 text-white" />
            </div>
            <span class="font-display text-3xl font-semibold tracking-tight">Evalli</span>
          </div>
          
          <h1 class="font-display text-5xl font-bold leading-tight mb-6">
            Comece sua<br/>
            jornada <span class="text-rose-muted">grátis</span>
          </h1>
          
          <p class="text-white/70 text-lg leading-relaxed max-w-md">
            14 dias grátis para testar todas as funcionalidades. 
            Sem compromisso, cancele quando quiser.
          </p>
        </div>

        <!-- Features -->
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-rose/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-rose-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span class="text-white/80">Agenda inteligente</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-rose/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-rose-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span class="text-white/80">Controle financeiro completo</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-rose/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-rose-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span class="text-white/80">Marketing automatizado</span>
          </div>
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-rose/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-rose-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span class="text-white/80">Relatórios detalhados</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Panel - Register Form -->
    <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-cream overflow-y-auto">
      <div class="w-full max-w-md animate-fade-in py-8">
        <!-- Back button -->
        <router-link 
          to="/login" 
          class="inline-flex items-center gap-2 text-jade/60 hover:text-jade mb-6 transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Voltar para login</span>
        </router-link>

        <!-- Mobile logo -->
        <div class="lg:hidden flex items-center gap-3 mb-8 justify-center">
          <div class="w-10 h-10 bg-rose rounded-xl flex items-center justify-center">
            <Sparkles class="w-6 h-6 text-white" />
          </div>
          <span class="font-display text-2xl font-semibold text-jade">Evalli</span>
        </div>

        <div class="mb-8">
          <h2 class="font-display text-3xl font-bold text-jade mb-2">
            Criar sua conta
          </h2>
          <p class="text-jade/60">
            Preencha seus dados para começar
          </p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">Nome completo *</label>
            <div class="relative">
              <User class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="form.name"
                type="text"
                placeholder="Seu nome"
                class="input-field pl-12"
              />
            </div>
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">E-mail *</label>
            <div class="relative">
              <Mail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="form.email"
                type="email"
                placeholder="seu@email.com"
                class="input-field pl-12"
              />
            </div>
          </div>

          <!-- Phone -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">WhatsApp</label>
            <div class="relative">
              <Phone class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="form.phone"
                type="tel"
                placeholder="(11) 99999-9999"
                class="input-field pl-12"
              />
            </div>
          </div>

          <!-- Business Name -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">Nome do seu negócio</label>
            <div class="relative">
              <Building class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="form.businessName"
                type="text"
                placeholder="Ex: Studio Maria"
                class="input-field pl-12"
              />
            </div>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">Senha *</label>
            <div class="relative">
              <Lock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Mínimo 6 caracteres"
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

          <!-- Confirm Password -->
          <div>
            <label class="block text-sm font-medium text-jade mb-2">Confirmar senha *</label>
            <div class="relative">
              <Lock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
              <input
                v-model="form.confirmPassword"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Repita a senha"
                class="input-field pl-12"
              />
            </div>
          </div>

          <!-- Terms -->
          <label class="flex items-start gap-3 cursor-pointer pt-2">
            <input 
              v-model="acceptTerms"
              type="checkbox" 
              class="w-4 h-4 mt-0.5 rounded border-soft-gray text-rose focus:ring-rose" 
            />
            <span class="text-sm text-jade/70">
              Eu concordo com os 
              <a href="#" class="text-rose hover:underline">Termos de Uso</a> 
              e 
              <a href="#" class="text-rose hover:underline">Política de Privacidade</a>
            </span>
          </label>

          <!-- Submit -->
          <Button 
            type="submit"
            :label="isLoading ? 'Criando conta...' : 'Criar minha conta'"
            :icon="isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-user-plus'"
            :disabled="isLoading"
            size="large"
          />
        </form>

        <!-- Login link -->
        <p class="text-center mt-6 text-jade/60">
          Já tem uma conta?
          <router-link to="/login" class="text-rose font-medium hover:text-rose-light transition-colors">
            Fazer login
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>
