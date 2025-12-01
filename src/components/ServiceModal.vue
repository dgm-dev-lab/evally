<script setup>
import { ref, watch, computed } from 'vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { FileText, DollarSign, Clock, Tag, Check, Scissors, Plus, Minus, Image } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
  editingService: Object
})

const emit = defineEmits(['update:show'])

const toast = useToast()
const { addService, updateService } = useData()

const form = ref({
  name: '',
  price: null,
  cost: null,
  duration: 60,
  category: '',
  color: '#AA3737',
  image: ''
})

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

const categories = [
  { label: 'Cabelo', value: 'Cabelo' },
  { label: 'Unhas', value: 'Unhas' },
  { label: 'Estética', value: 'Estética' },
  { label: 'Outros', value: 'Outros' }
]

const colorPalette = [
  '#AA3737', // Rose
  '#D17070', // Rose Light
  '#F0B5B5', // Rose Pale
  '#0F1F17', // Jade
  '#4a6358', // Jade Light
  '#EAB308', // Amber
  '#3B82F6', // Blue
  '#A855F7', // Purple
  '#EC4899', // Pink
  '#64748B'  // Slate
]

const quickDurations = [30, 45, 60, 90, 120]

// Initialize form when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    if (props.editingService) {
      form.value = {
        name: props.editingService.name || '',
        price: props.editingService.price || null,
        cost: props.editingService.cost || null,
        duration: props.editingService.duration || 60,
        category: props.editingService.category || 'Outros',
        color: props.editingService.color || '#AA3737',
        image: props.editingService.image || ''
      }
    } else {
      form.value = {
        name: '',
        price: null,
        cost: null,
        duration: 60,
        category: 'Cabelo',
        color: '#AA3737',
        image: ''
      }
    }
  }
})

// Submit form
function handleSubmit() {
  if (!form.value.name) {
    toast.error('Nome do serviço é obrigatório')
    return
  }
  if (!form.value.price) {
    toast.error('Preço é obrigatório')
    return
  }
  if (!form.value.duration) {
    toast.error('Duração é obrigatória')
    return
  }

  const serviceData = {
    ...form.value,
    price: parseFloat(form.value.price),
    cost: form.value.cost ? parseFloat(form.value.cost) : 0,
    duration: parseInt(form.value.duration)
  }

  if (props.editingService) {
    updateService(props.editingService.id, serviceData)
    toast.success('Serviço atualizado!')
  } else {
    addService(serviceData)
    toast.success('Serviço criado com sucesso!')
  }

  visible.value = false
}
</script>

<template>
  <Dialog 
    v-model:visible="visible" 
    modal 
    class="p-0"
    :style="{ width: '500px' }"
    :breakpoints="{ '960px': '75vw', '640px': '95vw' }"
    :pt="{
      root: { class: 'rounded-2xl overflow-hidden shadow-2xl border-none m-4' },
      header: { class: 'bg-white px-8 py-6 border-b border-gray-100' },
      content: { class: 'p-0 bg-white' },
      mask: { class: 'backdrop-blur-sm bg-jade/20' }
    }"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-rose-pale flex items-center justify-center text-rose">
          <Scissors v-if="!editingService" class="w-5 h-5" />
          <FileText v-else class="w-5 h-5" />
        </div>
        <div>
          <h2 class="font-display text-xl font-bold text-jade leading-tight">
            {{ editingService ? 'Editar Serviço' : 'Novo Serviço' }}
          </h2>
          <p class="text-sm text-jade/50 font-medium">Preencha os detalhes do serviço</p>
        </div>
      </div>
    </template>

    <form @submit.prevent="handleSubmit">
      <div class="p-8 space-y-6">
        <!-- Name Input -->
        <div class="space-y-2">
          <label class="text-xs font-bold text-jade/60 uppercase tracking-wider ml-1">
            Nome do Serviço
          </label>
          <div class="relative">
            <input
              v-model="form.name"
              type="text"
              placeholder="Ex: Corte de Cabelo Completo"
              class="w-full pl-4 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-rose focus:ring-4 focus:ring-rose-100 transition-all outline-none font-medium text-jade placeholder:text-gray-400"
            />
          </div>
        </div>

        <!-- Category & Price Row -->
        <div class="grid grid-cols-2 gap-5">
          <div class="space-y-2">
            <label class="text-xs font-bold text-jade/60 uppercase tracking-wider ml-1">Categoria</label>
            <Select
              v-model="form.category"
              :options="categories"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecione"
              class="w-full"
              :pt="{
                root: { class: 'w-full bg-gray-50 border border-gray-200 rounded-xl hover:border-rose-muted focus:border-rose focus:ring-4 focus:ring-rose-100 transition-all' },
                label: { class: 'py-3 px-4 font-medium text-jade' }
              }"
            />
          </div>
          
          <div class="space-y-2">
            <label class="text-xs font-bold text-jade/60 uppercase tracking-wider ml-1">Preço</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">R$</span>
              <InputNumber 
                v-model="form.price" 
                mode="decimal" 
                :minFractionDigits="2"
                :maxFractionDigits="2"
                placeholder="0,00"
                class="w-full"
                :pt="{ 
                  input: { class: 'w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-rose focus:ring-4 focus:ring-rose-100 transition-all outline-none font-medium text-jade placeholder:text-gray-400' } 
                }"
              />
            </div>
          </div>
        </div>

        <!-- Duration Section -->
        <div class="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
          <div class="flex justify-between items-center">
            <label class="text-xs font-bold text-jade/60 uppercase tracking-wider flex items-center gap-2">
              <Clock class="w-3.5 h-3.5" />
              Duração Estimada
            </label>
            <span class="text-sm font-bold text-rose bg-rose-pale px-2 py-0.5 rounded-md">
              {{ form.duration }} min
            </span>
          </div>
          
          <!-- Quick Select Duration -->
          <div class="flex gap-2">
            <button 
              v-for="time in quickDurations" 
              :key="time"
              type="button"
              @click="form.duration = time"
              class="flex-1 py-2 text-xs font-medium rounded-lg transition-all border"
              :class="form.duration === time 
                ? 'bg-white text-rose shadow-sm border-rose-muted ring-1 ring-rose-muted' 
                : 'bg-gray-200/50 border-transparent text-gray-500 hover:bg-white hover:text-jade'"
            >
              {{ time }}m
            </button>
          </div>
          
          <!-- Custom Duration Input -->
          <div class="pt-2">
             <InputNumber 
                v-model="form.duration" 
                showButtons 
                buttonLayout="horizontal" 
                :step="5" 
                :min="5"
                suffix=" minutos"
                class="w-full"
                :pt="{
                  input: { class: 'text-center bg-white border-none text-jade font-bold w-full text-sm py-2 shadow-sm rounded-lg' },
                  incrementButton: { class: 'hidden' },
                  decrementButton: { class: 'hidden' },
                  group: { class: 'bg-transparent' }
                }"
             />
          </div>
        </div>

        <!-- Image URL -->
        <div class="space-y-2">
          <label class="text-xs font-bold text-jade/60 uppercase tracking-wider ml-1">
            Imagem do Serviço (URL)
          </label>
          <div class="relative">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Image class="w-4 h-4" />
            </span>
            <input
              v-model="form.image"
              type="text"
              placeholder="https://exemplo.com/imagem.jpg"
              class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-rose focus:ring-4 focus:ring-rose-100 transition-all outline-none font-medium text-jade placeholder:text-gray-400"
            />
          </div>
          <p class="text-[10px] text-gray-400 ml-1">Cole o link de uma imagem para exibir no catálogo.</p>
        </div>

        <!-- Color Selection -->
        <div class="space-y-3">
          <label class="text-xs font-bold text-jade/60 uppercase tracking-wider ml-1">Cor de Identificação</label>
          <div class="flex flex-wrap gap-3 p-1">
            <button
              v-for="color in colorPalette"
              :key="color"
              type="button"
              @click="form.color = color"
              class="group relative w-10 h-10 rounded-full transition-all duration-300 hover:scale-110 focus:outline-none shadow-sm hover:shadow-md"
              :class="{ 'ring-2 ring-offset-2 ring-jade': form.color === color }"
              :style="{ backgroundColor: color }"
            >
              <span 
                v-if="form.color === color" 
                class="absolute inset-0 flex items-center justify-center"
              >
                <Check class="w-5 h-5 text-white drop-shadow-md" stroke-width="3" />
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="bg-gray-50 px-8 py-5 border-t border-gray-100 flex gap-3">
        <Button 
          type="button"
          label="Cancelar"
          severity="secondary"
          text
          @click="visible = false"
          class="flex-1 !text-gray-500 hover:!bg-gray-100 !font-medium"
        />
        <Button 
          type="submit"
          :label="editingService ? 'Salvar Alterações' : 'Criar Serviço'"
          class="flex-1 !bg-rose !border-rose hover:!bg-rose-light shadow-lg shadow-rose/20 !font-medium"
        />
      </div>
    </form>
  </Dialog>
</template>
