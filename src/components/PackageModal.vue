<script setup>
import { ref, watch, computed } from 'vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { Package, FileText, DollarSign, Scissors, Plus, Trash2 } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
  editingPackage: Object
})

const emit = defineEmits(['update:show'])

const toast = useToast()
const { addPackage, updatePackage, services } = useData()

const form = ref({
  name: '',
  services: [], // Array of service IDs
  price: null,
  description: ''
})

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

// Computed to show selected services details and calculate total original price
const selectedServicesDetails = computed(() => {
  return form.value.services.map(id => {
    const service = services.value.find(s => s.id === id)
    return service
  }).filter(Boolean)
})

const originalTotalPrice = computed(() => {
  return selectedServicesDetails.value.reduce((sum, s) => sum + s.price, 0)
})

// Initialize form when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    if (props.editingPackage) {
      // Map service names back to IDs if possible, or store IDs in data store
      // Assuming data store stores IDs or names. For this mock, let's assume names are stored for display but we need IDs.
      // If editingPackage.services is array of strings (names), we need to find IDs.
      // Let's assume for now the mock data stores names for simplicity in view, but we should use IDs.
      // Refactoring data store to use IDs in packages would be best, but let's stick to names for View consistency with mockup if that's what it used.
      // Actually, in PackagesView I used names. Let's use names there but map to objects here.
      
      // To make it robust: let's try to map names to IDs if needed, or just use the object structure if we update store.
      // For this implementation, let's assume we store Objects or IDs. 
      // Given the mock in store isn't fully fleshed out for packages yet, I'll define the structure here.
      
      form.value = {
        name: props.editingPackage.name || '',
        services: props.editingPackage.serviceIds || [], // We'll store IDs
        price: props.editingPackage.price || null,
        description: props.editingPackage.description || ''
      }
    } else {
      form.value = {
        name: '',
        services: [],
        price: null,
        description: ''
      }
    }
  }
})

function addServiceToPackage(serviceId) {
  if (!form.value.services.includes(serviceId)) {
    form.value.services.push(serviceId)
  }
}

function removeServiceFromPackage(index) {
  form.value.services.splice(index, 1)
}

// Submit form
function handleSubmit() {
  if (!form.value.name) {
    toast.error('Nome do pacote é obrigatório')
    return
  }
  if (form.value.services.length === 0) {
    toast.error('Selecione pelo menos um serviço')
    return
  }
  if (!form.value.price) {
    toast.error('Preço é obrigatório')
    return
  }

  const packageData = {
    ...form.value,
    price: parseFloat(form.value.price),
    originalPrice: originalTotalPrice.value,
    // For display purposes in the view without complex lookups
    services: selectedServicesDetails.value.map(s => s.name),
    serviceIds: form.value.services
  }

  if (props.editingPackage) {
    updatePackage(props.editingPackage.id, packageData)
    toast.success('Pacote atualizado!')
  } else {
    addPackage(packageData)
    toast.success('Pacote criado com sucesso!')
  }

  visible.value = false
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}
</script>

<template>
  <Dialog 
    v-model:visible="visible" 
    modal 
    class="p-0"
    :style="{ width: '600px' }"
    :pt="{
      root: { class: 'rounded-2xl overflow-hidden shadow-2xl border-none' },
      header: { class: 'bg-white px-8 py-6 border-b border-gray-100' },
      content: { class: 'p-0 bg-white' },
      mask: { class: 'backdrop-blur-sm bg-jade/20' }
    }"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-rose-pale flex items-center justify-center text-rose">
          <Package v-if="!editingPackage" class="w-5 h-5" />
          <FileText v-else class="w-5 h-5" />
        </div>
        <div>
          <h2 class="font-display text-xl font-bold text-jade leading-tight">
            {{ editingPackage ? 'Editar Pacote' : 'Novo Pacote' }}
          </h2>
          <p class="text-sm text-jade/50 font-medium">Crie combos promocionais</p>
        </div>
      </div>
    </template>

    <form @submit.prevent="handleSubmit">
      <div class="p-8 space-y-6">
        <!-- Name Input -->
        <div class="space-y-2">
          <label class="text-xs font-bold text-jade/60 uppercase tracking-wider ml-1">
            Nome do Pacote
          </label>
          <div class="relative">
            <input
              v-model="form.name"
              type="text"
              placeholder="Ex: Dia da Noiva Completo"
              class="w-full pl-4 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-rose focus:ring-4 focus:ring-rose-100 transition-all outline-none font-medium text-jade placeholder:text-gray-400"
            />
          </div>
        </div>

        <!-- Services Selection -->
        <div class="space-y-3">
          <label class="text-xs font-bold text-jade/60 uppercase tracking-wider ml-1">Serviços Incluídos</label>
          
          <!-- Service Selector -->
          <div class="relative">
            <Select
              :options="services"
              optionLabel="name"
              optionValue="id"
              placeholder="Adicionar serviço..."
              class="w-full"
              filter
              :pt="{
                root: { class: 'w-full bg-gray-50 border border-gray-200 rounded-xl hover:border-rose-muted focus:border-rose focus:ring-4 focus:ring-rose-100 transition-all' },
                label: { class: 'py-3 px-4 font-medium text-jade' }
              }"
              @change="(e) => { addServiceToPackage(e.value); e.value = null; }"
            >
              <template #option="slotProps">
                <div class="flex items-center justify-between w-full">
                  <span>{{ slotProps.option.name }}</span>
                  <span class="text-sm text-gray-500">{{ formatCurrency(slotProps.option.price) }}</span>
                </div>
              </template>
            </Select>
          </div>

          <!-- Selected Services List -->
          <div v-if="selectedServicesDetails.length > 0" class="bg-gray-50 rounded-xl p-2 space-y-1 border border-gray-100 max-h-48 overflow-y-auto custom-scrollbar">
            <div 
              v-for="(service, index) in selectedServicesDetails" 
              :key="index"
              class="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-gray-100"
            >
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-rose-pale text-rose flex items-center justify-center shrink-0">
                  <Scissors class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-sm font-bold text-jade">{{ service.name }}</p>
                  <p class="text-xs text-gray-500">{{ formatCurrency(service.price) }}</p>
                </div>
              </div>
              <button 
                type="button"
                @click="removeServiceFromPackage(index)"
                class="text-gray-400 hover:text-red-500 p-1 rounded-md hover:bg-red-50 transition-colors"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
          <div v-else class="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-sm">
            Nenhum serviço adicionado ainda
          </div>
        </div>

        <!-- Price Calculation -->
        <div class="bg-rose-pale/30 rounded-xl p-4 border border-rose-pale space-y-4">
          <div class="flex justify-between items-center text-sm text-jade/70">
            <span>Valor Original (Soma):</span>
            <span class="font-medium line-through">{{ formatCurrency(originalTotalPrice) }}</span>
          </div>
          
          <div class="space-y-2">
            <label class="text-xs font-bold text-jade/60 uppercase tracking-wider">Preço do Pacote</label>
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
                  input: { class: 'w-full pl-10 pr-4 py-3 bg-white border border-rose-muted rounded-xl focus:border-rose focus:ring-4 focus:ring-rose-100 transition-all outline-none font-bold text-rose text-lg placeholder:text-gray-400' } 
                }"
              />
            </div>
          </div>

          <div v-if="form.price && originalTotalPrice > form.price" class="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 w-fit px-2 py-1 rounded-lg">
            <Plus class="w-3 h-3 rotate-45" />
            Economia de {{ formatCurrency(originalTotalPrice - form.price) }}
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
          :label="editingPackage ? 'Salvar Alterações' : 'Criar Pacote'"
          class="flex-1 !bg-rose !border-rose hover:!bg-rose-light shadow-lg shadow-rose/20 !font-medium"
        />
      </div>
    </form>
  </Dialog>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #e5e7eb;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #d1d5db;
}
</style>

