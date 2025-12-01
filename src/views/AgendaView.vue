<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import AppLayout from '../components/AppLayout.vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { 
  format, 
  addDays, 
  subDays, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval,
  isSameDay,
  isToday,
  isSameMonth,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  addMinutes,
  parseISO,
  differenceInMinutes
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus,
  Clock,
  User,
  Phone,
  Scissors,
  MapPin,
  Repeat,
  CreditCard,
  FileText,
  MoreVertical,
  Trash2,
  Edit3,
  Check,
  X as XIcon,
  MessageCircle,
  Calendar as CalendarIcon
} from 'lucide-vue-next'

// Composables
const confirm = useConfirm()
const toast = useToast()
const { 
  appointments, 
  clients,
  services,
  getClient, 
  getService,
  addAppointment,
  updateAppointment,
  deleteAppointment
} = useData()

// ============ STATE ============
const currentDate = ref(new Date())
const viewMode = ref('week')
const drawerVisible = ref(false)
const editingId = ref(null)
const selectedAppointment = ref(null)
const appointmentMenu = ref()

// Form
const form = ref(getEmptyForm())

function getEmptyForm() {
  return {
    clientId: null,
    services: [],
    date: new Date(),
    startTime: new Date(new Date().setHours(9, 0, 0, 0)),
    duration: 60,
    notes: '',
    address: '',
    isRepeating: false,
    collectDeposit: false
  }
}

// ============ COMPUTED ============

// View mode options
const viewOptions = [
  { label: 'Dia', value: 'day' },
  { label: 'Semana', value: 'week' },
  { label: 'Mês', value: 'month' }
]

// Hours for the grid (7am - 9pm)
const hours = Array.from({ length: 15 }, (_, i) => i + 7)

// Week days
const weekDays = computed(() => {
  if (viewMode.value === 'day') {
    return [currentDate.value]
  }
  const start = startOfWeek(currentDate.value, { weekStartsOn: 0 })
  const end = endOfWeek(currentDate.value, { weekStartsOn: 0 })
  return eachDayOfInterval({ start, end })
})

const monthDays = computed(() => {
  const start = startOfWeek(startOfMonth(currentDate.value), { weekStartsOn: 0 })
  const end = endOfWeek(endOfMonth(currentDate.value), { weekStartsOn: 0 })
  return eachDayOfInterval({ start, end })
})

// Header title
const headerTitle = computed(() => {
  if (viewMode.value === 'day') {
    return format(currentDate.value, "EEEE, d 'de' MMMM", { locale: ptBR })
  }
  if (viewMode.value === 'month') {
    return format(currentDate.value, 'MMMM yyyy', { locale: ptBR })
  }
  const start = weekDays.value[0]
  const end = weekDays.value[6]
  return `${format(start, 'd')} - ${format(end, 'd')} de ${format(end, 'MMMM yyyy', { locale: ptBR })}`
})

// Client options
const clientOptions = computed(() => 
  clients.value.map(c => ({
    label: c.name,
    value: c.id,
    phone: c.phone,
    avatar: c.name.charAt(0).toUpperCase()
  }))
)

// Service options
const serviceOptions = computed(() => 
  services.value.map(s => ({
    label: s.name,
    value: s.id,
    price: s.price,
    duration: s.duration,
    category: s.category
  }))
)

// Duration options (in minutes)
const durationOptions = [
  { label: '15 min', value: 15 },
  { label: '30 min', value: 30 },
  { label: '45 min', value: 45 },
  { label: '1h', value: 60 },
  { label: '1h 15min', value: 75 },
  { label: '1h 30min', value: 90 },
  { label: '1h 45min', value: 105 },
  { label: '2h', value: 120 },
  { label: '2h 30min', value: 150 },
  { label: '3h', value: 180 },
  { label: '3h 30min', value: 210 },
  { label: '4h', value: 240 }
]

// Calculate total from selected services
const servicesTotals = computed(() => {
  const selectedServices = form.value.services.map(id => 
    services.value.find(s => s.id === id)
  ).filter(Boolean)
  
  return {
    duration: selectedServices.reduce((sum, s) => sum + s.duration, 0),
    price: selectedServices.reduce((sum, s) => sum + s.price, 0)
  }
})

// Time display
const startTimeDisplay = computed(() => {
  return format(form.value.startTime, 'HH:mm')
})

const endTimeDisplay = computed(() => {
  const endDate = addMinutes(form.value.startTime, form.value.duration)
  return format(endDate, 'HH:mm')
})

// Appointment menu items
const menuItems = computed(() => [
  {
    label: 'Confirmar',
    icon: 'pi pi-check',
    command: () => confirmAppointment(selectedAppointment.value)
  },
  {
    label: 'Editar',
    icon: 'pi pi-pencil',
    command: () => editAppointment(selectedAppointment.value)
  },
  {
    label: 'WhatsApp',
    icon: 'pi pi-whatsapp',
    command: () => openWhatsApp(selectedAppointment.value)
  },
  { separator: true },
  {
    label: 'Cancelar',
    icon: 'pi pi-times',
    class: 'text-red-600',
    command: () => cancelAppointment(selectedAppointment.value)
  }
])

// ============ METHODS ============

// Calendar attributes for VCalendar
const calendarAttributes = computed(() => {
  return [
    // Today indicator
    {
      key: 'today',
      highlight: {
        color: 'rose',
        fillMode: 'light',
      },
      dates: new Date(),
    },
    // Appointments dots
    ...appointments.value.map(apt => ({
      key: apt.id,
      dot: {
        color: getStatusInfo(apt.status).color.replace('bg-', '').replace('-500', ''),
        class: getStatusInfo(apt.status).color
      },
      dates: parseISO(apt.date),
      customData: apt,
    }))
  ]
})

function onDayClick(day) {
  currentDate.value = day.date
}

function getEndTime(appointment) {
  const [hours, minutes] = appointment.time.split(':').map(Number)
  const start = new Date()
  start.setHours(hours, minutes, 0, 0)
  const service = getService(appointment.serviceId)
  const duration = service?.duration || 60
  const end = addMinutes(start, duration)
  return format(end, 'HH:mm')
}

// Navigation
function goToToday() {
  currentDate.value = new Date()
}

function navigatePrevious() {
  if (viewMode.value === 'day') {
    currentDate.value = subDays(currentDate.value, 1)
  } else if (viewMode.value === 'month') {
    currentDate.value = subMonths(currentDate.value, 1)
  } else {
    currentDate.value = subWeeks(currentDate.value, 1)
  }
}

function navigateNext() {
  if (viewMode.value === 'day') {
    currentDate.value = addDays(currentDate.value, 1)
  } else if (viewMode.value === 'month') {
    currentDate.value = addMonths(currentDate.value, 1)
  } else {
    currentDate.value = addWeeks(currentDate.value, 1)
  }
}

// Get appointments for a specific day
function getAppointmentsForDay(day) {
  const dateStr = format(day, 'yyyy-MM-dd')
  return appointments.value
    .filter(apt => apt.date === dateStr)
    .sort((a, b) => a.time.localeCompare(b.time))
}

// Get appointments for a specific day and hour
function getAppointmentsAt(day, hour) {
  const dateStr = format(day, 'yyyy-MM-dd')
  return appointments.value.filter(apt => {
    if (apt.date !== dateStr) return false
    const [aptHour] = apt.time.split(':').map(Number)
    return aptHour === hour
  })
}

// Get appointment height based on duration
function getAppointmentStyle(appointment) {
  const service = getService(appointment.serviceId)
  const duration = service?.duration || 60
  const height = (duration / 60) * 64 // 64px per hour
  return {
    height: `${height - 4}px`,
    minHeight: '28px'
  }
}

// Get status info
function getStatusInfo(status) {
  const statusMap = {
    pending: { color: 'bg-rose', text: 'Pendente' },
    confirmed: { color: 'bg-emerald-500', text: 'Confirmado' },
    completed: { color: 'bg-blue-500', text: 'Concluído' },
    cancelled: { color: 'bg-gray-400', text: 'Cancelado' },
    'no-show': { color: 'bg-amber-500', text: 'Faltou' }
  }
  return statusMap[status] || statusMap.pending
}

// Open drawer for new appointment
function openNewAppointment(day = null, hour = null, event = null) {
  editingId.value = null
  form.value = getEmptyForm()
  
  if (day) {
    form.value.date = day
  }
  if (hour !== null) {
    // Calculate exact minutes if event is provided
    let minutes = 0
    if (event) {
      const rect = event.currentTarget.getBoundingClientRect()
      const offsetY = event.clientY - rect.top
      // 64px height per hour, round to nearest 5 min
      minutes = Math.round((offsetY / 64) * 60 / 5) * 5
      if (minutes === 60) minutes = 55
    }
    const time = new Date()
    time.setHours(hour, minutes, 0, 0)
    form.value.startTime = time
  }
  
  drawerVisible.value = true
}

// Edit appointment
function editAppointment(appointment) {
  editingId.value = appointment.id
  const [hours, minutes] = appointment.time.split(':').map(Number)
  const service = getService(appointment.serviceId)
  
  form.value = {
    clientId: appointment.clientId,
    services: [appointment.serviceId],
    date: parseISO(appointment.date),
    startTime: new Date(new Date().setHours(hours, minutes, 0, 0)),
    duration: service?.duration || 60,
    notes: appointment.notes || '',
    address: appointment.address || '',
    isRepeating: false,
    collectDeposit: false
  }
  
  drawerVisible.value = true
}

// Save appointment
function saveAppointment() {
  if (!form.value.clientId) {
    toast.error('Selecione um cliente')
    return
  }
  if (!form.value.services.length) {
    toast.error('Adicione pelo menos um serviço')
    return
  }

  const timeStr = format(form.value.startTime, 'HH:mm')
  
  const data = {
    clientId: form.value.clientId,
    serviceId: form.value.services[0],
    date: format(form.value.date, 'yyyy-MM-dd'),
    time: timeStr,
    notes: form.value.notes,
    address: form.value.address,
    status: 'pending'
  }

  if (editingId.value) {
    updateAppointment(editingId.value, data)
    toast.success('Agendamento atualizado!')
  } else {
    addAppointment(data)
    toast.success('Agendamento criado com sucesso!')
  }

  drawerVisible.value = false
}

// Show appointment menu
function showAppointmentMenu(event, appointment) {
  event.stopPropagation()
  selectedAppointment.value = appointment
  appointmentMenu.value.toggle(event)
}

// Confirm appointment
function confirmAppointment(appointment) {
  updateAppointment(appointment.id, { ...appointment, status: 'confirmed' })
  toast.success('Agendamento confirmado!')
}

// Cancel appointment
function cancelAppointment(appointment) {
  confirm.require({
    message: 'Tem certeza que deseja cancelar este agendamento?',
    header: 'Cancelar Agendamento',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Não',
    acceptLabel: 'Sim, cancelar',
    acceptClass: 'p-button-danger',
    accept: () => {
      updateAppointment(appointment.id, { ...appointment, status: 'cancelled' })
      toast.success('Agendamento cancelado')
    }
  })
}

// Open WhatsApp
function openWhatsApp(appointment) {
  const client = getClient(appointment.clientId)
  if (client?.phone) {
    const phone = client.phone.replace(/\D/g, '')
    const message = encodeURIComponent(`Olá ${client.name}! Confirmando seu agendamento.`)
    window.open(`https://wa.me/55${phone}?text=${message}`, '_blank')
  }
}

// Update duration when services change
watch(() => form.value.services, (newServices) => {
  if (newServices.length > 0) {
    form.value.duration = servicesTotals.value.duration
  }
}, { deep: true })

// Stats
const todayStats = computed(() => {
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayApts = appointments.value.filter(a => a.date === today)
  const confirmed = todayApts.filter(a => a.status === 'confirmed').length
  const pending = todayApts.filter(a => a.status === 'pending').length
  const total = todayApts.reduce((sum, a) => {
    const service = getService(a.serviceId)
    return sum + (service?.price || 0)
  }, 0)
  
  return { total: todayApts.length, confirmed, pending, revenue: total }
})
</script>

<template>
  <AppLayout>
    <div class="h-[calc(100vh-3.5rem-3rem)] flex flex-col">
      <!-- Header -->
      <div class="bg-white rounded-t-2xl border-b border-soft-gray px-4 lg:px-6 py-4">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <!-- Left: Title and Navigation -->
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2 bg-warm-gray/30 rounded-lg p-1">
              <button 
                @click="navigatePrevious"
                class="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm text-jade transition-all"
              >
                <ChevronLeft class="w-5 h-5" />
              </button>
              <button 
                @click="goToToday"
                class="px-3 h-8 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm text-sm font-medium text-jade transition-all"
              >
                Hoje
              </button>
              <button 
                @click="navigateNext"
                class="w-8 h-8 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm text-jade transition-all"
              >
                <ChevronRight class="w-5 h-5" />
              </button>
            </div>
            <h2 class="font-display text-lg lg:text-xl font-bold text-jade capitalize">
              {{ headerTitle }}
            </h2>
          </div>

          <!-- Right: Controls -->
          <div class="flex items-center gap-3">
            <!-- View Toggle -->
            <SelectButton 
              v-model="viewMode" 
              :options="viewOptions" 
              optionLabel="label" 
              optionValue="value"
              :allowEmpty="false"
            />

            <!-- Add Button -->
            <button 
              @click="openNewAppointment()"
              class="flex items-center gap-2 px-4 py-2.5 bg-jade hover:bg-jade-light text-white text-sm font-medium rounded-xl transition-colors"
            >
              <Plus class="w-4 h-4" />
              Marcar agendamento
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="flex-1 flex lg:flex-row gap-4 px-4 lg:px-6 py-4 relative overflow-hidden">
        <!-- Mobile Calendar View (VCalendar) -->
        <div class="lg:hidden flex-1 bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 h-full flex flex-col">
          <div class="p-4 border-b border-soft-gray bg-white">
            <VCalendar 
              expanded
              borderless
              transparent
              :attributes="calendarAttributes"
              @dayclick="onDayClick"
              color="rose"
            />
          </div>
          
          <!-- Selected Day Appointments -->
          <div class="flex-1 overflow-y-auto p-4 bg-gray-50/50">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-display font-bold text-jade">
                {{ format(currentDate, "d 'de' MMMM", { locale: ptBR }) }}
              </h3>
              <span class="text-xs text-jade/50 font-medium">{{ getAppointmentsForDay(currentDate).length }} agendamentos</span>
            </div>

            <div class="space-y-3">
              <div 
                v-for="apt in getAppointmentsForDay(currentDate)" 
                :key="apt.id"
                class="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-4"
                @click="editAppointment(apt)"
              >
                <div class="flex flex-col items-center justify-center min-w-[3.5rem] px-2 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
                  <span class="text-xs font-bold text-jade">{{ apt.time }}</span>
                  <span class="text-[10px] text-gray-400">to {{ getEndTime(apt) }}</span>
                </div>
                
                <div class="flex-1 min-w-0">
                  <h4 class="font-bold text-jade truncate">{{ getClient(apt.clientId)?.name }}</h4>
                  <p class="text-xs text-jade/60 truncate">{{ getService(apt.serviceId)?.name }}</p>
                </div>

                <div 
                  class="w-2 h-2 rounded-full shrink-0"
                  :class="getStatusInfo(apt.status).color.replace('bg-', 'bg-')"
                ></div>
              </div>

              <div v-if="getAppointmentsForDay(currentDate).length === 0" class="text-center py-8 text-gray-400">
                <p class="text-sm">Nenhum agendamento para este dia</p>
                <Button 
                  label="Novo Agendamento" 
                  text 
                  size="small" 
                  class="mt-2 !text-rose"
                  @click="openNewAppointment(currentDate)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Desktop Calendar Area -->
        <div class="hidden lg:flex flex-1 bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 h-full flex-col">
          <!-- Month View -->
          <div v-if="viewMode === 'month'" class="flex-1 overflow-auto">
            <div class="grid grid-cols-7 border-b border-r border-soft-gray bg-white min-w-[800px] h-full">
              <!-- Headers -->
              <div v-for="day in ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']" :key="day" class="p-3 text-center border-b border-r border-soft-gray last:border-r-0 bg-warm-gray/30 sticky top-0 z-10">
                  <span class="text-sm font-semibold text-jade">{{ day }}</span>
              </div>
              
              <!-- Days -->
              <div 
                v-for="day in monthDays" 
                :key="day.toISOString()"
                class="min-h-[100px] p-2 border-b border-r border-soft-gray last:border-r-0 hover:bg-rose-pale/10 transition-colors cursor-pointer relative group"
                :class="{ 'bg-rose-pale/20': isToday(day), 'bg-gray-50/50': !isSameMonth(day, currentDate) }"
                @click="openNewAppointment(day)"
              >
                  <div class="flex justify-between items-start mb-2">
                    <span 
                      class="text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full"
                      :class="[
                        isToday(day) ? 'bg-rose text-white' : 'text-jade',
                        !isSameMonth(day, currentDate) ? 'opacity-40' : ''
                      ]"
                    >
                      {{ format(day, 'd') }}
                    </span>
                    <button 
                        class="w-6 h-6 flex items-center justify-center rounded hover:bg-jade/10 text-jade/40 opacity-0 group-hover:opacity-100 transition-opacity"
                        @click.stop="openNewAppointment(day)"
                      >
                        <Plus class="w-3 h-3" />
                      </button>
                  </div>

                  <!-- Appointments List -->
                  <div class="space-y-1">
                    <div 
                        v-for="apt in getAppointmentsForDay(day)" 
                        :key="apt.id"
                        class="px-1.5 py-0.5 rounded text-[10px] truncate cursor-pointer hover:opacity-80 text-white border-l-2 border-black/10"
                        :class="getStatusInfo(apt.status).color"
                        @click.stop="editAppointment(apt)"
                        :title="`${apt.time} - ${getClient(apt.clientId)?.name} - ${getService(apt.serviceId)?.name}`"
                    >
                        <span class="font-medium">{{ apt.time }}</span> {{ getClient(apt.clientId)?.name }}
                    </div>
                  </div>
              </div>
            </div>
          </div>

          <div v-else class="h-full overflow-auto flex-1 flex flex-col">
          <div class="min-w-[800px] h-full flex flex-col">
            <!-- Days Header -->
            <div 
              class="grid border-b border-soft-gray sticky top-0 bg-white z-20 shrink-0"
              :style="{ gridTemplateColumns: `60px repeat(${weekDays.length}, 1fr)` }"
            >
              <div class="p-3 border-r border-soft-gray"></div>
              <div 
                v-for="day in weekDays" 
                :key="day.toISOString()"
                class="p-3 text-center border-r border-soft-gray/50 last:border-r-0 transition-colors"
                :class="{ 'bg-rose-pale/50': isToday(day) }"
              >
                <p class="text-xs font-medium text-jade/50 uppercase tracking-wide">
                  {{ format(day, 'EEE', { locale: ptBR }) }}
                </p>
                <p 
                  class="text-xl font-bold mt-0.5"
                  :class="isToday(day) ? 'text-rose' : 'text-jade'"
                >
                  {{ format(day, 'd') }}
                </p>
              </div>
            </div>

            <!-- Time Grid -->
            <div class="relative">
              <!-- Current time indicator -->
              <div 
                v-if="weekDays.some(d => isToday(d))"
                class="absolute left-0 right-0 z-10 pointer-events-none"
                :style="{ top: `${((new Date().getHours() - 7) * 64) + (new Date().getMinutes() * 64 / 60)}px` }"
              >
                <div class="flex items-center">
                  <div class="w-2 h-2 rounded-full bg-rose -ml-1"></div>
                  <div class="flex-1 h-0.5 bg-rose"></div>
                </div>
              </div>

              <!-- Hour rows -->
              <div 
                v-for="hour in hours" 
                :key="hour"
                class="grid border-b border-soft-gray/30"
                :style="{ gridTemplateColumns: `60px repeat(${weekDays.length}, 1fr)` }"
              >
                <!-- Time label -->
                <div class="h-16 flex items-start justify-end pr-3 pt-1 border-r border-soft-gray">
                  <span class="text-xs font-medium text-jade/40">
                    {{ format(new Date(2000, 0, 1, hour), 'h a') }}
                  </span>
                </div>

                <!-- Day cells -->
                <div 
                  v-for="day in weekDays" 
                  :key="`${day.toISOString()}-${hour}`"
                  class="h-16 border-r border-soft-gray/30 last:border-r-0 relative group cursor-pointer"
                  :class="{ 'bg-rose-pale/20': isToday(day) }"
                  @click="openNewAppointment(day, hour, $event)"
                >
                  <!-- Hover state -->
                  <div class="absolute inset-0 bg-jade/5 opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div class="absolute inset-1 border-2 border-dashed border-jade/30 rounded-lg flex items-center justify-center">
                      <div class="flex items-center gap-1.5 text-jade/60">
                        <Plus class="w-4 h-4" />
                        <span class="text-xs font-medium">{{ hour }}:00</span>
                      </div>
                    </div>
                  </div>

                  <!-- Appointments -->
                  <div 
                    v-for="apt in getAppointmentsAt(day, hour)"
                    :key="apt.id"
                    class="absolute left-1 right-1 top-0.5 rounded-lg p-2 cursor-pointer shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all z-10 overflow-hidden"
                    :class="getStatusInfo(apt.status).color"
                    :style="getAppointmentStyle(apt)"
                    @click.stop="editAppointment(apt)"
                  >
                    <div class="flex items-start justify-between gap-1">
                      <div class="min-w-0 flex-1">
                        <p class="text-xs font-semibold text-white truncate">
                          {{ getClient(apt.clientId)?.name }}
                        </p>
                        <p class="text-[10px] text-white/80 truncate">
                          {{ apt.time }} • {{ getService(apt.serviceId)?.name }}
                        </p>
                      </div>
                      <button 
                        class="w-5 h-5 flex items-center justify-center rounded hover:bg-white/20 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        @click.stop="showAppointmentMenu($event, apt)"
                      >
                        <MoreVertical class="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

          <!-- Appointment Panel -->
          <div 
            class="fixed inset-0 z-50 bg-white flex flex-col transition-transform duration-300 lg:static lg:z-auto lg:w-[360px] lg:flex lg:bg-transparent lg:border-l lg:border-soft-gray lg:shadow-none lg:rounded-none lg:transform-none"
            :class="drawerVisible ? 'translate-y-0' : 'translate-y-full lg:translate-y-0'"
          >
            <div class="h-full bg-white lg:rounded-2xl lg:border lg:border-soft-gray flex flex-col shadow-2xl lg:shadow-none">
              <div class="border-b border-soft-gray px-5 py-4 flex items-center justify-between shrink-0 bg-white">
              <div>
                <p class="font-display text-lg font-bold text-jade">
                  {{ editingId ? 'Editar Agendamento' : 'Novo Agendamento' }}
                </p>
                <p class="text-xs text-jade/60" v-if="drawerVisible">
                  Preencha os detalhes abaixo
                </p>
              </div>
              <Button 
                icon="pi pi-times"
                text
                rounded
                class="!text-jade/50 hover:!bg-warm-gray"
                @click="drawerVisible = false"
              />
            </div>

            <template v-if="drawerVisible">
              <div class="flex-1 flex flex-col min-h-0">
                <div class="flex-1 overflow-y-auto p-5 space-y-5">
            <!-- Date -->
            <div>
              <label class="block text-sm font-medium text-jade mb-2">
                <CalendarIcon class="w-4 h-4 inline mr-1.5" />
                Data
              </label>
              <DatePicker 
                v-model="form.date"
                dateFormat="dd/mm/yy"
                showIcon
                fluid
                :minDate="new Date()"
              />
            </div>

            <!-- Time -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  <Clock class="w-4 h-4 inline mr-1.5" />
                  Horário
                </label>
                <DatePicker 
                  v-model="form.startTime"
                  timeOnly
                  hourFormat="24"
                  showIcon
                  fluid
                  :stepMinute="5"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-jade mb-2">
                  Duração
                </label>
                <Select
                  v-model="form.duration"
                  :options="durationOptions"
                  optionLabel="label"
                  optionValue="value"
                  fluid
                />
              </div>
            </div>

            <!-- Time preview -->
            <div class="flex items-center gap-3 p-3 bg-warm-gray rounded-xl">
              <Clock class="w-4 h-4 text-jade/50" />
              <span class="text-sm text-jade">
                {{ startTimeDisplay }} - {{ endTimeDisplay }}
              </span>
              <Tag 
                :value="`${form.duration} min`"
                severity="secondary"
                class="ml-auto"
              />
            </div>

            <Divider />

            <!-- Client -->
            <div>
              <label class="block text-sm font-medium text-jade mb-2">
                <User class="w-4 h-4 inline mr-1.5" />
                Cliente
              </label>
              <Select
                v-model="form.clientId"
                :options="clientOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Selecione o cliente"
                filter
                filterPlaceholder="Buscar..."
                showClear
                fluid
              >
                <template #value="{ value, placeholder }">
                  <div v-if="value" class="flex items-center gap-2">
                    <Avatar 
                      :label="clientOptions.find(c => c.value === value)?.avatar"
                      shape="circle"
                      class="!w-7 !h-7 !bg-rose-muted !text-rose"
                    />
                    <span>{{ clientOptions.find(c => c.value === value)?.label }}</span>
                  </div>
                  <span v-else class="text-gray-400">{{ placeholder }}</span>
                </template>
                <template #option="{ option }">
                  <div class="flex items-center gap-3">
                    <Avatar 
                      :label="option.avatar"
                      shape="circle"
                      class="!w-8 !h-8 !bg-rose-muted !text-rose"
                    />
                    <div>
                      <p class="font-medium">{{ option.label }}</p>
                      <p class="text-xs text-jade/50">{{ option.phone }}</p>
                    </div>
                  </div>
                </template>
              </Select>
            </div>

            <!-- Services -->
            <div>
              <label class="block text-sm font-medium text-jade mb-2">
                <Scissors class="w-4 h-4 inline mr-1.5" />
                Serviços
              </label>
              <MultiSelect
                v-model="form.services"
                :options="serviceOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Adicionar serviços"
                filter
                filterPlaceholder="Buscar..."
                fluid
                      :pt="{
                        labelContainer: { class: '!p-0' }
                      }"
                    >
                      <template #value="{ value, placeholder }">
                        <div class="flex items-center px-4 py-3">
                          <span v-if="value && value.length" class="truncate">
                            {{ value.map(id => serviceOptions.find(s => s.value === id)?.label).join(', ') }}
                          </span>
                          <span v-else class="text-gray-400">{{ placeholder }}</span>
                        </div>
                      </template>
                <template #option="{ option }">
                  <div class="flex items-center justify-between w-full py-1">
                    <div>
                      <p class="font-medium">{{ option.label }}</p>
                      <p class="text-xs text-jade/50">{{ option.category }}</p>
                    </div>
                    <div class="text-right">
                      <p class="font-semibold text-jade">R$ {{ option.price }}</p>
                      <p class="text-xs text-jade/50">{{ option.duration }} min</p>
                    </div>
                  </div>
                </template>
                      <template #footer>
                        <div class="p-2 border-t border-gray-200">
                          <Button 
                            fluid 
                            severity="secondary" 
                            text 
                            size="small" 
                            class="!justify-start"
                          >
                            <Plus class="w-3.5 h-3.5 mr-2" />
                            Novo Serviço
                          </Button>
                        </div>
                      </template>
              </MultiSelect>

              <!-- Services total -->
              <div 
                v-if="form.services.length"
                class="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200"
              >
                <div class="flex items-center justify-between text-sm">
                  <span class="text-emerald-700">Total dos serviços:</span>
                  <div class="text-right">
                    <span class="font-bold text-emerald-700">R$ {{ servicesTotals.price.toFixed(2) }}</span>
                    <span class="text-emerald-600 text-xs ml-2">({{ servicesTotals.duration }} min)</span>
                  </div>
                </div>
              </div>
            </div>

            <Divider />

            <!-- Notes -->
            <div>
              <label class="block text-sm font-medium text-jade mb-2">
                <FileText class="w-4 h-4 inline mr-1.5" />
                Observações
              </label>
              <Textarea 
                v-model="form.notes"
                rows="3"
                placeholder="Notas sobre o atendimento..."
                fluid
              />
            </div>
          </div>

                <div class="p-5 border-t border-soft-gray bg-white mt-auto rounded-b-2xl">
            <div class="flex gap-3">
              <Button 
                label="Cancelar"
                outlined
                @click="drawerVisible = false"
                class="flex-1"
              />
              <button 
                @click="saveAppointment"
                class="flex-1 flex items-center justify-center gap-2 py-3 bg-jade hover:bg-jade-light text-white font-medium rounded-xl transition-colors"
              >
                <Check class="w-4 h-4" />
                {{ editingId ? 'Salvar' : 'Agendar' }}
              </button>
            </div>
          </div>
        </div>
            </template>

            <template v-else>
              <div class="hidden lg:flex flex-1 flex-col items-center justify-center text-center px-6 text-gray-400 py-12">
                <CalendarIcon class="w-12 h-12 mb-3 opacity-50" />
                <p class="font-medium mb-1">Nenhum horário selecionado</p>
                <p class="text-sm opacity-70 max-w-[200px]">
                  Selecione um horário no calendário para iniciar um agendamento.
                </p>
              </div>
            </template>
          </div>
        </div>
      </div>

      <!-- Appointment Context Menu -->
      <Menu ref="appointmentMenu" :model="menuItems" popup />

      <!-- Confirm Dialog -->
      <ConfirmDialog />
    </div>
  </AppLayout>
</template>

<style scoped>
/* Panel animation */
.panel-enter-active,
.panel-leave-active {
  transition: opacity 0.3s ease;
}

.panel-enter-active .animate-slideIn,
.panel-leave-active .animate-slideIn {
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
}

.panel-enter-from .animate-slideIn,
.panel-leave-to .animate-slideIn {
  transform: translateX(100%);
}

.animate-slideIn {
  animation: slideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #e8e6e3;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #d1cfc9;
}
</style>
