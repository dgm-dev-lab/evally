<script setup>
import { ref, computed } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { useAuth } from '../stores/auth'
import { 
  Share2, 
  Copy, 
  ExternalLink, 
  Eye, 
  EyeOff, 
  Package,
  Palette,
  Image as ImageIcon,
  Search
} from 'lucide-vue-next'

const toast = useToast()
const { user } = useAuth()
const { services, updateService, packages, updatePackage, catalogSettings } = useData()

// Mock URL
const catalogUrl = computed(() => `${window.location.origin}/site/${user.businessName?.toLowerCase().replace(/\s+/g, '-') || 'beleza-vip'}`)

const searchQuery = ref('')
const activeTab = ref('services') // 'services', 'packages', 'customization'

// Filtered items
const filteredServices = computed(() => {
  if (!searchQuery.value) return services.value
  const query = searchQuery.value.toLowerCase()
  return services.value.filter(s => s.name.toLowerCase().includes(query))
})

const filteredPackages = computed(() => {
  if (!searchQuery.value) return packages.value
  const query = searchQuery.value.toLowerCase()
  return packages.value.filter(p => p.name.toLowerCase().includes(query))
})

// Toggle visibility
function toggleVisibility(item, type) {
  const newItem = { ...item, visibleInCatalog: !item.visibleInCatalog }
  if (type === 'service') {
    updateService(item.id, newItem)
  } else {
    updatePackage(item.id, newItem)
  }
}

// Copy Link
function copyLink() {
  navigator.clipboard.writeText(catalogUrl.value)
  toast.success('Link copiado!')
}

function openLink() {
  window.open(catalogUrl.value, '_blank')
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
    <div class="h-[calc(100vh-64px-48px)] flex flex-col lg:flex-row gap-6 animate-fade-in">
      
      <!-- LEFT COLUMN: Controls -->
      <div class="flex-1 flex flex-col gap-6 min-w-0 h-full overflow-hidden">
        
        <!-- Header & Share Card -->
        <div class="shrink-0 space-y-6">
          <div>
            <h1 class="font-display text-2xl font-bold text-jade">Catálogo Digital</h1>
            <p class="text-jade/60">Gerencie o que seus clientes veem na sua página pública</p>
          </div>

          <div class="bg-gradient-to-br from-jade to-jade-dark rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
            <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-white/10 transition-all duration-700"></div>
            
            <div class="relative z-10">
              <div class="flex items-center gap-3 mb-4">
                <div class="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Share2 class="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 class="font-bold text-lg">Seu Link Exclusivo</h3>
                  <p class="text-white/70 text-sm">Compartilhe com seus clientes</p>
                </div>
              </div>

              <div class="bg-white/10 backdrop-blur-md rounded-xl p-1.5 flex items-center gap-2 border border-white/10">
                <div class="flex-1 px-3 py-2 font-mono text-sm text-white/90 truncate select-all">
                  {{ catalogUrl }}
                </div>
                <button 
                  @click="copyLink"
                  class="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
                  title="Copiar"
                >
                  <Copy class="w-4 h-4" />
                </button>
                <button 
                  @click="openLink"
                  class="p-2 bg-white text-jade rounded-lg hover:bg-rose hover:text-white transition-all shadow-sm"
                  title="Abrir"
                >
                  <ExternalLink class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Settings Panel -->
        <div class="flex-1 bg-white rounded-2xl shadow-soft border border-gray-100 flex flex-col overflow-hidden">
          <!-- Tabs -->
          <div class="p-4 border-b border-gray-100 space-y-4 bg-white z-10">
            <div class="flex p-1 bg-gray-100 rounded-xl">
              <button 
                @click="activeTab = 'services'"
                class="flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                :class="activeTab === 'services' ? 'bg-white text-jade shadow-sm' : 'text-gray-500 hover:text-jade'"
              >
                Serviços
              </button>
              <button 
                @click="activeTab = 'packages'"
                class="flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                :class="activeTab === 'packages' ? 'bg-white text-jade shadow-sm' : 'text-gray-500 hover:text-jade'"
              >
                Pacotes
              </button>
              <button 
                @click="activeTab = 'customization'"
                class="flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                :class="activeTab === 'customization' ? 'bg-white text-jade shadow-sm' : 'text-gray-500 hover:text-jade'"
              >
                <Palette class="w-4 h-4" />
                Personalizar
              </button>
            </div>
            
            <div v-if="activeTab !== 'customization'" class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                v-model="searchQuery"
                type="text" 
                placeholder="Buscar para ocultar/exibir..." 
                class="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:border-rose focus:ring-2 focus:ring-rose-100 outline-none transition-all"
              />
            </div>
          </div>

          <!-- List/Content -->
          <div class="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            <!-- Services List -->
            <template v-if="activeTab === 'services'">
              <div 
                v-for="service in filteredServices" 
                :key="service.id"
                class="flex items-center justify-between p-3 rounded-xl transition-colors hover:bg-gray-50 group"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div 
                    class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden bg-gray-100"
                  >
                    <img 
                      v-if="service.image" 
                      :src="service.image" 
                      class="w-full h-full object-cover"
                    />
                    <div 
                      v-else
                      class="w-full h-full flex items-center justify-center text-xs font-bold"
                      :style="{ 
                        backgroundColor: service.visibleInCatalog ? `${service.color}15` : '#f3f4f6',
                        color: service.visibleInCatalog ? service.color : '#9ca3af'
                      }"
                    >
                      {{ service.name.charAt(0) }}
                    </div>
                  </div>
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-jade truncate" :class="{ 'text-gray-400': !service.visibleInCatalog }">
                      {{ service.name }}
                    </p>
                    <p class="text-xs text-gray-500">{{ formatCurrency(service.price) }}</p>
                  </div>
                </div>

                <button 
                  @click="toggleVisibility(service, 'service')"
                  class="relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none"
                  :class="service.visibleInCatalog ? 'bg-jade' : 'bg-gray-200'"
                >
                  <span 
                    class="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 shadow-sm flex items-center justify-center"
                    :class="service.visibleInCatalog ? 'translate-x-6' : 'translate-x-0'"
                  >
                    <Eye v-if="service.visibleInCatalog" class="w-2.5 h-2.5 text-jade" />
                    <EyeOff v-else class="w-2.5 h-2.5 text-gray-400" />
                  </span>
                </button>
              </div>
            </template>

            <!-- Packages List -->
            <template v-else-if="activeTab === 'packages'">
              <div 
                v-for="pkg in filteredPackages" 
                :key="pkg.id"
                class="flex items-center justify-between p-3 rounded-xl transition-colors hover:bg-gray-50 group"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div 
                    class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold bg-gray-100 text-gray-500"
                    :class="{ '!bg-rose-pale !text-rose': pkg.visibleInCatalog }"
                  >
                    <Package class="w-5 h-5" />
                  </div>
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-jade truncate" :class="{ 'text-gray-400': !pkg.visibleInCatalog }">
                      {{ pkg.name }}
                    </p>
                    <p class="text-xs text-gray-500">{{ pkg.services.length }} serviços</p>
                  </div>
                </div>

                <button 
                  @click="toggleVisibility(pkg, 'package')"
                  class="relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none"
                  :class="pkg.visibleInCatalog ? 'bg-jade' : 'bg-gray-200'"
                >
                  <span 
                    class="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-300 shadow-sm flex items-center justify-center"
                    :class="pkg.visibleInCatalog ? 'translate-x-6' : 'translate-x-0'"
                  >
                    <Eye v-if="pkg.visibleInCatalog" class="w-2.5 h-2.5 text-jade" />
                    <EyeOff v-else class="w-2.5 h-2.5 text-gray-400" />
                  </span>
                </button>
              </div>
            </template>

            <!-- Customization -->
            <template v-else>
              <div class="p-4 space-y-6">
                <!-- Primary Color -->
                <div class="space-y-2">
                  <label class="text-sm font-medium text-jade">Cor Principal (Marca)</label>
                  <div class="flex items-center gap-3">
                    <input 
                      type="color" 
                      v-model="catalogSettings.primaryColor"
                      class="w-10 h-10 rounded-lg cursor-pointer border-none p-0 bg-transparent"
                    />
                    <div class="flex-1">
                      <input 
                        type="text" 
                        v-model="catalogSettings.primaryColor"
                        class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono"
                      />
                    </div>
                  </div>
                  <p class="text-xs text-gray-500">Usada em botões, destaques e identidade visual.</p>
                </div>

                <!-- Cover Image -->
                <div class="space-y-2">
                  <label class="text-sm font-medium text-jade">Imagem de Capa (URL)</label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <ImageIcon class="w-4 h-4" />
                    </span>
                    <input 
                      type="text" 
                      v-model="catalogSettings.coverImage"
                      class="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                      placeholder="https://..."
                    />
                  </div>
                  <div v-if="catalogSettings.coverImage" class="h-32 w-full rounded-lg overflow-hidden mt-2 border border-gray-200">
                    <img :src="catalogSettings.coverImage" class="w-full h-full object-cover" />
                  </div>
                </div>
                
                <div class="p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <p class="text-xs text-blue-700">
                    <strong>Dica:</strong> As imagens do slide são gerenciadas automaticamente para criar um efeito dinâmico na capa do seu site.
                  </p>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: Mobile Preview (Iframe for Real Preview) -->
      <div class="hidden lg:flex w-[450px] shrink-0 flex-col items-center justify-center h-full py-4">
        <div class="relative w-[375px] h-[750px] bg-gray-900 rounded-[40px] shadow-2xl border-4 border-gray-800 overflow-hidden ring-8 ring-gray-900/10 scale-90">
          <!-- Notch -->
          <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-gray-900 rounded-b-2xl z-20"></div>
          
          <!-- Iframe Content -->
          <iframe 
            :src="catalogUrl"
            class="w-full h-full bg-white"
            title="Preview"
          ></iframe>
          
          <!-- Home Indicator -->
          <div class="absolute bottom-2 left-1/2 -translate-x-1/2 w-36 h-1.5 bg-gray-800 rounded-full z-20"></div>
        </div>
        <p class="mt-2 text-sm text-jade/40 font-medium">Visualização em Tempo Real (iPhone 13/14)</p>
      </div>
    </div>
  </AppLayout>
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
