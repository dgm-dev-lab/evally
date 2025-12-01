<script setup>
import { ref, watch, computed } from 'vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { Send, MessageCircle, Gift, UserX, Tag, Users } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
  campaignType: String
})

const emit = defineEmits(['update:show'])

const toast = useToast()
const { birthdayClients, inactiveClients, clients, addCampaign } = useData()

const form = ref({
  name: '',
  type: 'promotion',
  message: '',
  tagFilter: [],
  scheduledDate: '',
  sendNow: true
})

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

// Available tags
const availableTags = computed(() => {
  const tags = new Set()
  clients.value.forEach(client => {
    if (client.tags) {
      client.tags.forEach(tag => tags.add(tag))
    }
  })
  return Array.from(tags)
})

// Campaign type options
const campaignTypes = [
  { value: 'general', label: 'Geral (Todos)', icon: Users, color: 'blue' },
  { value: 'promotion', label: 'Campanha Filtrada', icon: Tag, color: 'rose-light' }
]

// Get target clients based on type
const targetClients = computed(() => {
  let target = clients.value
  
  // Apply tag filter if selected
  if (form.value.tagFilter && form.value.tagFilter.length > 0) {
    target = target.filter(c => 
      c.tags && c.tags.some(tag => form.value.tagFilter.includes(tag))
    )
  }
  
  return target
})

// Message templates
const templates = {
  general: 'Olá {nome}! Temos novidades especiais para você no nosso espaço. Venha conferir! ✨',
  promotion: 'Olá {nome}! Temos novidades exclusivas para você! [Descreva sua campanha aqui]. Entre em contato para saber mais. ✨'
}

// Available variables for message customization
const variables = [
  { label: 'Nome do Cliente', code: '{nome}' },
  { label: 'Horário do Agendamento', code: '{horario}' }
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

// Initialize form when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    const type = props.campaignType || 'general'
    const today = new Date().toISOString().split('T')[0]
    
    form.value = {
      name: '',
      type,
      tagFilter: [],
      message: templates[type] || templates.general,
      scheduledDate: today,
      sendNow: true
    }
  }
})

// Update message template when type changes
watch(() => form.value.type, (newType) => {
  if (!form.value.message || Object.values(templates).includes(form.value.message)) {
     form.value.message = templates[newType] || templates.general
  }
})

// Submit form
function handleSubmit() {
  if (!form.value.name) {
    toast.error('Dê um nome para a campanha')
    return
  }
  if (!form.value.message) {
    toast.error('Escreva a mensagem da campanha')
    return
  }

  addCampaign({
    name: form.value.name,
    type: form.value.type,
    message: form.value.message,
    status: form.value.sendNow ? 'active' : 'scheduled',
    targetCount: targetClients.value.length,
    scheduledDate: form.value.sendNow ? null : form.value.scheduledDate
  })

  if (form.value.sendNow) {
    toast.success(`Enviando campanha para ${targetClients.value.length} clientes...`)
  } else {
    toast.success('Campanha agendada com sucesso!')
  }

  visible.value = false
}
</script>

<template>
  <Dialog 
    v-model:visible="visible" 
    modal 
    header="Nova Campanha"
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
      <!-- Campaign name -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          Nome da campanha
        </label>
        <input
          v-model="form.name"
          type="text"
          placeholder="Ex: Promoção de Novembro"
          class="input-field"
        />
      </div>

      <!-- Campaign type -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          Tipo de campanha
        </label>
        <div class="bg-gray-50 p-1 rounded-xl flex gap-1">
          <button
            v-for="type in campaignTypes"
            :key="type.value"
            type="button"
            @click="form.type = type.value"
            :class="[
              'flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2',
              form.type === type.value 
                ? 'bg-white text-rose shadow-sm' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            ]"
          >
            <component :is="type.icon" class="w-4 h-4" />
            {{ type.label }}
          </button>
        </div>
      </div>

      <!-- Tag Filter (Optional) -->
      <div v-if="form.type === 'promotion'">
        <label class="block text-sm font-medium text-jade mb-2">
           Filtrar por Tag (Opcional)
        </label>
        <Select 
          v-model="form.tagFilter" 
          :options="availableTags" 
          placeholder="Todas as tags" 
          class="w-full"
          showClear
        />
        <p class="text-xs text-jade/50 mt-1">Selecione uma tag para enviar apenas para um grupo específico.</p>
      </div>

      <!-- Target preview -->
      <div class="p-4 bg-warm-gray rounded-xl">
        <div class="flex items-center justify-between">
          <span class="text-sm text-jade/60">Destinatários:</span>
          <span class="font-semibold text-jade">{{ targetClients.length }} clientes</span>
        </div>
        <div class="flex -space-x-2 mt-2">
          <div 
            v-for="(client, i) in targetClients.slice(0, 5)" 
            :key="client.id"
            class="w-8 h-8 rounded-full bg-rose-muted border-2 border-white flex items-center justify-center text-xs font-semibold text-rose"
            :title="client.name"
          >
            {{ client.name.charAt(0) }}
          </div>
          <div 
            v-if="targetClients.length > 5"
            class="w-8 h-8 rounded-full bg-jade border-2 border-white flex items-center justify-center text-xs font-semibold text-white"
          >
            +{{ targetClients.length - 5 }}
          </div>
        </div>
      </div>

      <!-- Message -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <MessageCircle class="w-4 h-4 inline mr-1" />
          Mensagem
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
          placeholder="Escreva sua mensagem..."
          class="input-field resize-none"
        ></textarea>
        
        <p class="text-xs text-jade/50 mt-1">
          Clique nas variáveis acima para personalizar a mensagem
        </p>
      </div>

      <!-- Send options -->
      <div class="space-y-3">
        <label class="flex items-center gap-3 p-3 rounded-xl border border-soft-gray cursor-pointer hover:bg-warm-gray/50 transition-colors">
          <input 
            v-model="form.sendNow"
            type="radio"
            :value="true"
            class="w-4 h-4 text-rose focus:ring-rose"
          />
          <div>
            <p class="font-medium text-jade">Enviar agora</p>
            <p class="text-xs text-jade/50">A campanha será enviada imediatamente</p>
          </div>
        </label>
        
        <label class="flex items-center gap-3 p-3 rounded-xl border border-soft-gray cursor-pointer hover:bg-warm-gray/50 transition-colors">
          <input 
            v-model="form.sendNow"
            type="radio"
            :value="false"
            class="w-4 h-4 text-rose focus:ring-rose"
          />
          <div class="flex-1">
            <p class="font-medium text-jade">Agendar envio</p>
            <input
              v-if="!form.sendNow"
              v-model="form.scheduledDate"
              type="date"
              class="mt-2 input-field py-2 text-sm"
              @click.stop
            />
          </div>
        </label>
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
          :label="form.sendNow ? 'Enviar Agora' : 'Agendar'"
          icon="pi pi-send"
          class="flex-1"
        />
      </div>
    </form>
  </Dialog>
</template>
