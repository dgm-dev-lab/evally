<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import CampaignModal from '../components/CampaignModal.vue'
import BirthdayModal from '../components/BirthdayModal.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  Megaphone,
  Gift,
  UserX,
  Tag,
  Plus,
  Send,
  Calendar,
  Users,
  MessageCircle,
  CheckCircle,
  Clock,
  Edit,
  Trash2,
  Play,
  Pause,
  ChevronRight
} from 'lucide-vue-next'

const toast = useToast()
const { 
  campaigns, 
  birthdayClients, 
  inactiveClients, 
  clients,
  addCampaign 
} = useData()

const showCampaignModal = ref(false)
const showBirthdayModal = ref(false)
const selectedCampaignType = ref(null)
const isMobile = ref(window.innerWidth < 768)

function checkMobile() {
  isMobile.value = window.innerWidth < 768
}

onMounted(() => {
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

// Quick actions
const quickActions = computed(() => [
  {
    id: 'general',
    title: 'Campanha Geral',
    description: 'Envie uma mensagem para todos os seus clientes ou filtre por tags',
    icon: Users,
    color: 'blue',
    count: clients.value.length,
    clients: clients.value
  },
  {
    id: 'promotion',
    title: 'Campanha Filtrada',
    description: 'Crie uma oferta especial e limitada para engajar sua base',
    icon: Tag,
    color: 'rose-light',
    count: clients.value.length,
    clients: clients.value
  },
   {
    id: 'aniversariantes',
    title: 'Aniversariantes',
    description: 'Crie uma oferta especial e limitada para engajar sua base',
    icon: Tag,
    color: 'rose-light',
    count: clients.value.length,
    clients: clients.value
  }
])

// Campaign status colors
function getStatusColor(status) {
  const colors = {
    active: 'bg-green-100 text-green-700',
    scheduled: 'bg-blue-100 text-blue-700',
    paused: 'bg-amber-100 text-amber-700',
    completed: 'bg-gray-100 text-gray-600'
  }
  return colors[status] || colors.active
}

function getStatusLabel(status) {
  const labels = {
    active: 'Ativa',
    scheduled: 'Agendada',
    paused: 'Pausada',
    completed: 'Concluída'
  }
  return labels[status] || status
}

// Open campaign modal
function openCampaign(type) {
  if (type === 'aniversariantes') {
    showBirthdayModal.value = true
  } else {
    selectedCampaignType.value = type
    showCampaignModal.value = true
  }
}

// Send campaign
function sendCampaign(action) {
  toast.info(`Iniciando envio para ${action.count} clientes...`)
  
  setTimeout(() => {
    toast.success(`Campanha enviada para ${action.count} clientes!`)
  }, 2000)
}

// Toggle campaign status
function toggleCampaign(campaign) {
  if (campaign.status === 'active') {
    toast.warning('Campanha pausada')
  } else {
    toast.success('Campanha ativada!')
  }
}

// Delete campaign
function deleteCampaign(campaign) {
  if (confirm(`Deseja excluir a campanha "${campaign.name}"?`)) {
    toast.success('Campanha removida')
  }
}
</script>

<template>
  <AppLayout>
    <div class="space-y-6 animate-fade-in">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-jade/60">
            Engaje seus clientes com campanhas personalizadas
          </p>
        </div>
        
        <Button 
          @click="showCampaignModal = true; selectedCampaignType = null"
          label="Nova Campanha"
          icon="pi pi-plus"
        />
      </div>

      <!-- Quick actions -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="action in quickActions" 
          :key="action.id"
          class="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden flex flex-col"
        >
          <!-- Background decorative gradient -->
          <div 
            class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"
            :class="[
               action.color === 'slate' && 'from-slate-800 to-slate-900',
               action.color === 'stone' && 'from-stone-700 to-stone-800',
               action.color === 'zinc' && 'from-zinc-700 to-zinc-800'
            ]"
          ></div>

          <div class="relative z-10 flex-1 flex flex-col">
            <div class="flex items-center justify-between mb-6">
              <div 
                :class="[
                  'w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm transition-colors duration-300 border',
                  action.color === 'slate' && 'bg-white border-slate-100 text-slate-600 group-hover:border-slate-200',
                  action.color === 'stone' && 'bg-white border-stone-100 text-stone-600 group-hover:border-stone-200',
                  action.color === 'zinc' && 'bg-white border-zinc-100 text-zinc-600 group-hover:border-zinc-200'
                ]"
              >
                <component :is="action.icon" class="w-6 h-6" />
              </div>
              <span 
                class="px-3 py-1 rounded-full text-xs font-medium border"
                :class="[
                   action.color === 'slate' && 'bg-slate-50 text-slate-600 border-slate-100',
                   action.color === 'stone' && 'bg-stone-50 text-stone-600 border-stone-100',
                   action.color === 'zinc' && 'bg-zinc-50 text-zinc-600 border-zinc-100'
                ]"
              >
                {{ action.count }} alvos
              </span>
            </div>

            <h3 class="font-display text-xl font-bold text-gray-900 mb-2 leading-tight">
              {{ action.title }}
            </h3>
            <p class="text-sm text-gray-500 mb-6 leading-relaxed min-h-[40px]">
              {{ action.description }}
            </p>

            <div class="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
               <!-- Client preview pile -->
               <div class="flex -space-x-2 overflow-hidden p-1">
                <div 
                  v-for="(client, i) in action.clients.slice(0, 3)" 
                  :key="client.id"
                  class="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-sm"
                  :class="[
                    i % 2 === 0 ? 'bg-gray-400' : 'bg-gray-300'
                  ]"
                >
                  {{ client.name.charAt(0) }}
                </div>
                <div 
                  v-if="action.count > 3"
                  class="w-8 h-8 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-500 shadow-sm"
                >
                  +{{ action.count - 3 }}
                </div>
              </div>

              <Button 
                @click="openCampaign(action.id)"
                :label="action.id === 'aniversariantes' ? 'Personalizar' : 'Criar'"
                :icon="action.id === 'aniversariantes' ? 'pi pi-pencil' : 'pi pi-plus'"
                rounded
                :class="[
                  '!px-5 !py-2 !text-sm font-medium shadow-sm hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-200 border-none',
                  action.color === 'slate' ? '!bg-slate-800 hover:!bg-slate-900' : '',
                  action.color === 'stone' ? '!bg-stone-700 hover:!bg-stone-800' : '',
                  action.color === 'zinc' ? '!bg-zinc-700 hover:!bg-zinc-800' : ''
                ]"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Active campaigns -->
      <div>
        <div class="flex items-center justify-between mb-4 px-1">
          <div>
            <h3 class="font-display text-lg font-semibold text-jade">Campanhas</h3>
            <p class="text-sm text-jade/50">{{ campaigns.length }} campanhas criadas</p>
          </div>
        </div>

        <div v-if="campaigns.length > 0" class="flex flex-col gap-4">
          <div 
            v-for="campaign in campaigns" 
            :key="campaign.id"
            class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group relative"
          >
            <div class="flex flex-col sm:flex-row items-start justify-between gap-6">
              <!-- Icon Status Indicator -->
              <div class="mt-1 relative hidden sm:block">
                 <div class="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm"
                      :class="{
                        'bg-green-100 text-green-600': campaign.status === 'active' || campaign.status === 'completed',
                        'bg-blue-100 text-blue-600': campaign.status === 'scheduled',
                        'bg-amber-100 text-amber-600': campaign.status === 'paused'
                      }">
                    <Megaphone class="w-6 h-6" v-if="campaign.status === 'active'" />
                    <Calendar class="w-6 h-6" v-else-if="campaign.status === 'scheduled'" />
                    <Pause class="w-6 h-6" v-else-if="campaign.status === 'paused'" />
                    <CheckCircle class="w-6 h-6" v-else />
                 </div>
                 <div class="absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full"
                      :class="{
                        'bg-green-500': campaign.status === 'active',
                        'bg-blue-500': campaign.status === 'scheduled',
                        'bg-amber-500': campaign.status === 'paused',
                        'bg-gray-400': campaign.status === 'completed'
                      }">
                 </div>
              </div>

              <!-- Content -->
              <div class="flex-1 min-w-0 w-full">
                <div class="flex items-center justify-between mb-1">
                  <h4 class="text-lg font-display font-bold text-gray-900 truncate mr-2">{{ campaign.name }}</h4>
                  <span :class="['px-2.5 py-0.5 rounded-full text-xs font-bold border shrink-0', 
                    campaign.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 
                    campaign.status === 'paused' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    campaign.status === 'scheduled' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                    'bg-gray-50 text-gray-600 border-gray-200'
                  ]">
                    {{ getStatusLabel(campaign.status) }}
                  </span>
                </div>
                
                <p class="text-sm text-gray-500 mb-4 line-clamp-2 font-medium">
                  {{ campaign.message }}
                </p>

                <!-- Stats Grid -->
                <div class="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-gray-500 mb-4">
                  <div class="flex items-center gap-2">
                    <div class="p-1.5 rounded-lg bg-gray-100 text-gray-600">
                      <Users class="w-3.5 h-3.5" />
                    </div>
                    <span class="font-semibold text-gray-700">{{ campaign.targetCount }}</span> <span class="hidden sm:inline">destinatários</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <div class="p-1.5 rounded-lg bg-gray-100 text-gray-600">
                      <Send class="w-3.5 h-3.5" />
                    </div>
                    <span class="font-semibold text-gray-700">{{ campaign.sentCount }}</span> <span class="hidden sm:inline">enviados</span>
                  </div>
                  <div v-if="campaign.scheduledDate" class="flex items-center gap-2">
                    <div class="p-1.5 rounded-lg bg-gray-100 text-gray-600">
                      <Calendar class="w-3.5 h-3.5" />
                    </div>
                    <span class="hidden sm:inline">Agendado:</span> <span class="font-semibold text-gray-700">{{ format(new Date(campaign.scheduledDate), 'dd/MM/yyyy') }}</span>
                  </div>
                </div>

                <!-- Modern Progress Bar -->
                <div class="relative pt-1">
                  <div class="flex mb-2 items-center justify-between">
                    <div class="text-xs font-semibold py-1 px-2 uppercase rounded-full bg-rose-50 text-rose-600">
                      Progresso
                    </div>
                    <div class="text-right">
                      <span class="text-xs font-bold inline-block text-rose-600">
                        {{ Math.round((campaign.sentCount / campaign.targetCount) * 100) }}%
                      </span>
                    </div>
                  </div>
                  <div class="overflow-hidden h-2 mb-1 text-xs flex rounded-full bg-rose-100">
                    <div 
                      style="transition: width 1s ease;"
                      :style="{ width: `${(campaign.sentCount / campaign.targetCount) * 100}%` }"
                      class="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-rose-500 relative"
                    >
                       <!-- Shimmer effect -->
                       <div class="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex sm:flex-col gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-full sm:w-auto justify-end">
                <Button 
                  @click="toggleCampaign(campaign)"
                  :icon="campaign.status === 'active' ? 'pi pi-pause' : 'pi pi-play'" 
                  :severity="campaign.status === 'active' ? 'warning' : 'success'"
                  :text="!isMobile"
                  :outlined="isMobile"
                  :rounded="!isMobile"
                  class="flex-1 sm:flex-none justify-center"
                  v-tooltip.left="campaign.status === 'active' ? 'Pausar' : 'Ativar'"
                />
                <Button 
                  @click="deleteCampaign(campaign)"
                  icon="pi pi-trash" 
                  severity="danger"
                  :text="!isMobile"
                  :outlined="isMobile"
                  :rounded="!isMobile"
                  class="flex-1 sm:flex-none justify-center"
                  v-tooltip.left="'Excluir'"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Empty state -->
        <div 
          v-else
          class="bg-white rounded-2xl shadow-soft p-12 text-center"
        >
          <Megaphone class="w-16 h-16 mx-auto text-jade/20 mb-4" />
          <h3 class="font-display text-lg font-semibold text-jade mb-2">
            Nenhuma campanha criada
          </h3>
          <p class="text-jade/60 mb-6">
            Crie sua primeira campanha para engajar seus clientes
          </p>
          <Button 
            @click="showCampaignModal = true"
            label="Nova Campanha"
            icon="pi pi-plus"
          />
        </div>
      </div>

      <!-- WhatsApp integration card -->
      <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 text-white">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <MessageCircle class="w-7 h-7" />
            </div>
            <div>
              <h3 class="font-display text-xl font-semibold">WhatsApp Business</h3>
              <p class="text-white/80">Conecte sua conta para enviar mensagens automaticamente</p>
            </div>
          </div>
          <button 
            @click="toast.info('Abrindo configurações de integração...')"
            class="px-6 py-3 bg-white text-green-600 rounded-xl font-medium hover:bg-white/90 transition-colors flex items-center gap-2"
          >
            Configurar
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Campaign Modal -->
    <CampaignModal 
      v-model:show="showCampaignModal"
      :campaignType="selectedCampaignType"
    />

    <!-- Birthday Modal -->
    <BirthdayModal 
      v-model:show="showBirthdayModal"
    />
  </AppLayout>
</template>

