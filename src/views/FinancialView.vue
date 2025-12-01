<script setup>
import { ref, computed } from 'vue'
import AppLayout from '../components/AppLayout.vue'
import TransactionModal from '../components/TransactionModal.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { format, startOfWeek, startOfMonth, startOfYear, subMonths, endOfMonth, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  Plus,
  Search,
  Calendar as CalendarIcon,
  MoreVertical
} from 'lucide-vue-next'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const toast = useToast()
const { 
  transactions, 
  todayIncome, 
  todayExpenses, 
  weeklyData,
  addTransaction
} = useData()

const showTransactionModal = ref(false)
const transactionType = ref('income')
const dateRange = ref([subDays(new Date(), 30), new Date()]) // Default to last 30 days
const globalFilter = ref('')

// Filtered transactions based on date range (for KPIs)
const dateFilteredTransactions = computed(() => {
  const [start, end] = dateRange.value || [new Date(0), new Date()]

  return transactions.value
    .filter(t => {
      const date = new Date(t.date)
      return (!start || date >= start) && (!end || date <= end)
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))
})

// Filtered by Search (for List)
const filteredTransactions = computed(() => {
  const searchLower = globalFilter.value.toLowerCase()
  
  if (!searchLower) return dateFilteredTransactions.value

  return dateFilteredTransactions.value.filter(t => 
    t.description.toLowerCase().includes(searchLower) || 
    t.category.toLowerCase().includes(searchLower)
  )
})

// Financial Summary Calculations
const summary = computed(() => {
  // Use dateFilteredTransactions so search doesn't affect KPIs
  const source = dateFilteredTransactions.value
  
  const income = source
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const expenses = source
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  return {
    income,
    expenses,
    profit: income - expenses
  }
})

// Chart Data (Area Chart)
const chartData = computed(() => ({
  labels: weeklyData.value.map(d => d.dayName),
  datasets: [
    {
      label: 'Receitas',
      data: weeklyData.value.map(d => d.income),
      borderColor: '#10B981',
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
        return gradient;
      },
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 2
    },
    {
      label: 'Despesas',
      data: weeklyData.value.map(d => d.expenses),
      borderColor: '#EF4444',
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.2)');
        gradient.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
        return gradient;
      },
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 2
    }
  ]
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'end',
      labels: {
        font: { family: 'Inter, sans-serif', size: 12 },
        usePointStyle: true,
        boxWidth: 8,
        padding: 20
      }
    },
    tooltip: {
      backgroundColor: 'rgba(17, 24, 39, 0.9)',
      padding: 12,
      cornerRadius: 8,
      titleFont: { family: 'Inter, sans-serif', weight: '600' },
      bodyFont: { family: 'Inter, sans-serif' },
      displayColors: true,
      boxPadding: 4
    }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { font: { family: 'Inter, sans-serif', size: 11 }, color: '#9CA3AF' }
    },
    y: {
      grid: { color: '#F3F4F6', borderDash: [4, 4] },
      border: { display: false },
      ticks: { 
        font: { family: 'Inter, sans-serif', size: 11 },
        color: '#9CA3AF',
        callback: (value) => `R$ ${value}`
      }
    }
  }
}

// Actions
function openNewTransaction(type) {
  transactionType.value = type
  showTransactionModal.value = true
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function formatDate(date) {
  return format(new Date(date), 'dd/MM/yyyy')
}

function getSeverity(type) {
  return type === 'income' ? 'success' : 'danger'
}

function getCategorySeverity(category) {
  const map = {
    'Serviço': 'success',
    'Produto': 'info',
    'Marketing': 'warn',
    'Aluguel': 'danger',
    'Outros': 'secondary'
  }
  return map[category] || 'secondary'
}

// Predefined ranges
function setRange(range) {
  const today = new Date()
  if (range === 'today') dateRange.value = [today, today]
  if (range === 'week') dateRange.value = [startOfWeek(today), today]
  if (range === 'month') dateRange.value = [startOfMonth(today), today]
  if (range === 'year') dateRange.value = [startOfYear(today), today]
}
</script>

<template>
  <AppLayout>
    <div class="space-y-8 animate-fade-in font-sans text-gray-800">
      
      <!-- Header Section -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 class="text-2xl font-display font-bold text-gray-900">Financeiro</h1>
          <p class="text-gray-500 text-sm mt-1">Gerencie o fluxo de caixa do seu negócio.</p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2">
            <!-- Date Range Shortcuts -->
            <div class="flex items-center bg-white rounded-md border border-gray-200 p-1 shadow-sm">
               <Button 
                label="Mês" 
                size="small" 
                severity="secondary" 
                variant="text" 
                @click="setRange('month')"
                class="!px-3 !py-1"
              />
              <div class="w-px h-4 bg-gray-200 mx-1"></div>
              <DatePicker 
                v-model="dateRange" 
                selectionMode="range" 
                :manualInput="false"
                dateFormat="dd/mm/yy"
                placeholder="Selecione o período"
                class="!border-0 !shadow-none"
                inputClass="!border-0 !shadow-none !text-sm !text-gray-600 !p-0 !w-48"
              />
            </div>
          
            <!-- Actions -->
            <Button 
              label="Exportar" 
              icon="pi pi-download" 
              severity="secondary" 
              outlined 
            />
            
            <Button 
              label="Nova Receita" 
              icon="pi pi-arrow-up-right" 
              severity="success" 
              @click="openNewTransaction('income')"
            />
            <Button 
              label="Nova Despesa" 
              icon="pi pi-arrow-down-right" 
              severity="danger" 
              outlined
              @click="openNewTransaction('expense')"
            />
          </div>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Income Card -->
        <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group transition-all hover:shadow-md">
          <div class="flex justify-between items-start mb-4">
            <div class="p-3 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp class="w-6 h-6" />
            </div>
            <span class="text-xs font-medium bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full flex items-center gap-1">
              <ArrowUpRight class="w-3 h-3" /> +12%
            </span>
          </div>
          <p class="text-gray-500 text-sm font-medium">Receitas Totais</p>
          <h3 class="text-3xl font-display font-bold text-gray-900 mt-1">{{ formatCurrency(summary.income) }}</h3>
          <div class="absolute bottom-0 left-0 w-full h-1 bg-emerald-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500"></div>
        </div>

        <!-- Expense Card -->
        <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm relative overflow-hidden group transition-all hover:shadow-md">
          <div class="flex justify-between items-start mb-4">
            <div class="p-3 rounded-xl bg-rose-50 text-rose-600">
              <TrendingDown class="w-6 h-6" />
            </div>
            <span class="text-xs font-medium bg-rose-50 text-rose-700 px-2 py-1 rounded-full flex items-center gap-1">
              <ArrowDownRight class="w-3 h-3" /> +5%
            </span>
          </div>
          <p class="text-gray-500 text-sm font-medium">Despesas Totais</p>
          <h3 class="text-3xl font-display font-bold text-gray-900 mt-1">{{ formatCurrency(summary.expenses) }}</h3>
          <div class="absolute bottom-0 left-0 w-full h-1 bg-rose-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500"></div>
        </div>

        <!-- Profit Card -->
        <div class="bg-gray-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
          <div class="absolute top-0 right-0 p-8 opacity-10 transform translate-x-2 -translate-y-2">
            <Wallet class="w-32 h-32" />
          </div>
          <div class="relative z-10">
            <div class="flex justify-between items-start mb-4">
              <div class="p-3 rounded-xl bg-white/10 text-emerald-400 backdrop-blur-sm">
                <Wallet class="w-6 h-6" />
              </div>
            </div>
            <p class="text-gray-400 text-sm font-medium">Lucro Líquido</p>
            <h3 class="text-3xl font-display font-bold mt-1">{{ formatCurrency(summary.profit) }}</h3>
            <p class="text-sm text-gray-400 mt-2 flex items-center gap-2">
              <span class="w-2 h-2 rounded-full" :class="summary.profit >= 0 ? 'bg-emerald-500' : 'bg-rose-500'"></span>
              Margem de {{ summary.income > 0 ? ((summary.profit / summary.income) * 100).toFixed(1) : 0 }}%
            </p>
          </div>
        </div>
      </div>

      <!-- Content Grid: Chart & History -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <!-- Left Column: Chart -->
        <div class="xl:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div class="flex items-center justify-between mb-6">
             <h3 class="font-display font-bold text-gray-900 text-lg">Fluxo de Caixa</h3>
             <div class="flex gap-2">
               <span class="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                 <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Receitas
               </span>
               <span class="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                 <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Despesas
               </span>
             </div>
          </div>
          <div class="h-80 w-full">
            <Line :data="chartData" :options="chartOptions" />
          </div>
        </div>

        <!-- Right Column: Unified History List -->
        <div class="xl:col-span-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col h-[450px]">
           <div class="p-5 border-b border-gray-50 flex flex-col gap-3">
             <div class="flex justify-between items-center">
               <h3 class="font-display font-bold text-gray-900 text-lg">Histórico</h3>
               <span class="text-xs text-gray-400">{{ filteredTransactions.length }} transações</span>
             </div>
             <!-- Quick Search -->
             <div class="relative w-full">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <InputText v-model="globalFilter" placeholder="Buscar transação..." class="!pl-10 !w-full !py-2 !text-sm !rounded-lg" />
             </div>
           </div>
           
           <div class="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
             <div v-for="transaction in filteredTransactions" :key="transaction.id" class="p-3 hover:bg-gray-50 rounded-xl transition-colors flex items-center justify-between group cursor-pointer border border-transparent hover:border-gray-100">
                <div class="flex items-center gap-3 min-w-0">
                   <div 
                    class="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all"
                    :class="transaction.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'"
                   >
                      <component :is="transaction.type === 'income' ? ArrowUpRight : ArrowDownRight" class="w-5 h-5" />
                   </div>
                   <div class="min-w-0">
                     <p class="text-sm font-bold text-gray-900 truncate">{{ transaction.description }}</p>
                     <div class="flex items-center gap-2 text-xs text-gray-500">
                       <span>{{ formatDate(transaction.date) }}</span>
                       <span class="w-1 h-1 rounded-full bg-gray-300"></span>
                       <span class="truncate">{{ transaction.category }}</span>
                     </div>
                   </div>
                </div>
                <span class="font-bold text-sm whitespace-nowrap pl-2" :class="transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'">
                  {{ transaction.type === 'income' ? '+' : '-' }} {{ formatCurrency(transaction.amount) }}
                </span>
             </div>
             
             <div v-if="filteredTransactions.length === 0" class="h-full flex flex-col items-center justify-center text-gray-400 p-4">
               <Search class="w-8 h-8 mb-2 opacity-20" />
               <p class="text-sm">Nenhuma transação encontrada.</p>
             </div>
           </div>
        </div>
      </div>
    </div>

    <!-- Transaction Modal -->
    <TransactionModal 
      v-model:show="showTransactionModal"
      :type="transactionType"
    />
  </AppLayout>
</template>

<style scoped>
/* Custom scrollbar for the list */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #F3F4F6;
  border-radius: 20px;
}
.custom-scrollbar:hover::-webkit-scrollbar-thumb {
  background-color: #E5E7EB;
}
</style>
