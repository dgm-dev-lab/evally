<script setup>
import { ref, computed } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import ClientModal from '../components/ClientModal.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { format, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  Search, 
  Plus, 
  Filter,
  Phone,
  Mail,
  Calendar,
  Tag,
  MoreVertical,
  Edit,
  Trash2,
  MessageCircle,
  Gift,
  Clock,
  TrendingUp,
  Users,
  UserX
} from 'lucide-vue-next'

const toast = useToast()
const { 
  clients, 
  activeClients, 
  inactiveClients, 
  birthdayClients,
  deleteClient 
} = useData()

const searchQuery = ref('')
const selectedFilter = ref('all')
const showClientModal = ref(false)
const editingClient = ref(null)
const showActionMenu = ref(null)

// Filter options
const filterOptions = [
  { value: 'all', label: 'Todos', count: clients.value.length },
  { value: 'active', label: 'Ativos', count: activeClients.value.length },
  { value: 'inactive', label: 'Inativos', count: inactiveClients.value.length },
  { value: 'birthday', label: 'Aniversariantes', count: birthdayClients.value.length }
]

// Filtered clients
const filteredClients = computed(() => {
  let result = clients.value

  // Apply category filter
  if (selectedFilter.value === 'active') {
    result = activeClients.value
  } else if (selectedFilter.value === 'inactive') {
    result = inactiveClients.value
  } else if (selectedFilter.value === 'birthday') {
    result = birthdayClients.value
  }

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(c => 
      c.name.toLowerCase().includes(query) ||
      c.phone.includes(query) ||
      c.email?.toLowerCase().includes(query) ||
      c.tags?.some(t => t.toLowerCase().includes(query))
    )
  }

  return result
})

// Stats
const stats = computed(() => [
  {
    label: 'Total de Clientes',
    value: clients.value.length,
    icon: Users,
    color: 'rose'
  },
  {
    label: 'Ativos (30 dias)',
    value: activeClients.value.length,
    icon: TrendingUp,
    color: 'jade'
  },
  {
    label: 'Inativos',
    value: inactiveClients.value.length,
    icon: UserX,
    color: 'rose-light'
  },
  {
    label: 'Aniversariantes',
    value: birthdayClients.value.length,
    icon: Gift,
    color: 'jade'
  }
])

// Open modal
function openNewClient() {
  editingClient.value = null
  showClientModal.value = true
}

function openEditClient(client) {
  editingClient.value = client
  showClientModal.value = true
  showActionMenu.value = null
}

// Delete client
function handleDeleteClient(client) {
  if (confirm(`Tem certeza que deseja excluir ${client.name}?`)) {
    deleteClient(client.id)
    toast.success('Cliente removido')
  }
  showActionMenu.value = null
}

// Send WhatsApp
function sendWhatsApp(client) {
  const phone = client.phone.replace(/\D/g, '')
  window.open(`https://wa.me/55${phone}`, '_blank')
  showActionMenu.value = null
}

// Days since last visit
function daysSinceVisit(lastVisit) {
  return differenceInDays(new Date(), new Date(lastVisit))
}

// Tag colors
function getTagColor(tag) {
  const colors = {
    'VIP': 'bg-amber-100 text-amber-700',
    'Recorrente': 'bg-green-100 text-green-700',
    'Nova': 'bg-blue-100 text-blue-700',
    'Inativa': 'bg-gray-100 text-gray-600',
    'Sensível': 'bg-purple-100 text-purple-700',
    'Alérgico': 'bg-red-100 text-red-700'
  }
  return colors[tag] || 'bg-gray-100 text-gray-600'
}
</script>

<template>
  <AppLayout>
    <div class="space-y-6 animate-fade-in">
      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div 
          v-for="(stat, index) in stats" 
          :key="stat.label"
          :class="[
            'bg-white rounded-xl p-4 shadow-soft',
            index > 1 ? 'hidden sm:block' : ''
          ]"
        >
          <div class="flex items-center gap-3">
            <div 
              :class="[
                'w-10 h-10 rounded-lg flex items-center justify-center',
                stat.color === 'rose' && 'bg-rose-pale',
                stat.color === 'jade' && 'bg-jade/10',
                stat.color === 'rose-light' && 'bg-rose-muted/30'
              ]"
            >
              <component 
                :is="stat.icon" 
                :class="[
                  'w-5 h-5',
                  stat.color === 'rose' && 'text-rose',
                  stat.color === 'jade' && 'text-jade',
                  stat.color === 'rose-light' && 'text-rose-light'
                ]" 
              />
            </div>
            <div>
              <p class="text-2xl font-display font-bold text-jade">{{ stat.value }}</p>
              <p class="text-xs text-jade/50">{{ stat.label }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Header with search and filters -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <!-- Search -->
        <div class="relative flex-1 max-w-md w-full">
          <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar por nome, telefone ou tag..."
            class="input-field pl-12 w-full"
          />
        </div>

        <div class="flex items-center gap-3 w-full lg:w-auto">
          <!-- Filter tabs -->
          <SelectButton 
            v-model="selectedFilter" 
            :options="filterOptions" 
            optionLabel="label" 
            optionValue="value"
            :allowEmpty="false"
            class="hidden lg:flex"
            :pt="{
              root: { class: 'bg-white rounded-xl p-1 shadow-soft border-none' },
              toggleButton: ({ context }) => ({
                class: [
                  'px-4 py-2 text-sm font-medium rounded-lg transition-all border-none focus:ring-0',
                  context.active ? 'bg-rose text-white' : 'bg-transparent text-jade/60 hover:text-jade hover:bg-gray-50'
                ]
              })
            }"
          >
            <template #option="{ option }">
              <div class="flex items-center gap-2">
                <span>{{ option.label }}</span>
                <span 
                  :class="[
                    'px-1.5 py-0.5 rounded-full text-xs transition-colors',
                    selectedFilter === option.value 
                      ? 'bg-white/20' 
                      : 'bg-soft-gray text-jade/60'
                  ]"
                >
                  {{ option.count }}
                </span>
              </div>
            </template>
          </SelectButton>

          <!-- Mobile filter -->
          <Select
            v-model="selectedFilter"
            :options="filterOptions"
            optionLabel="label"
            optionValue="value"
            class="lg:hidden flex-1"
          />

          <!-- New client button -->
          <Button 
            @click="openNewClient"
            severity="primary"
            class="!bg-rose !border-rose hover:!bg-rose-light !px-4 sm:!px-6 shrink-0"
          >
            <Plus class="w-5 h-5 sm:mr-2" />
            <span class="hidden sm:inline">Novo Cliente</span>
          </Button>
        </div>
      </div>

      <!-- Clients list -->
      <div class="bg-white rounded-2xl shadow-soft overflow-hidden">
        <!-- Table header (desktop) -->
        <div class="hidden lg:grid grid-cols-12 gap-4 p-4 bg-warm-gray text-sm font-medium text-jade/60">
          <div class="col-span-4">Cliente</div>
          <div class="col-span-2">Contato</div>
          <div class="col-span-2">Última visita</div>
          <div class="col-span-2">Tags</div>
          <div class="col-span-2 text-right">Ações</div>
        </div>

        <!-- Client rows -->
        <div class="divide-y divide-soft-gray">
          <div 
            v-for="client in filteredClients" 
            :key="client.id"
            class="p-4 hover:bg-warm-gray/50 transition-colors"
          >
            <!-- Desktop view -->
            <div class="hidden lg:grid grid-cols-12 gap-4 items-center">
              <!-- Client info -->
              <div class="col-span-4 flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-rose-muted flex items-center justify-center shrink-0">
                  <span class="text-rose font-semibold text-lg">
                    {{ client.name.charAt(0) }}
                  </span>
                </div>
                <div>
                  <p class="font-medium text-jade">{{ client.name }}</p>
                  <p class="text-sm text-jade/50">
                    {{ client.totalVisits }} visitas • R$ {{ client.totalSpent.toFixed(2) }} total
                  </p>
                </div>
              </div>

              <!-- Contact -->
              <div class="col-span-2">
                <p class="text-sm text-jade flex items-center gap-1">
                  <Phone class="w-3 h-3" />
                  {{ client.phone }}
                </p>
                <p v-if="client.email" class="text-xs text-jade/50 flex items-center gap-1 mt-1">
                  <Mail class="w-3 h-3" />
                  {{ client.email }}
                </p>
              </div>

              <!-- Last visit -->
              <div class="col-span-2">
                <p class="text-sm text-jade">
                  {{ format(new Date(client.lastVisit), 'dd/MM/yyyy') }}
                </p>
                <p 
                  :class="[
                    'text-xs',
                    daysSinceVisit(client.lastVisit) > 30 ? 'text-red-500' : 'text-jade/50'
                  ]"
                >
                  <Clock class="w-3 h-3 inline" />
                  {{ daysSinceVisit(client.lastVisit) }} dias atrás
                </p>
              </div>

              <!-- Tags -->
              <div class="col-span-2 flex flex-wrap gap-1">
                <span
                  v-for="tag in client.tags"
                  :key="tag"
                  :class="['badge', getTagColor(tag)]"
                >
                  {{ tag }}
                </span>
              </div>

              <!-- Actions -->
              <div class="col-span-2 flex items-center justify-end gap-2">
                <button 
                  @click="sendWhatsApp(client)"
                  class="p-2 hover:bg-green-100 rounded-lg transition-colors"
                  title="WhatsApp"
                >
                  <MessageCircle class="w-5 h-5 text-green-600" />
                </button>
                <button 
                  @click="openEditClient(client)"
                  class="p-2 hover:bg-warm-gray rounded-lg transition-colors"
                  title="Editar"
                >
                  <Edit class="w-5 h-5 text-jade/60" />
                </button>
                <div class="relative">
                  <button 
                    @click="showActionMenu = showActionMenu === client.id ? null : client.id"
                    class="p-2 hover:bg-warm-gray rounded-lg transition-colors"
                  >
                    <MoreVertical class="w-5 h-5 text-jade/60" />
                  </button>
                  
                  <!-- Action menu -->
                  <div 
                    v-if="showActionMenu === client.id"
                    class="absolute right-0 top-10 w-48 bg-white rounded-xl shadow-large z-20 py-2"
                  >
                    <button 
                      @click="openEditClient(client)"
                      class="w-full flex items-center gap-2 px-4 py-2 text-sm text-jade hover:bg-warm-gray transition-colors"
                    >
                      <Edit class="w-4 h-4" />
                      Editar
                    </button>
                    <button 
                      @click="sendWhatsApp(client)"
                      class="w-full flex items-center gap-2 px-4 py-2 text-sm text-jade hover:bg-warm-gray transition-colors"
                    >
                      <MessageCircle class="w-4 h-4 text-green-600" />
                      Enviar WhatsApp
                    </button>
                    <button 
                      @click="handleDeleteClient(client)"
                      class="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 class="w-4 h-4" />
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Mobile view -->
            <div class="lg:hidden">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3 flex-1 min-w-0">
                  <div class="w-12 h-12 rounded-full bg-rose-muted flex items-center justify-center shrink-0">
                    <span class="text-rose font-semibold text-lg">
                      {{ client.name.charAt(0) }}
                    </span>
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="font-medium text-jade truncate">{{ client.name }}</p>
                    <p class="text-sm text-jade/50 truncate">{{ client.phone }}</p>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <button 
                    @click="sendWhatsApp(client)"
                    class="p-2 hover:bg-green-100 rounded-lg transition-colors"
                  >
                    <MessageCircle class="w-5 h-5 text-green-600" />
                  </button>
                  <button 
                    @click="openEditClient(client)"
                    class="p-2 hover:bg-warm-gray rounded-lg transition-colors"
                  >
                    <Edit class="w-5 h-5 text-jade/60" />
                  </button>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2 mt-3">
                <span
                  v-for="tag in client.tags"
                  :key="tag"
                  :class="['badge text-xs', getTagColor(tag), 'hidden sm:inline-flex']"
                >
                  {{ tag }}
                </span>
                <span class="text-xs text-jade/50">
                   {{ client.totalVisits }} visitas
                </span>
              </div>
            </div>
          </div>

          <!-- Empty state -->
          <div 
            v-if="filteredClients.length === 0" 
            class="p-12 text-center"
          >
            <Users class="w-16 h-16 mx-auto text-jade/20 mb-4" />
            <h3 class="font-display text-lg font-semibold text-jade mb-2">
              Nenhum cliente encontrado
            </h3>
            <p class="text-jade/60 mb-6">
              {{ searchQuery ? 'Tente uma busca diferente' : 'Comece cadastrando seu primeiro cliente' }}
            </p>
            <Button 
              @click="openNewClient"
              label="Novo Cliente"
              icon="pi pi-plus"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Client Modal -->
    <ClientModal 
      v-model:show="showClientModal"
      :editingClient="editingClient"
    />
  </AppLayout>
</template>

