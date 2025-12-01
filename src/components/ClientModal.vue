<script setup>
import { ref, watch, computed } from 'vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { User, Phone, Mail, Calendar, FileText, Tag, Plus } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
  editingClient: Object
})

const emit = defineEmits(['update:show'])

const toast = useToast()
const { addClient, updateClient } = useData()

const form = ref({
  name: '',
  phone: '',
  email: '',
  birthday: '',
  notes: '',
  tags: []
})

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

const tagOptions = ref([
  { label: 'VIP', value: 'VIP' },
  { label: 'Recorrente', value: 'Recorrente' },
  { label: 'Nova', value: 'Nova' },
  { label: 'Sensível', value: 'Sensível' },
  { label: 'Alérgico', value: 'Alérgico' }
])

const newTag = ref('')

function addNewTag() {
  if (!newTag.value.trim()) return
  
  const tagValue = newTag.value.trim()
  
  // Check if already exists (case insensitive)
  if (!tagOptions.value.find(t => t.value.toLowerCase() === tagValue.toLowerCase())) {
    tagOptions.value.unshift({ label: tagValue, value: tagValue })
    form.value.tags.push(tagValue)
    toast.success('Tag criada!')
  } else {
    // If exists but not selected, select it
    if (!form.value.tags.includes(tagValue)) {
      form.value.tags.push(tagValue)
    }
  }
  newTag.value = ''
}

// Initialize form when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    if (props.editingClient) {
      form.value = {
        name: props.editingClient.name || '',
        phone: props.editingClient.phone || '',
        email: props.editingClient.email || '',
        birthday: props.editingClient.birthday || '',
        notes: props.editingClient.notes || '',
        tags: props.editingClient.tags || []
      }
      // Ensure existing tags are in options
      if (props.editingClient.tags) {
        props.editingClient.tags.forEach(tag => {
          if (!tagOptions.value.find(t => t.value === tag)) {
            tagOptions.value.push({ label: tag, value: tag })
          }
        })
      }
    } else {
      form.value = {
        name: '',
        phone: '',
        email: '',
        birthday: '',
        notes: '',
        tags: []
      }
    }
  }
})

// Submit form
function handleSubmit() {
  if (!form.value.name) {
    toast.error('Nome é obrigatório')
    return
  }
  if (!form.value.phone) {
    toast.error('Telefone é obrigatório')
    return
  }

  if (props.editingClient) {
    updateClient(props.editingClient.id, form.value)
    toast.success('Cliente atualizado!')
  } else {
    addClient(form.value)
    toast.success('Cliente cadastrado com sucesso!')
  }

  visible.value = false
}
</script>

<template>
  <Dialog 
    v-model:visible="visible" 
    modal 
    :header="editingClient ? 'Editar Cliente' : 'Novo Cliente'"
    class="max-w-[95vw] w-full sm:max-w-[480px] m-4"
    :pt="{
      root: { class: 'rounded-2xl overflow-hidden' },
      header: { class: 'bg-white border-b border-soft-gray px-6 py-4' },
      content: { class: 'p-0' },
      headerTitle: { class: 'font-display text-xl font-bold text-jade' }
    }"
  >
    <form @submit.prevent="handleSubmit" class="p-6 space-y-5">
      <!-- Name -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <User class="w-4 h-4 inline mr-1" />
          Nome completo *
        </label>
        <input
          v-model="form.name"
          type="text"
          placeholder="Nome do cliente"
          class="input-field"
        />
      </div>

      <!-- Phone -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <Phone class="w-4 h-4 inline mr-1" />
          WhatsApp *
        </label>
        <input
          v-model="form.phone"
          type="tel"
          placeholder="(11) 99999-9999"
          class="input-field"
        />
      </div>

      <!-- Email -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <Mail class="w-4 h-4 inline mr-1" />
          E-mail
        </label>
        <input
          v-model="form.email"
          type="email"
          placeholder="cliente@email.com"
          class="input-field"
        />
      </div>

      <!-- Birthday -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <Calendar class="w-4 h-4 inline mr-1" />
          Data de nascimento
        </label>
        <input
          v-model="form.birthday"
          type="date"
          class="input-field"
        />
      </div>

      <!-- Tags -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <Tag class="w-4 h-4 inline mr-1" />
          Tags
        </label>
        <MultiSelect
          v-model="form.tags"
          :options="tagOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecione as tags"
          display="chip"
          class="w-full"
          :pt="{
            root: { class: 'w-full rounded-xl border-2 border-soft-gray bg-white hover:border-rose-muted focus:border-rose transition-all' },
            label: { class: 'p-3' },
            token: { class: 'bg-rose-pale text-rose' }
          }"
        >
          <template #footer>
            <div class="p-3 border-t border-gray-200">
              <div class="flex gap-2">
                <input 
                  v-model="newTag"
                  type="text"
                  placeholder="Nova tag..."
                  class="flex-1 px-3 py-2 text-sm border border-soft-gray rounded-lg focus:outline-none focus:border-rose"
                  @keydown.enter.prevent.stop="addNewTag"
                />
                <Button 
                  type="button"
                  size="small"
                  severity="secondary"
                  @click.stop="addNewTag"
                  :disabled="!newTag"
                  class="!p-2"
                >
                  <Plus class="w-4 h-4" />
                </Button>
              </div>
            </div>
          </template>
        </MultiSelect>
      </div>

      <!-- Notes -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <FileText class="w-4 h-4 inline mr-1" />
          Observações
        </label>
        <textarea
          v-model="form.notes"
          rows="3"
          placeholder="Preferências, alergias, informações importantes..."
          class="input-field resize-none"
        ></textarea>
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
          :label="editingClient ? 'Salvar' : 'Cadastrar'"
          icon="pi pi-check"
          class="flex-1"
        />
      </div>
    </form>
  </Dialog>
</template>
