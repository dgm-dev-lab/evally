<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from '../stores/toast'
import { Mail, Sparkles, ArrowLeft, CheckCircle } from 'lucide-vue-next'

const router = useRouter()
const toast = useToast()

const email = ref('')
const isLoading = ref(false)
const emailSent = ref(false)

async function handleSubmit() {
  if (!email.value) {
    toast.error('Por favor, insira seu e-mail')
    return
  }

  isLoading.value = true
  
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  emailSent.value = true
  toast.success('E-mail de recuperação enviado!')
  
  isLoading.value = false
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-8 bg-cream">
    <!-- Decorative background -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-0 right-0 w-96 h-96 bg-rose-muted/20 rounded-full blur-3xl"></div>
      <div class="absolute bottom-0 left-0 w-80 h-80 bg-rose/10 rounded-full blur-3xl"></div>
    </div>

    <div class="w-full max-w-md relative z-10 animate-fade-in">
      <!-- Logo -->
      <div class="flex items-center gap-3 mb-10 justify-center">
        <div class="w-12 h-12 bg-rose rounded-xl flex items-center justify-center">
          <Sparkles class="w-7 h-7 text-white" />
        </div>
        <span class="font-display text-2xl font-semibold text-jade">Evalli</span>
      </div>

      <!-- Card -->
      <div class="bg-white rounded-2xl shadow-soft p-8">
        <!-- Back button -->
        <router-link 
          to="/login" 
          class="inline-flex items-center gap-2 text-jade/60 hover:text-jade mb-6 transition-colors"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Voltar para login</span>
        </router-link>

        <!-- Success State -->
        <div v-if="emailSent" class="text-center py-8">
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle class="w-8 h-8 text-green-600" />
          </div>
          <h2 class="font-display text-2xl font-bold text-jade mb-3">
            E-mail enviado!
          </h2>
          <p class="text-jade/60 mb-6">
            Verifique sua caixa de entrada e siga as instruções para redefinir sua senha.
          </p>
          <Button 
            label="Enviar novamente"
            text
            @click="emailSent = false"
          />
        </div>

        <!-- Form State -->
        <div v-else>
          <div class="mb-8">
            <h2 class="font-display text-2xl font-bold text-jade mb-2">
              Esqueceu sua senha?
            </h2>
            <p class="text-jade/60">
              Não se preocupe! Digite seu e-mail e enviaremos um link para redefinir sua senha.
            </p>
          </div>

          <form @submit.prevent="handleSubmit" class="space-y-5">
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

            <Button 
              type="submit"
              :label="isLoading ? 'Enviando...' : 'Enviar link de recuperação'"
              :icon="isLoading ? 'pi pi-spin pi-spinner' : 'pi pi-send'"
              :disabled="isLoading"
              size="large"
            />
          </form>
        </div>
      </div>

      <!-- Login link -->
      <p class="text-center mt-6 text-jade/60">
        Lembrou a senha?
        <router-link to="/login" class="text-rose font-medium hover:text-rose-light transition-colors">
          Fazer login
        </router-link>
      </p>
    </div>
  </div>
</template>

