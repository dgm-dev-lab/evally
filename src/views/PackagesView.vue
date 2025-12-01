<script setup>
import { ref, computed } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import PackageModal from '../components/PackageModal.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { 
  Search, 
  Plus, 
  Package,
  MoreVertical,
  Edit,
  Trash2,
  DollarSign,
  Percent,
  Layers,
  Check
} from 'lucide-vue-next'

const toast = useToast()
const { packages, deletePackage } = useData()

const searchQuery = ref('')
const showPackageModal = ref(false)
const editingPackage = ref(null)
const showActionMenu = ref(null)

// Filtered packages
const filteredPackages = computed(() => {
  let result = packages.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(p => 
      p.name.toLowerCase().includes(query)
    )
  }

  return result
})

function openNewPackage() {
  editingPackage.value = null
  showPackageModal.value = true
}

function openEditPackage(pkg) {
  editingPackage.value = pkg
  showPackageModal.value = true
  showActionMenu.value = null
}

function handleDeletePackage(pkg) {
  if (confirm(`Tem certeza que deseja excluir o pacote "${pkg.name}"?`)) {
    deletePackage(pkg.id)
    toast.success('Pacote removido')
  }
  showActionMenu.value = null
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function calculateDiscount(original, current) {
  if (!original || !current || original <= current) return 0
  return Math.round(((original - current) / original) * 100)
}
</script>

<template>
  <AppLayout>
    <div class="space-y-6 animate-fade-in">
      <!-- Header -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 class="font-display text-2xl font-bold text-jade">Pacotes</h1>
          <p class="text-jade/60">Crie combos de serviços com preços especiais</p>
        </div>

        <div class="flex items-center gap-3">
          <!-- Search -->
          <div class="relative max-w-md">
            <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-jade/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar pacote..."
              class="input-field pl-12 !py-2.5 w-full lg:w-64"
            />
          </div>

          <!-- New Package Button -->
          <Button 
            @click="openNewPackage"
            label="Novo Pacote"
            severity="primary"
            class="!bg-rose !border-rose hover:!bg-rose-light shrink-0"
          >
            <template #icon>
              <Plus class="w-5 h-5 mr-2" />
            </template>
          </Button>
        </div>
      </div>

      <!-- Packages Grid -->
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          v-for="pkg in filteredPackages" 
          :key="pkg.id"
          class="group bg-white rounded-2xl p-5 shadow-soft hover:shadow-card transition-all duration-300 relative overflow-hidden border border-transparent hover:border-rose-muted/30"
        >
          <!-- Decorative background shape -->
          <div 
            class="absolute top-0 right-0 w-24 h-24 opacity-5 bg-rose rounded-bl-full transition-transform duration-300 group-hover:scale-110"
          ></div>

          <div class="flex justify-between items-start mb-4 relative z-10">
            <div class="flex gap-3">
              <!-- Icon Container -->
              <div 
                class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-rose-pale text-rose transition-transform duration-300 group-hover:rotate-3"
              >
                <Package class="w-5 h-5" />
              </div>
              
              <div>
                <h3 class="font-bold text-lg text-jade leading-tight mb-1 group-hover:text-rose transition-colors">
                  {{ pkg.name }}
                </h3>
                <span 
                  class="text-xs font-medium px-2 py-0.5 rounded-md bg-rose-pale/50 text-rose"
                >
                  {{ pkg.services.length }} serviços
                </span>
              </div>
            </div>

            <div class="relative">
              <button 
                @click="showActionMenu = showActionMenu === pkg.id ? null : pkg.id"
                class="p-1.5 hover:bg-soft-gray rounded-lg text-jade/40 hover:text-jade transition-colors opacity-0 group-hover:opacity-100"
                :class="{ 'opacity-100': showActionMenu === pkg.id }"
              >
                <MoreVertical class="w-5 h-5" />
              </button>
              
              <!-- Action Menu -->
              <div 
                v-if="showActionMenu === pkg.id"
                class="absolute right-0 top-8 w-40 bg-white rounded-xl shadow-large z-20 py-1 border border-soft-gray/50"
              >
                <button 
                  @click="openEditPackage(pkg)"
                  class="w-full flex items-center gap-2 px-4 py-2 text-sm text-jade hover:bg-warm-gray transition-colors"
                >
                  <Edit class="w-4 h-4" />
                  Editar
                </button>
                <button 
                  @click="handleDeletePackage(pkg)"
                  class="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 class="w-4 h-4" />
                  Excluir
                </button>
              </div>
            </div>
          </div>

          <div class="space-y-2 mb-4">
            <div v-for="(serviceName, idx) in pkg.services.slice(0, 2)" :key="idx" class="flex items-center gap-2 text-sm text-jade/70">
              <Check class="w-3 h-3 text-rose" />
              <span class="truncate">{{ serviceName }}</span>
            </div>
            <div v-if="pkg.services.length > 2" class="text-xs text-jade/40 pl-5">
              + {{ pkg.services.length - 2 }} outros
            </div>
          </div>

          <div class="flex items-end justify-between relative z-10 mt-2 pt-4 border-t border-soft-gray/50">
            <div class="flex flex-col">
              <span class="text-xs text-jade/40 line-through decoration-rose decoration-1">
                {{ formatCurrency(pkg.originalPrice) }}
              </span>
              <div class="flex items-center gap-1.5">
                <span class="bg-green-100 text-green-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
                  -{{ calculateDiscount(pkg.originalPrice, pkg.price) }}%
                </span>
              </div>
            </div>
            
            <div class="text-right">
               <span class="text-xs text-jade/50 uppercase tracking-wider font-medium block mb-1">Valor do Pacote</span>
              <p class="font-display font-bold text-xl text-jade">{{ formatCurrency(pkg.price) }}</p>
            </div>
          </div>
          
          <!-- Hover indicator bar -->
          <div 
            class="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-transparent via-rose to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 w-full"
          ></div>
        </div>

        <!-- Empty State -->
        <div 
          v-if="filteredPackages.length === 0" 
          class="col-span-full text-center py-12 bg-white rounded-2xl border-2 border-dashed border-soft-gray"
        >
          <Package class="w-12 h-12 mx-auto text-jade/20 mb-3" />
          <p class="text-jade/60">Nenhum pacote encontrado.</p>
          <Button 
            @click="openNewPackage"
            label="Criar Pacote"
            link
            class="mt-2"
          />
        </div>
      </div>
    </div>

    <PackageModal 
      v-model:show="showPackageModal"
      :editingPackage="editingPackage"
    />
  </AppLayout>
</template>

<style scoped>
.shadow-card {
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.08);
}
</style>

