<script setup>
import { ref, computed } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import ServiceModal from '../components/ServiceModal.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { 
  Search, 
  Plus, 
  Scissors,
  Clock,
  MoreVertical,
  Edit,
  Trash2,
  Tag,
  DollarSign,
  Sparkles
} from 'lucide-vue-next'

const toast = useToast()
const { services, deleteService } = useData()

const searchQuery = ref('')
const selectedCategory = ref('all')
const showServiceModal = ref(false)
const editingService = ref(null)
const showActionMenu = ref(null)

// Categories for filter
const categories = computed(() => {
  const cats = new Set(services.value.map(s => s.category))
  return ['all', ...Array.from(cats)]
})

// Filtered services
const filteredServices = computed(() => {
  let result = services.value

  if (selectedCategory.value !== 'all') {
    result = result.filter(s => s.category === selectedCategory.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(s => 
      s.name.toLowerCase().includes(query)
    )
  }

  return result
})

function openNewService() {
  editingService.value = null
  showServiceModal.value = true
}

function openEditService(service) {
  editingService.value = service
  showServiceModal.value = true
  showActionMenu.value = null
}

function handleDeleteService(service) {
  if (confirm(`Tem certeza que deseja excluir o serviço "${service.name}"?`)) {
    deleteService(service.id)
    toast.success('Serviço removido')
  }
  showActionMenu.value = null
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}
</script>

<template>
  <AppLayout>
    <div class="space-y-6 animate-fade-in">
      <!-- Header -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 class="font-display text-2xl font-bold text-jade">Serviços</h1>
          <p class="text-jade/60">Gerencie seu catálogo de serviços e preços</p>
        </div>

        <div class="flex items-center gap-3">
          <!-- Search -->
          <div class="relative max-w-md">
            <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar serviço..."
              class="input-field pl-12 !py-2.5 w-full lg:w-64"
            />
          </div>

          <!-- New Service Button -->
          <Button 
            @click="openNewService"
            label="Novo Serviço"
            severity="primary"
            class="!bg-rose !border-rose hover:!bg-rose-light shrink-0"
          >
            <template #icon>
              <Plus class="w-5 h-5 mr-2" />
            </template>
          </Button>
        </div>
      </div>

      <!-- Categories Filter -->
      <div class="flex overflow-x-auto pb-2 gap-2 no-scrollbar">
        <button
          v-for="cat in categories"
          :key="cat"
          @click="selectedCategory = cat"
          :class="[
            'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
            selectedCategory === cat
              ? 'bg-rose text-white shadow-md'
              : 'bg-white text-jade/60 hover:bg-rose-pale hover:text-rose'
          ]"
        >
          {{ cat === 'all' ? 'Todos' : cat }}
        </button>
      </div>

      <!-- Services Grid -->
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="service in filteredServices" 
          :key="service.id"
          class="group bg-white rounded-2xl p-5 shadow-soft hover:shadow-card transition-all duration-300 relative overflow-hidden border border-transparent hover:border-rose-muted/30"
        >
          <!-- Decorative background shape -->
          <div 
            class="absolute top-0 right-0 w-24 h-24 opacity-5 rounded-bl-full transition-transform duration-300 group-hover:scale-110"
            :style="{ backgroundColor: service.color || '#AA3737' }"
          ></div>

          <div class="flex justify-between items-start mb-4 relative z-10">
            <div class="flex gap-3">
              <!-- Icon Container -->
              <div 
                class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-3"
                :style="{ 
                  backgroundColor: `${service.color}08` || '#AA373708',
                  color: service.color || '#AA3737'
                }"
              >
                <Scissors class="w-5 h-5" />
              </div>
              
              <div>
                <h3 class="font-bold text-lg text-jade leading-tight mb-1 group-hover:text-rose transition-colors">
                  {{ service.name }}
                </h3>
                <span 
                  class="text-xs font-medium px-2 py-0.5 rounded-md"
                  :style="{ 
                    backgroundColor: `${service.color}06` || '#AA373706',
                    color: service.color || '#AA3737'
                  }"
                >
                  {{ service.category }}
                </span>
              </div>
            </div>

            <div class="relative">
              <button 
                @click="showActionMenu = showActionMenu === service.id ? null : service.id"
                class="p-1.5 hover:bg-soft-gray rounded-lg text-jade/40 hover:text-jade transition-colors opacity-0 group-hover:opacity-100"
                :class="{ 'opacity-100': showActionMenu === service.id }"
              >
                <MoreVertical class="w-5 h-5" />
              </button>
              
              <!-- Action Menu -->
              <div 
                v-if="showActionMenu === service.id"
                class="absolute right-0 top-8 w-40 bg-white rounded-xl shadow-large z-20 py-1 border border-soft-gray/50"
              >
                <button 
                  @click="openEditService(service)"
                  class="w-full flex items-center gap-2 px-4 py-2 text-sm text-jade hover:bg-warm-gray transition-colors"
                >
                  <Edit class="w-4 h-4" />
                  Editar
                </button>
                <button 
                  @click="handleDeleteService(service)"
                  class="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 class="w-4 h-4" />
                  Excluir
                </button>
              </div>
            </div>
          </div>

          <div class="flex items-end justify-between relative z-10 mt-2">
            <div class="flex flex-col gap-1">
              <span class="text-xs text-jade/50 uppercase tracking-wider font-medium">Duração</span>
              <div class="flex items-center gap-1.5 text-jade/80">
                <Clock class="w-4 h-4" />
                <span class="text-sm font-medium">{{ service.duration }} min</span>
              </div>
            </div>
            
            <div class="text-right">
               <span class="text-xs text-jade/50 uppercase tracking-wider font-medium block mb-1">Valor</span>
              <p class="font-display font-bold text-xl text-jade">{{ formatCurrency(service.price) }}</p>
            </div>
          </div>
          
          <!-- Hover indicator bar -->
          <div 
            class="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 w-full"
            :style="{ color: service.color || '#AA3737' }"
          ></div>
        </div>

        <!-- Empty State -->
        <div 
          v-if="filteredServices.length === 0" 
          class="col-span-full text-center py-12 bg-white rounded-2xl border-2 border-dashed border-soft-gray"
        >
          <Scissors class="w-12 h-12 mx-auto text-jade/20 mb-3" />
          <p class="text-jade/60">Nenhum serviço encontrado.</p>
          <Button 
            @click="openNewService"
            label="Criar Serviço"
            link
            class="mt-2"
          />
        </div>
      </div>
    </div>

    <ServiceModal 
      v-model:show="showServiceModal"
      :editingService="editingService"
    />
  </AppLayout>
</template>

<style scoped>
.shadow-card {
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.08);
}
</style>
