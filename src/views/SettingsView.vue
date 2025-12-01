<script setup>
import { ref } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import { useAuth } from '../stores/auth'
import { useToast } from '../stores/toast'
import { 
  User,
  Camera,
  Lock,
  Mail,
  Phone,
  Building,
  MessageCircle
} from 'lucide-vue-next'

const toast = useToast()
const { user, updateUser } = useAuth()
const isWhatsappConnected = ref(false)

// User form
const userForm = ref({
  name: user.value?.name || '',
  email: user.value?.email || '',
  phone: user.value?.phone || '',
  businessName: user.value?.businessName || ''
})

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// Save user data
function saveUserData() {
  updateUser(userForm.value)
  toast.success('Dados atualizados com sucesso!')
}

// Change password
function changePassword() {
  if (!passwordForm.value.currentPassword) {
    toast.error('Digite sua senha atual')
    return
  }
  if (passwordForm.value.newPassword.length < 6) {
    toast.error('A nova senha deve ter pelo menos 6 caracteres')
    return
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    toast.error('As senhas não coincidem')
    return
  }

  toast.success('Senha alterada com sucesso!')
  passwordForm.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
}

// Connect WhatsApp
function connectWhatsapp() {
  isWhatsappConnected.value = !isWhatsappConnected.value
  if (isWhatsappConnected.value) {
    toast.success('WhatsApp conectado com sucesso!')
  } else {
    toast.info('WhatsApp desconectado')
  }
}
</script>

<template>
  <AppLayout>
    <div class="space-y-6 animate-fade-in">
      <!-- Grid Layout for Profile and Integration -->
      <div class="grid lg:grid-cols-3 gap-6">
        <!-- Profile section (2/3 width) -->
        <div class="lg:col-span-2 bg-white rounded-2xl shadow-soft overflow-hidden flex flex-col">
          <div class="p-6 border-b border-soft-gray">
            <h3 class="font-display text-lg font-semibold text-jade">Dados Pessoais</h3>
          </div>

          <div class="p-6 flex-1">
            <!-- Avatar -->
            <div class="flex items-center gap-6 mb-8">
              <div class="relative">
                <div class="w-24 h-24 rounded-full bg-rose-muted flex items-center justify-center">
                  <span class="text-rose font-display text-3xl font-bold">
                    {{ user?.name?.charAt(0) || 'U' }}
                  </span>
                </div>
                <button class="absolute bottom-0 right-0 w-8 h-8 bg-rose rounded-full flex items-center justify-center text-white shadow-md hover:bg-rose-light transition-colors">
                  <Camera class="w-4 h-4" />
                </button>
              </div>
              <div>
                <p class="font-display text-xl font-semibold text-jade">{{ user?.name }}</p>
                <p class="text-jade/50">{{ user?.email }}</p>
                <p class="text-xs text-jade/40 mt-1">ID: {{ user?.id }}</p>
              </div>
            </div>

            <!-- Form -->
            <div class="grid md:grid-cols-2 gap-5">
              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  <User class="w-4 h-4 inline mr-1" />
                  Nome completo
                </label>
                <input
                  v-model="userForm.name"
                  type="text"
                  class="input-field"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  <Mail class="w-4 h-4 inline mr-1" />
                  E-mail
                </label>
                <input
                  v-model="userForm.email"
                  type="email"
                  class="input-field"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  <Phone class="w-4 h-4 inline mr-1" />
                  Telefone
                </label>
                <input
                  v-model="userForm.phone"
                  type="tel"
                  class="input-field"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  <Building class="w-4 h-4 inline mr-1" />
                  Nome do negócio
                </label>
                <input
                  v-model="userForm.businessName"
                  type="text"
                  class="input-field"
                />
              </div>
            </div>

            <div class="mt-6">
               <Button 
                @click="saveUserData"
                label="Salvar Alterações"
                icon="pi pi-check"
              />
            </div>
          </div>
        </div>

        <!-- Integration section (1/3 width) -->
        <div class="lg:col-span-1 flex flex-col gap-6">
          <div class="bg-white rounded-2xl shadow-soft overflow-hidden flex-1 flex flex-col relative group border border-transparent hover:border-green-100 transition-all duration-300">
            
            <!-- Status Badge -->
            <div class="absolute top-4 right-4">
              <span 
                class="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider"
                :class="isWhatsappConnected 
                  ? 'bg-green-50 text-green-600 border-green-100' 
                  : 'bg-gray-50 text-gray-400 border-gray-100'"
              >
                <span class="w-1.5 h-1.5 rounded-full" :class="isWhatsappConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-300'"></span>
                {{ isWhatsappConnected ? 'Online' : 'Offline' }}
              </span>
            </div>

            <div class="p-8 flex flex-col items-center text-center flex-1 justify-center">
               <!-- Icon -->
               <div class="relative mb-5">
                 <div 
                    v-if="isWhatsappConnected"
                    class="absolute inset-0 bg-green-400 rounded-2xl opacity-20 animate-ping"
                 ></div>
                 <div 
                    class="w-20 h-20 rounded-2xl flex items-center justify-center shadow-sm transition-colors duration-300"
                    :class="isWhatsappConnected ? 'bg-green-500 text-white' : 'bg-gray-50 text-gray-400'"
                 >
                    <MessageCircle class="w-10 h-10" />
                  </div>
               </div>

                <h4 class="font-display text-xl font-bold text-jade mb-2">WhatsApp</h4>
                <p class="text-sm text-jade/60 mb-8 leading-relaxed px-4">
                  {{ isWhatsappConnected 
                    ? 'Sua conta está conectada e pronta para enviar mensagens.' 
                    : 'Conecte para enviar mensagens automáticas e lembretes aos seus clientes.' 
                  }}
                </p>
                
                <Button 
                  @click="connectWhatsapp"
                  :label="isWhatsappConnected ? 'Desconectar' : 'Conectar WhatsApp'"
                  :severity="isWhatsappConnected ? 'danger' : 'success'"
                  :outlined="isWhatsappConnected"
                  :icon="isWhatsappConnected ? 'pi pi-power-off' : 'pi pi-whatsapp'"
                  class="w-full !rounded-xl"
                />
            </div>
          </div>
        </div>
      </div>

      <!-- Password section -->
      <div class="bg-white rounded-2xl shadow-soft overflow-hidden">
          <div class="p-6 border-b border-soft-gray">
            <h3 class="font-display text-lg font-semibold text-jade">Alterar Senha</h3>
          </div>

          <div class="p-6">
            <div class="grid md:grid-cols-3 gap-5">
              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  <Lock class="w-4 h-4 inline mr-1" />
                  Senha atual
                </label>
                <input
                  v-model="passwordForm.currentPassword"
                  type="password"
                  class="input-field"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  Nova senha
                </label>
                <input
                  v-model="passwordForm.newPassword"
                  type="password"
                  class="input-field"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  Confirmar nova senha
                </label>
                <input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  class="input-field"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <Button 
              @click="changePassword"
              label="Alterar Senha"
              outlined
              icon="pi pi-lock"
              class="mt-6"
            />
          </div>
        </div>
    </div>
  </AppLayout>
</template>

