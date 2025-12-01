<script setup>
import { ref, watch, computed } from 'vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { Calendar, Clock, User, Scissors, MessageCircle } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
  selectedDate: String,
  selectedTime: String,
  editingAppointment: Object
})

const emit = defineEmits(['update:show'])

const toast = useToast()
const { clients, services, addAppointment, updateAppointment } = useData()

const form = ref({
  clientId: null,
  serviceId: null,
  date: '',
  time: '',
  notes: ''
})

const sendWhatsApp = ref(true)

// Computed visibility for v-model
const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

// Options for selects
const clientOptions = computed(() => 
  clients.value.map(c => ({
    label: c.name,
    value: c.id,
    phone: c.phone
  }))
)

const serviceOptions = computed(() => 
  services.value.map(s => ({
    label: `${s.name} - R$ ${s.price.toFixed(2)} (${s.duration} min)`,
    value: s.id,
    price: s.price,
    duration: s.duration
  }))
)

// Time slots
const timeOptions = []
for (let hour = 7; hour <= 21; hour++) {
  timeOptions.push({ label: `${hour.toString().padStart(2, '0')}:00`, value: `${hour.toString().padStart(2, '0')}:00` })
  if (hour < 21) {
    timeOptions.push({ label: `${hour.toString().padStart(2, '0')}:30`, value: `${hour.toString().padStart(2, '0')}:30` })
  }
}

// Initialize form when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    if (props.editingAppointment) {
      form.value = {
        clientId: props.editingAppointment.clientId,
        serviceId: props.editingAppointment.serviceId,
        date: props.editingAppointment.date,
        time: props.editingAppointment.time,
        notes: props.editingAppointment.notes || ''
      }
    } else {
      form.value = {
        clientId: null,
        serviceId: null,
        date: props.selectedDate || '',
        time: props.selectedTime || '',
        notes: ''
      }
    }
  }
})

// Selected service details
const selectedService = computed(() => {
  return services.value.find(s => s.id === form.value.serviceId)
})

// Submit form
function handleSubmit() {
  if (!form.value.clientId) {
    toast.error('Selecione um cliente')
    return
  }
  if (!form.value.serviceId) {
    toast.error('Selecione um serviço')
    return
  }
  if (!form.value.date) {
    toast.error('Selecione uma data')
    return
  }
  if (!form.value.time) {
    toast.error('Selecione um horário')
    return
  }

  if (props.editingAppointment) {
    updateAppointment(props.editingAppointment.id, form.value)
    toast.success('Agendamento atualizado!')
  } else {
    addAppointment(form.value)
    toast.success('Agendamento criado com sucesso!')
    
    if (sendWhatsApp.value) {
      toast.info('Abrindo WhatsApp para confirmação...')
    }
  }

  visible.value = false
}
</script>

<template>
  <Dialog 
    v-model:visible="visible" 
    modal 
    :header="editingAppointment ? 'Editar Agendamento' : 'Novo Agendamento'"
    :style="{ width: '480px' }"
    :pt="{
      root: { class: 'rounded-2xl overflow-hidden' },
      header: { class: 'bg-white border-b border-soft-gray px-6 py-4' },
      content: { class: 'p-0' },
      headerTitle: { class: 'font-display text-xl font-bold text-jade' }
    }"
  >
    <form @submit.prevent="handleSubmit" class="p-6 space-y-5">
      <!-- Client selection -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <User class="w-4 h-4 inline mr-1" />
          Cliente
        </label>
        <Select
          v-model="form.clientId"
          :options="clientOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecione um cliente"
          filter
          filterPlaceholder="Buscar cliente..."
          class="w-full"
        >
          <template #option="{ option }">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-rose-muted flex items-center justify-center shrink-0">
                <span class="text-rose text-sm font-semibold">{{ option.label.charAt(0) }}</span>
              </div>
              <div>
                <p class="font-medium">{{ option.label }}</p>
                <p class="text-xs text-jade/50">{{ option.phone }}</p>
              </div>
            </div>
          </template>
        </Select>
      </div>

      <!-- Service selection -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <Scissors class="w-4 h-4 inline mr-1" />
          Serviço
        </label>
        <Select
          v-model="form.serviceId"
          :options="serviceOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecione um serviço"
          filter
          filterPlaceholder="Buscar serviço..."
          class="w-full"
        />
        
        <!-- Service preview -->
        <div 
          v-if="selectedService"
          class="mt-3 p-3 bg-rose-pale rounded-xl text-sm"
        >
          <div class="flex justify-between">
            <span class="text-jade/60">Duração:</span>
            <span class="font-medium text-jade">{{ selectedService.duration }} minutos</span>
          </div>
          <div class="flex justify-between mt-1">
            <span class="text-jade/60">Valor:</span>
            <span class="font-semibold text-rose">R$ {{ selectedService.price.toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <!-- Date and Time -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-jade mb-2">
            <Calendar class="w-4 h-4 inline mr-1" />
            Data
          </label>
          <input
            v-model="form.date"
            type="date"
            class="input-field"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-jade mb-2">
            <Clock class="w-4 h-4 inline mr-1" />
            Horário
          </label>
          <Select
            v-model="form.time"
            :options="timeOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecione"
            class="w-full"
          />
        </div>
      </div>

      <!-- Notes -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          Observações (opcional)
        </label>
        <textarea
          v-model="form.notes"
          rows="3"
          placeholder="Alguma observação sobre o atendimento..."
          class="input-field resize-none"
        ></textarea>
      </div>

      <!-- WhatsApp confirmation -->
      <label v-if="!editingAppointment" class="flex items-center gap-3 p-3 bg-green-50 rounded-xl cursor-pointer hover:bg-green-100 transition-colors">
        <input 
          v-model="sendWhatsApp"
          type="checkbox" 
          class="w-5 h-5 rounded border-green-300 text-green-600 focus:ring-green-500"
        />
        <div class="flex items-center gap-2">
          <MessageCircle class="w-5 h-5 text-green-600" />
          <span class="text-sm text-jade">Enviar confirmação via WhatsApp</span>
        </div>
      </label>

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
          :label="editingAppointment ? 'Salvar' : 'Agendar'"
          icon="pi pi-check"
          class="flex-1"
        />
      </div>
    </form>
  </Dialog>
</template>
