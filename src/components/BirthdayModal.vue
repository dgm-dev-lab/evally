<script setup>
import { ref, watch, computed } from 'vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { Send, MessageCircle, Gift, Users } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean
})

const emit = defineEmits(['update:show'])

const toast = useToast()
const { birthdayClients, addCampaign } = useData()

const form = ref({
  message: '',
  autoSend: true
})

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

// Variables for customization
const variables = [
  { label: 'Nome do Cliente', code: '{nome}' },
]

const messageInput = ref(null)

function insertVariable(code) {
  if (!messageInput.value) return
  
  const textarea = messageInput.value
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const text = form.value.message
  
  form.value.message = text.substring(0, start) + code + text.substring(end)
  
  // Reset focus and cursor position
  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(start + code.length, start + code.length)
  }, 0)
}

// Initialize form
watch(() => props.show, (newVal) => {
  if (newVal) {
    form.value = {
      message: 'Olá {nome}! 🎂 Hoje é um dia muito especial e queremos parabenizá-la! Como presente, você ganha 20% OFF em qualquer serviço. Válido por 7 dias. Agende agora! 💕',
      autoSend: true
    }
  }
})

function handleSubmit() {
  if (!form.value.message) {
    toast.error('Escreva a mensagem para os aniversariantes')
    return
  }

  // In a real app, this would save the automation settings
  // For now, we'll simulate sending to current birthday clients
  addCampaign({
    name: `Aniversariantes do Mês (${new Date().toLocaleString('default', { month: 'long' })})`,
    type: 'birthday',
    message: form.value.message,
    status: 'active',
    targetCount: birthdayClients.value.length,
    sentCount: 0,
    scheduledDate: null
  })

  toast.success('Automação de aniversariantes configurada!')
  visible.value = false
}
</script>

<template>
  <Dialog 
    v-model:visible="visible" 
    modal 
    header="Mensagem de Aniversário"
    :style="{ width: '520px' }"
    :breakpoints="{ '960px': '75vw', '640px': '95vw' }"
    :pt="{
      root: { class: 'rounded-2xl overflow-hidden m-4' },
      header: { class: 'bg-white border-b border-soft-gray px-6 py-4' },
      content: { class: 'p-0' },
      headerTitle: { class: 'font-display text-xl font-bold text-jade' }
    }"
  >
    <form @submit.prevent="handleSubmit" class="p-6 space-y-5">
      <!-- Header Info -->
      <div class="bg-rose-50 rounded-xl p-4 flex items-start gap-3 border border-rose-100">
        <div class="p-2 bg-white rounded-lg text-rose-500 shadow-sm">
          <Gift class="w-5 h-5" />
        </div>
        <div>
          <h4 class="text-sm font-bold text-gray-900">Envio Automático</h4>
          <p class="text-xs text-gray-600 mt-1 leading-relaxed">
            Esta mensagem será enviada automaticamente para seus clientes na data do aniversário deles.
          </p>
        </div>
      </div>

      <!-- Message -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <MessageCircle class="w-4 h-4 inline mr-1" />
          Mensagem Personalizada
        </label>
        
        <div class="flex gap-2 mb-2 overflow-x-auto pb-1 no-scrollbar">
          <button 
            v-for="variable in variables" 
            :key="variable.code"
            type="button"
            @click="insertVariable(variable.code)"
            class="group flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-50 hover:bg-white border border-gray-200 hover:border-rose-200 rounded-lg shadow-sm transition-all duration-200 whitespace-nowrap"
          >
            <span class="text-xs font-bold text-rose-500">{{ variable.code }}</span>
            <span class="text-[10px] font-medium text-gray-500 group-hover:text-rose-700">{{ variable.label }}</span>
          </button>
        </div>

        <textarea
          ref="messageInput"
          v-model="form.message"
          rows="5"
          placeholder="Escreva sua mensagem de parabéns..."
          class="input-field resize-none"
        ></textarea>
      </div>

      <!-- Target Preview -->
      <div class="flex items-center justify-between pt-2 border-t border-gray-100">
        <div class="flex items-center gap-2 text-sm text-gray-500">
          <Users class="w-4 h-4" />
          <span>{{ birthdayClients.length }} aniversariantes este mês</span>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-2">
        <Button 
          type="button"
          label="Cancelar"
          outlined
          @click="visible = false"
          class="flex-1"
        />
        <Button 
          type="submit"
          label="Salvar Automação"
          icon="pi pi-check"
          class="flex-1"
        />
      </div>
    </form>
  </Dialog>
</template>
