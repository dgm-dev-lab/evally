<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppLayout from '../components/AppLayout.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { format, subDays, isSameDay, startOfWeek, endOfWeek, startOfDay, endOfDay, isWithinInterval, parseISO, eachDayOfInterval } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  TrendingUp, 
  Calendar, 
  Users, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Gift,
  UserX,
  MessageCircle,
  ChevronRight,
  Filter
} from 'lucide-vue-next'
import { Line, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const router = useRouter()
const toast = useToast()
const { 
  transactions,
  appointments,
  activeClients, 
  noShowRate,
  servicePopularity: globalServicePopularity,
  upcomingAppointments: globalUpcomingAppointments,
  birthdayClients,
  inactiveClients,
  getClient,
  getService,
  services
} = useData()

// Date Filter State
const dateRange = ref([new Date(), new Date()])

const startDate = computed(() => {
  if (!dateRange.value || !dateRange.value[0]) return startOfDay(new Date())
  return startOfDay(dateRange.value[0])
})

const endDate = computed(() => {
  if (!dateRange.value) return endOfDay(new Date())
  // If second date is not selected yet, use start date as end date (single day selection)
  return endOfDay(dateRange.value[1] || dateRange.value[0])
})

const formattedDateRange = computed(() => {
  if (isSameDay(startDate.value, endDate.value)) {
    return format(startDate.value, "EEEE, d 'de' MMMM", { locale: ptBR })
  }
  return `${format(startDate.value, "d 'de' MMM", { locale: ptBR })} até ${format(endDate.value, "d 'de' MMM", { locale: ptBR })}`
})

// Helper to check if a date string (yyyy-MM-dd) is within the selected range
function isDateInSelectedRange(dateStr) {
  const date = parseISO(dateStr)
  return isWithinInterval(date, { start: startDate.value, end: endDate.value })
}

// Filtered Data
const filteredTransactions = computed(() => 
  transactions.value.filter(t => isDateInSelectedRange(t.date))
)

const filteredAppointments = computed(() => 
  appointments.value.filter(a => isDateInSelectedRange(a.date))
)

// KPIs
const currentProfit = computed(() => {
  const income = filteredTransactions.value
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const expenses = filteredTransactions.value
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  return income - expenses
})

const kpiCards = computed(() => [
  {
    title: 'Lucro do Período',
    value: `R$ ${currentProfit.value.toFixed(2).replace('.', ',')}`,
    change: 'Filtrado', // Simplified for custom range
    isPositive: true,
    icon: TrendingUp,
    color: 'rose'
  },
  {
    title: 'Agendamentos',
    value: filteredAppointments.value.length,
    change: `${filteredAppointments.value.filter(a => a.status === 'confirmed').length} confirmados`,
    isPositive: true,
    icon: Calendar,
    color: 'jade'
  },
  {
    title: 'Clientes Ativos',
    value: activeClients.value.length,
    change: '+3 este mês',
    isPositive: true,
    icon: Users,
    color: 'rose-light'
  },
  {
    title: 'Taxa de Faltas',
    value: `${noShowRate.value}%`,
    change: noShowRate.value < 10 ? 'Excelente!' : 'Atenção',
    isPositive: noShowRate.value < 10,
    icon: AlertTriangle,
    color: noShowRate.value < 10 ? 'jade' : 'rose'
  }
])

// Chart: Profit over Time (Daily within range)
const periodChartData = computed(() => {
  const days = eachDayOfInterval({ start: startDate.value, end: endDate.value })
  
  // If range is too huge (e.g. > 3 months), this might be slow, but for typical use it's fine.
  // Safeguard: if more than 365 days, maybe warn or limit? For now assuming reasonable usage.
  
  const data = days.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd')
    const dayTransactions = transactions.value.filter(t => t.date === dateStr)
    const income = dayTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    const expenses = dayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    
    return {
      dayName: format(day, days.length > 14 ? 'dd/MM' : 'EEE, dd', { locale: ptBR }),
      profit: income - expenses
    }
  })
  
  return data
})

const profitChartData = computed(() => ({
  labels: periodChartData.value.map(d => d.dayName),
  datasets: [
    {
      label: 'Lucro',
      data: periodChartData.value.map(d => d.profit),
      borderColor: '#AA3737',
      backgroundColor: 'rgba(170, 55, 55, 0.1)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#AA3737',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: periodChartData.value.length > 30 ? 1 : 4,
      pointHoverRadius: 6
    }
  ]
}))

const profitChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#0F1F17',
      titleFont: { family: 'DM Sans' },
      bodyFont: { family: 'DM Sans' },
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        label: (context) => `R$ ${context.raw.toFixed(2)}`
      }
    }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { 
        font: { family: 'DM Sans' },
        maxTicksLimit: 10
      }
    },
    y: {
      grid: { color: 'rgba(0,0,0,0.05)' },
      ticks: {
        font: { family: 'DM Sans' },
        callback: (value) => `R$ ${value}`
      }
    }
  }
}

// Chart: Service Popularity (Filtered)
const filteredServicePopularity = computed(() => {
  const counts = {}
  filteredAppointments.value.forEach(a => {
    counts[a.serviceId] = (counts[a.serviceId] || 0) + 1
  })
  
  return Object.entries(counts)
    .map(([serviceId, count]) => {
      const service = services.value.find(s => s.id === parseInt(serviceId))
      const colors = ['#AA3737', '#D17070', '#F0B5B5', '#0F1F17', '#4a6358']
      return {
        name: service?.name || 'Desconhecido',
        count,
        color: colors[parseInt(serviceId) % colors.length]
      }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
})

// Fallback to global if filtered is empty (to show something in empty state or just show empty)
// Actually better to show empty state or specific message. 
// For UI continuity, if no appointments in range, data will be empty.
const serviceChartData = computed(() => ({
  labels: filteredServicePopularity.value.map(s => s.name),
  datasets: [
    {
      data: filteredServicePopularity.value.map(s => s.count),
      backgroundColor: ['#AA3737', '#D17070', '#F0B5B5', '#0F1F17', '#4a6358'],
      borderWidth: 0,
      hoverOffset: 8
    }
  ]
}))

// Filtered Upcoming Appointments
// "Próximos" in the context of a past range might mean "Appointments in that range".
// If filtered range is in future, it works. If in past, we just list them.
const filteredUpcomingList = computed(() => {
  return filteredAppointments.value
    .sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date)
      if (dateCompare !== 0) return dateCompare
      return a.time.localeCompare(b.time)
    })
})

// Helper
const getStatusBadge = (status) => {
  const badges = {
    confirmed: { text: 'Confirmado', class: 'badge-success' },
    pending: { text: 'Pendente', class: 'badge-warning' },
    completed: { text: 'Concluído', class: 'badge-jade' },
    'no-show': { text: 'Faltou', class: 'badge-rose' }
  }
  return badges[status] || badges.pending
}

const serviceChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        font: { family: 'DM Sans', size: 12 },
        padding: 16,
        usePointStyle: true,
        pointStyle: 'circle'
      }
    },
    tooltip: {
      backgroundColor: '#0F1F17',
      titleFont: { family: 'DM Sans' },
      bodyFont: { family: 'DM Sans' },
      padding: 12,
      cornerRadius: 8
    }
  },
  cutout: '65%'
}

const marketingActions = [
  {
    title: 'Aniversariantes',
    description: `${birthdayClients.value.length} clientes este mês`,
    icon: Gift,
    color: 'rose',
    action: () => router.push('/marketing')
  },
  {
    title: 'Clientes Inativos',
    description: `${inactiveClients.value.length} há mais de 30 dias`,
    icon: UserX,
    color: 'jade',
    action: () => router.push('/marketing')
  },
  {
    title: 'Confirmar Agendamentos',
    description: 'Enviar lembretes via WhatsApp',
    icon: MessageCircle,
    color: 'rose-light',
    action: () => toast.info('Abrindo WhatsApp Business...')
  }
]
</script>

<template>
  <AppLayout>
    <div class="space-y-6 lg:space-y-8 animate-fade-in">
      <!-- Header with Date Filter -->
      <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <p class="text-jade/60 mb-1">
            Resumo do seu negócio
          </p>
          <h2 class="text-2xl font-display font-bold text-jade capitalize">
            {{ formattedDateRange }}
          </h2>
        </div>
        
        <div class="lg:w-auto">
          <DatePicker 
            v-model="dateRange" 
            selectionMode="range" 
            dateFormat="dd/mm/yy" 
            showIcon 
            placeholder="Selecione o período"
            :manualInput="false"
            :pt="{
              root: { class: 'w-full' }
            }"
          />
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <div 
          v-for="(kpi, index) in kpiCards" 
          :key="kpi.title"
          :class="[
            'bg-white rounded-2xl p-5 lg:p-6 shadow-soft card-hover opacity-0 animate-fade-in',
            `stagger-${index + 1}`
          ]"
        >
          <div class="flex items-start justify-between mb-4">
            <div 
              :class="[
                'w-12 h-12 rounded-xl flex items-center justify-center',
                kpi.color === 'rose' && 'bg-rose-pale',
                kpi.color === 'jade' && 'bg-jade/10',
                kpi.color === 'rose-light' && 'bg-rose-muted/30'
              ]"
            >
              <component 
                :is="kpi.icon" 
                :class="[
                  'w-6 h-6',
                  kpi.color === 'rose' && 'text-rose',
                  kpi.color === 'jade' && 'text-jade',
                  kpi.color === 'rose-light' && 'text-rose-light'
                ]" 
              />
            </div>
            <div 
              :class="[
                'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
                kpi.isPositive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
              ]"
            >
              <ArrowUpRight v-if="kpi.isPositive" class="w-3 h-3" />
              <ArrowDownRight v-else class="w-3 h-3" />
              {{ kpi.change }}
            </div>
          </div>
          <p class="text-sm text-jade/60 mb-1">{{ kpi.title }}</p>
          <p class="font-display text-2xl lg:text-3xl font-bold text-jade">{{ kpi.value }}</p>
        </div>
      </div>

      <!-- Charts row -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <!-- Profit chart -->
        <div class="lg:col-span-3 bg-white rounded-2xl p-6 shadow-soft">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="font-display text-lg font-semibold text-jade">Lucro no Período</h3>
              <p class="text-sm text-jade/50">Evolução diária</p>
            </div>
            <div class="text-right">
              <p class="font-display text-2xl font-bold text-rose">
                R$ {{ currentProfit.toFixed(2).replace('.', ',') }}
              </p>
              <p class="text-xs text-jade/50">Total do período</p>
            </div>
          </div>
          <div class="h-64">
            <Line :data="profitChartData" :options="profitChartOptions" />
          </div>
        </div>

        <!-- Service popularity chart -->
        <div class="lg:col-span-2 bg-white rounded-2xl p-6 shadow-soft overflow-hidden">
          <div class="mb-6">
            <h3 class="font-display text-lg font-semibold text-jade">Serviços Populares</h3>
            <p class="text-sm text-jade/50">Neste período</p>
          </div>
          <div class="h-64 flex items-center justify-center relative">
            <div v-if="filteredServicePopularity.length === 0" class="text-jade/50 text-center">
              <p>Sem dados para o período</p>
            </div>
            <Doughnut v-else :data="serviceChartData" :options="serviceChartOptions" />
          </div>
        </div>
      </div>

      <!-- Bottom row -->
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <!-- Appointments List -->
        <div class="lg:col-span-3 bg-white rounded-2xl p-6 shadow-soft overflow-hidden">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h3 class="font-display text-lg font-semibold text-jade">Agendamentos do Período</h3>
              <p class="text-sm text-jade/50">{{ filteredUpcomingList.length }} agendamentos encontrados</p>
            </div>
            <router-link 
              to="/agenda"
              class="flex items-center gap-1 text-sm text-rose hover:text-rose-light transition-colors"
            >
              Ver agenda
              <ChevronRight class="w-4 h-4" />
            </router-link>
          </div>

          <div class="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            <div 
              v-for="appointment in filteredUpcomingList" 
              :key="appointment.id"
              class="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-warm-gray rounded-xl hover:bg-soft-gray transition-colors"
            >
              <div class="flex items-center gap-4 flex-1 min-w-0">
                <div class="w-12 h-12 rounded-xl bg-rose-pale flex items-center justify-center shrink-0">
                  <Clock class="w-5 h-5 text-rose" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2 mb-1">
                    <p class="font-medium text-jade truncate max-w-[150px] sm:max-w-none">
                      {{ getClient(appointment.clientId)?.name || 'Cliente' }}
                    </p>
                    <span :class="['badge text-xs px-2 py-0.5 rounded-full', getStatusBadge(appointment.status).class]">
                      {{ getStatusBadge(appointment.status).text }}
                    </span>
                  </div>
                  <p class="text-sm text-jade/60 truncate">
                    {{ getService(appointment.serviceId)?.name }} • 
                    {{ format(parseISO(appointment.date), "dd/MM") }} às {{ appointment.time }}
                  </p>
                </div>
              </div>
              <p class="font-semibold text-jade pl-[4rem] sm:pl-0 sm:block">
                R$ {{ appointment.price.toFixed(2).replace('.', ',') }}
              </p>
            </div>

            <div 
              v-if="filteredUpcomingList.length === 0" 
              class="text-center py-8 text-jade/50"
            >
              <Calendar class="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhum agendamento neste período</p>
            </div>
          </div>
        </div>

        <!-- Quick marketing actions -->
        <div class="lg:col-span-2 bg-white rounded-2xl p-6 shadow-soft">
          <div class="mb-6">
            <h3 class="font-display text-lg font-semibold text-jade">Marketing Rápido</h3>
            <p class="text-sm text-jade/50">Ações para engajar clientes</p>
          </div>

          <div class="space-y-3">
            <button
              v-for="action in marketingActions"
              :key="action.title"
              @click="action.action"
              :class="[
                'w-full flex items-center gap-4 p-4 rounded-xl transition-all hover:shadow-md',
                action.color === 'rose' && 'bg-rose-pale hover:bg-rose-muted/40',
                action.color === 'jade' && 'bg-jade/5 hover:bg-jade/10',
                action.color === 'rose-light' && 'bg-rose-muted/20 hover:bg-rose-muted/30'
              ]"
            >
              <div 
                :class="[
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  action.color === 'rose' && 'bg-rose',
                  action.color === 'jade' && 'bg-jade',
                  action.color === 'rose-light' && 'bg-rose-light'
                ]"
              >
                <component :is="action.icon" class="w-5 h-5 text-white" />
              </div>
              <div class="flex-1 text-left">
                <p class="font-medium text-jade">{{ action.title }}</p>
                <p class="text-sm text-jade/60">{{ action.description }}</p>
              </div>
              <ChevronRight class="w-5 h-5 text-jade/30" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(15, 31, 23, 0.1);
  border-radius: 20px;
}
</style>
