<script setup>
import { ref, computed, onMounted, onUnmounted, reactive, watch } from 'vue'
import { useData } from '../stores/data'
import { useAuth } from '../stores/auth'
import { Swiper, SwiperSlide } from 'swiper/vue'
import 'swiper/css'
import { format, addDays, startOfToday, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  Clock, 
  Check, 
  Star, 
  MapPin, 
  Phone, 
  Instagram, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight,
  MessageCircle,
  Share2,
  Navigation,
  X,
  Trash2,
  User,
  Smartphone,
  CheckCircle2,
  Plus,
  Wallet
} from 'lucide-vue-next'

const { user } = useAuth()
const { services, packages, catalogSettings } = useData()

const visibleServices = computed(() => services.value.filter(s => s.visibleInCatalog))
const visiblePackages = computed(() => packages.value.filter(p => p.visibleInCatalog))

// Cart Logic
const cart = ref([])

function toggleCartItem(item, type) {
  const index = cart.value.findIndex(i => i.id === item.id && i.type === type)
  if (index > -1) {
    cart.value.splice(index, 1)
  } else {
    cart.value.push({ ...item, type })
  }
}

function isInCart(item, type) {
  return cart.value.some(i => i.id === item.id && i.type === type)
}

const cartTotal = computed(() => {
  return cart.value.reduce((sum, item) => sum + item.price, 0)
})

const cartCount = computed(() => cart.value.length)

// Scheduling Logic
const isScheduling = ref(false)
const step = ref(1)
const selectedDate = ref(new Date())
const selectedTime = ref(null)
const customer = reactive({
  name: '',
  phone: ''
})
const timeSlots = ref([])
const drawerPosition = ref('bottom')
const drawerClass = ref('!h-[95vh] !rounded-t-[2rem]')

function updateDrawerConfig() {
  if (window.innerWidth >= 1024) {
    drawerPosition.value = 'right'
    drawerClass.value = '!w-[450px]'
  } else {
    drawerPosition.value = 'bottom'
    drawerClass.value = '!h-[95vh] !rounded-t-[2rem]'
  }
}

function generateTimeSlots() {
  const slots = []
  let start = 9 // 9:00
  const end = 19 // 19:00
  
  while (start < end) {
    const hour = Math.floor(start)
    const minute = (start % 1) * 60
    const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    
    // Simple random availability for demo
    const isAvailable = Math.random() > 0.3
    
    slots.push({ time, available: isAvailable })
    start += 0.5 // 30 min intervals
  }
  timeSlots.value = slots
}

watch(selectedDate, () => {
  selectedTime.value = null
  generateTimeSlots()
})

function openScheduling() {
  if (cart.value.length === 0) return
  step.value = 1
  isScheduling.value = true
  generateTimeSlots()
}

function nextStep() {
  if (step.value < 4) step.value++
}

function prevStep() {
  if (step.value > 1) step.value--
}

function confirmSchedule() {
  // Here you would save to backend
  nextStep() // Go to success screen
}

function closeScheduling() {
  isScheduling.value = false
  // Reset if confirmed (step 4)
  if (step.value === 4) {
    cart.value = []
    step.value = 1
    customer.name = ''
    customer.phone = ''
    selectedDate.value = new Date()
    selectedTime.value = null
  }
}

// Carousel Logic
const currentSlide = ref(0)
const slides = [
  catalogSettings.value.coverImage,
  'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2574&auto=format&fit=crop'
]
let slideInterval

function nextSlide() {
  currentSlide.value = (currentSlide.value + 1) % slides.length
}

function prevSlide() {
  currentSlide.value = (currentSlide.value - 1 + slides.length) % slides.length
}

onMounted(() => {
  slideInterval = setInterval(nextSlide, 5000)
  generateTimeSlots()
  updateDrawerConfig()
  window.addEventListener('resize', updateDrawerConfig)
})

onUnmounted(() => {
  clearInterval(slideInterval)
  window.removeEventListener('resize', updateDrawerConfig)
})

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

function getContrastColor(hex) {
  if (!hex) return '#000000'
  const r = parseInt(hex.substr(1, 2), 16)
  const g = parseInt(hex.substr(3, 2), 16)
  const b = parseInt(hex.substr(5, 2), 16)
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000
  return yiq >= 128 ? '#000000' : '#ffffff'
}

function formatDateDisplay(date) {
  return format(date, "EEEE, d 'de' MMMM", { locale: ptBR })
}

function shareProfile() {
  if (navigator.share) {
    navigator.share({
      title: user.businessName || 'Beleza VIP',
      text: 'Agende seu horário comigo!',
      url: window.location.href
    })
  }
}
</script>

<template>
  <div class="min-h-screen font-sans bg-gray-50 pb-24 md:pb-0">
    <!-- Mobile Header / Hero -->
    <header class="relative h-[45vh] lg:h-[60vh] bg-gray-900 overflow-hidden">
      <!-- Slideshow -->
      <div 
        v-for="(slide, index) in slides" 
        :key="index"
        class="absolute inset-0 transition-opacity duration-1000 ease-in-out"
        :class="{ 'opacity-100': currentSlide === index, 'opacity-0': currentSlide !== index }"
      >
        <img 
          :src="slide" 
          class="w-full h-full object-cover"
          :class="{ 'scale-110': currentSlide === index }"
          style="transition: transform 6s ease-out"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-gray-900 via-black/20 to-transparent"></div>
        <div 
          class="absolute inset-0 opacity-20 mix-blend-overlay"
          :style="{ backgroundColor: catalogSettings.primaryColor }"
        ></div>
      </div>

      <!-- Navigation (Hidden on mobile for cleanliness) -->
      <div class="hidden lg:flex justify-between absolute inset-0 items-center px-4">
        <button @click="prevSlide" class="p-2 rounded-full bg-black/20 text-white hover:bg-black/40"><ChevronLeft /></button>
        <button @click="nextSlide" class="p-2 rounded-full bg-black/20 text-white hover:bg-black/40"><ChevronRight /></button>
      </div>
    </header>

    <!-- Profile Info Card - Floating Effect -->
    <div class="relative px-4 -mt-12 z-10 container mx-auto max-w-2xl lg:max-w-4xl">
      <div class="bg-white rounded-3xl shadow-xl p-6 text-center relative overflow-hidden pt-8">
        
        <!-- Business Details -->
        <div class="space-y-2">
          <h1 class="text-2xl font-bold text-gray-900 font-display">{{ user?.businessName || 'Beleza VIP' }}</h1>
          
          <div class="flex items-center justify-center gap-2 text-sm text-gray-600">
            <div class="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-100">
              <Star class="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
              <span class="font-bold text-yellow-700">5.0</span>
            </div>
            <span>•</span>
            <span>São Paulo, SP</span>
          </div>
        </div>

        <!-- Quick Actions Grid -->
        <div class="grid grid-cols-4 gap-2 mt-6 pt-6 border-t border-gray-100">
          <button class="flex flex-col items-center gap-2 group">
            <div class="w-10 h-10 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center group-active:scale-95 transition-transform">
              <MessageCircle class="w-5 h-5" />
            </div>
            <span class="text-[10px] font-medium text-gray-500">WhatsApp</span>
          </button>

          <button class="flex flex-col items-center gap-2 group">
            <div class="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-active:scale-95 transition-transform">
              <Navigation class="w-5 h-5" />
            </div>
            <span class="text-[10px] font-medium text-gray-500">Mapa</span>
          </button>

          <button class="flex flex-col items-center gap-2 group">
            <div class="w-10 h-10 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center group-active:scale-95 transition-transform">
              <Instagram class="w-5 h-5" />
            </div>
            <span class="text-[10px] font-medium text-gray-500">Instagram</span>
          </button>

          <button @click="shareProfile" class="flex flex-col items-center gap-2 group">
            <div class="w-10 h-10 rounded-2xl bg-gray-50 text-gray-600 flex items-center justify-center group-active:scale-95 transition-transform">
              <Share2 class="w-5 h-5" />
            </div>
            <span class="text-[10px] font-medium text-gray-500">Links</span>
          </button>
        </div>
      </div>
    </div>

    <main class="container mx-auto max-w-2xl lg:max-w-4xl px-4 py-8 space-y-8">
      
      <!-- Mobile Scrollable Highlights & Promotions (Swiper) -->
      <section v-if="visiblePackages.length > 0">
        <div class="flex items-center justify-between mb-4 px-1">
          <h2 class="text-lg font-bold text-gray-900">Destaques & Promoções</h2>
          <span class="text-xs font-medium text-rose-500 bg-rose-50 px-2 py-1 rounded-full">Ofertas</span>
        </div>

        <swiper
          :slides-per-view="'auto'"
          :space-between="16"
          class="!pb-6 !px-1"
        >
          <swiper-slide 
            v-for="pkg in visiblePackages" 
            :key="pkg.id"
            class="!w-[85vw] sm:!w-[320px] !h-auto"
          >
            <div 
              @click="toggleCartItem(pkg, 'package')"
              class="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative overflow-hidden flex flex-col h-full transition-all active:scale-[0.98] cursor-pointer"
              :class="{ 'ring-2 ring-offset-2': isInCart(pkg, 'package') }"
              :style="{ 
                '--tw-ring-color': catalogSettings.primaryColor
              }"
            >
              <!-- Badge -->
              <div class="absolute top-0 right-0 px-3 py-1.5 rounded-bl-2xl text-[10px] font-bold text-white tracking-wider shadow-sm z-10"
                :style="{ backgroundColor: catalogSettings.primaryColor }">
                DESTAQUE
              </div>
              
              <!-- Decorative Circle -->
              <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-5 z-0"
                :style="{ backgroundColor: catalogSettings.primaryColor }">
              </div>

              <div class="relative z-10 flex-1">
                 <h3 class="font-bold text-xl text-gray-900 mb-2 pr-16">{{ pkg.name }}</h3>
                 <p class="text-sm text-gray-500 line-clamp-2 mb-4 leading-relaxed">{{ pkg.description }}</p>
                 
                 <div class="flex flex-wrap gap-2 mb-4 h-7 overflow-hidden">
                   <span v-for="(service, i) in pkg.services.slice(0, 3)" :key="i" class="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-md border border-gray-100 whitespace-nowrap">
                     {{ service }}
                   </span>
                 </div>
              </div>
              
              <div class="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between relative z-10">
                <div class="flex flex-col">
                  <span class="text-xs text-gray-400 line-through mb-0.5">De {{ formatCurrency(pkg.originalPrice) }}</span>
                  <span class="font-bold text-2xl text-gray-900">{{ formatCurrency(pkg.price) }}</span>
                </div>
                <button 
                  class="px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all"
                  :style="{ 
                    backgroundColor: isInCart(pkg, 'package') ? '#22c55e' : catalogSettings.primaryColor, 
                    color: '#ffffff'
                  }"
                >
                  {{ isInCart(pkg, 'package') ? 'Adicionado' : 'Eu Quero' }}
                </button>
              </div>
            </div>
          </swiper-slide>
        </swiper>
      </section>

      <!-- Services List (Masonry-ish Layout) -->
      <section v-if="visibleServices.length > 0">
        <h2 class="text-lg font-bold text-gray-900 mb-4 px-1">Serviços Disponíveis</h2>
        
        <div class="columns-2 gap-3 space-y-3">
          <div 
            v-for="service in visibleServices" 
            :key="service.id"
            @click="toggleCartItem(service, 'service')"
            class="break-inside-avoid bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col active:scale-[0.98] transition-all cursor-pointer group"
            :class="{ 'ring-2 ring-offset-2': isInCart(service, 'service') }"
            :style="{ '--tw-ring-color': catalogSettings.primaryColor }"
          >
            <!-- Image (Auto Height) -->
            <div class="w-full bg-gray-100 relative">
              <img 
                v-if="service.image" 
                :src="service.image" 
                class="w-full h-auto object-cover"
                @error="(e) => e.target.style.display = 'none'"
              />
              <!-- Fallback if no image or error -->
              <div 
                v-if="!service.image || service.imageError" 
                class="aspect-[4/3] w-full flex items-center justify-center text-3xl font-bold"
                :class="{ 'hidden': service.image && !service.imageError }"
                :style="{ backgroundColor: `${service.color}15`, color: service.color }"
              >
                {{ service.name.charAt(0) }}
              </div>
              
              <!-- Pill Button Overlay (More Explicit) -->
              <div class="absolute bottom-3 right-3">
                 <button 
                  class="px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg transition-all transform group-hover:scale-105"
                  :style="{ 
                    backgroundColor: isInCart(service, 'service') ? '#22c55e' : 'white',
                    color: isInCart(service, 'service') ? 'white' : catalogSettings.primaryColor 
                  }"
                >
                  <component :is="isInCart(service, 'service') ? Check : Plus" class="w-3.5 h-3.5 stroke-[3]" />
                  <span class="text-xs font-bold">{{ isInCart(service, 'service') ? 'Selecionado' : 'Adicionar' }}</span>
                </button>
              </div>
            </div>

            <!-- Info -->
            <div class="p-3">
              <h3 class="font-bold text-gray-900 text-sm leading-snug mb-1">{{ service.name }}</h3>
              <p class="text-xs text-gray-500 mb-2">{{ service.duration }} min</p>
              
              <div class="font-bold text-base" :style="{ color: catalogSettings.primaryColor }">
                {{ formatCurrency(service.price) }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Info Section (Mobile Friendly) -->
      <section class="bg-gray-100 rounded-2xl p-6 space-y-4">
        <h2 class="font-bold text-gray-900">Informações</h2>
        
        <div class="space-y-3 text-sm">
          <div class="flex items-start gap-3">
            <MapPin class="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
            <div>
              <p class="font-medium text-gray-900">Endereço</p>
              <p class="text-gray-500">Av. Paulista, 1000, São Paulo</p>
            </div>
          </div>
          
          <div class="flex items-start gap-3">
            <Clock class="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
            <div>
              <p class="font-medium text-gray-900">Horário de Funcionamento</p>
              <p class="text-gray-500">Seg - Sex: 09h às 19h</p>
              <p class="text-gray-500">Sáb: 09h às 14h</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Safe space for bottom bar -->
      <div class="h-12"></div>
    </main>

    <!-- Sticky Bottom Action Bar (Responsive: Mobile & Desktop) -->
    <div 
      class="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 p-4 pb-6 z-50 flex gap-3 items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)] transition-transform duration-300 lg:max-w-4xl lg:left-1/2 lg:-translate-x-1/2 lg:rounded-t-2xl lg:pb-4"
      :class="{ 'translate-y-full': cartCount === 0 }"
    >
      <div class="flex-1">
        <p class="text-xs text-gray-400 font-medium flex items-center gap-1">
          Agende seu horário
          <span class="bg-gray-100 text-gray-600 px-1.5 rounded text-[10px]">{{ cartCount }} item(s)</span>
        </p>
        <p class="text-sm text-gray-500">Revise na próxima etapa</p>
      </div>
      <button 
        @click="openScheduling"
        class="px-8 py-3.5 rounded-xl font-bold text-sm shadow-lg flex items-center gap-2 transition-transform active:scale-95"
        :style="{ 
          backgroundColor: catalogSettings.primaryColor, 
          color: getContrastColor(catalogSettings.primaryColor)
        }"
      >
        <CalendarIcon class="w-4 h-4" />
        Continuar
      </button>
    </div>

    <!-- Scheduling Drawer (Responsive) -->
    <Drawer 
      v-model:visible="isScheduling" 
      :position="drawerPosition" 
      :class="drawerClass"
      :pt="{
        header: { class: '!hidden' },
        content: { class: '!p-0' },
        mask: { class: '!backdrop-blur-sm' }
      }"
    >
      <div class="flex flex-col h-full bg-gray-50">
        <!-- Custom Header -->
        <div class="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-100 sticky top-0 z-20" :class="{ 'rounded-t-[2rem]': drawerPosition === 'bottom' }">
          <h2 class="font-bold text-lg text-gray-900">
            <span v-if="step === 1">Revisar Pedido</span>
            <span v-else-if="step === 2">Escolha o Horário</span>
            <span v-else-if="step === 3">Finalizar Agendamento</span>
            <span v-else>Confirmado!</span>
          </h2>
          <button @click="closeScheduling" class="p-2 bg-gray-50 rounded-full text-gray-500 hover:bg-gray-100">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Content -->
        <div class="flex-1 overflow-y-auto p-6 pb-24">
          <!-- Step 1: Review Cart -->
          <div v-if="step === 1" class="space-y-4">
            <div v-for="(item, index) in cart" :key="index" class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
              <div>
                <p class="font-bold text-gray-900">{{ item.name }}</p>
                <p class="text-sm text-gray-500">{{ item.type === 'package' ? 'Pacote' : 'Serviço' }}</p>
              </div>
              <button @click="toggleCartItem(item, item.type)" class="text-rose-500 p-2 bg-rose-50 rounded-lg">
                <Trash2 class="w-4 h-4" />
              </button>
            </div>

          </div>

          <!-- Step 2: Date & Time -->
          <div v-if="step === 2" class="space-y-6">
            <!-- Date Picker -->
            <div class="bg-white rounded-2xl p-4 shadow-sm">
              <DatePicker 
                v-model="selectedDate" 
                inline 
                class="w-full border-0"
                :minDate="new Date()"
              />
            </div>

            <!-- Time Slots -->
            <div>
              <h3 class="font-bold text-gray-900 mb-3">Horários Disponíveis</h3>
              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="slot in timeSlots"
                  :key="slot.time"
                  @click="slot.available ? selectedTime = slot.time : null"
                  :disabled="!slot.available"
                  class="py-2 px-1 rounded-lg text-sm font-medium transition-all border"
                  :class="[
                    selectedTime === slot.time 
                      ? 'bg-gray-900 text-white border-gray-900' 
                      : slot.available 
                        ? 'bg-white text-gray-700 border-gray-200 hover:border-gray-400' 
                        : 'bg-gray-50 text-gray-300 border-transparent cursor-not-allowed'
                  ]"
                  :style="selectedTime === slot.time ? { backgroundColor: catalogSettings.primaryColor, borderColor: catalogSettings.primaryColor } : {}"
                >
                  {{ slot.time }}
                </button>
              </div>
            </div>
          </div>

          <!-- Step 3: User Info & Payment Review -->
          <div v-if="step === 3" class="space-y-6">
             
             <!-- Payment Summary -->
             <div class="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                <h3 class="font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3 mb-3">
                  <Wallet class="w-5 h-5 text-gray-400" />
                  Resumo do Pagamento
                </h3>
                
                <div class="space-y-2 text-sm">
                   <div v-for="(item, index) in cart" :key="index" class="flex justify-between text-gray-600">
                     <span>{{ item.name }}</span>
                     <span>{{ formatCurrency(item.price) }}</span>
                   </div>
                </div>
                
                <div class="flex justify-between items-center text-lg font-bold pt-3 border-t border-gray-100 mt-2">
                   <span>Total Estimado</span>
                   <span :style="{ color: catalogSettings.primaryColor }">{{ formatCurrency(cartTotal) }}</span>
                </div>
             </div>

            <div class="space-y-4">
              <div class="space-y-1">
                <label class="text-sm font-medium text-gray-700 ml-1">Seu Nome</label>
                <div class="relative">
                  <User class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <InputText v-model="customer.name" placeholder="Como podemos te chamar?" class="w-full !pl-10 !rounded-xl !py-3" />
                </div>
              </div>

              <div class="space-y-1">
                <label class="text-sm font-medium text-gray-700 ml-1">Seu WhatsApp</label>
                <div class="relative">
                  <Smartphone class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <InputText v-model="customer.phone" placeholder="(00) 00000-0000" class="w-full !pl-10 !rounded-xl !py-3" />
                </div>
              </div>
            </div>

            <div class="bg-blue-50 p-4 rounded-xl flex gap-3 text-blue-700 text-sm">
               <MessageCircle class="w-5 h-5 shrink-0" />
               <p>Você receberá a confirmação do agendamento pelo WhatsApp.</p>
            </div>
          </div>

          <!-- Step 4: Success -->
          <div v-if="step === 4" class="flex flex-col items-center justify-center text-center pt-10 space-y-4">
            <div 
              class="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-4 animate-bounce"
              :style="{ color: catalogSettings.primaryColor, backgroundColor: `${catalogSettings.primaryColor}20` }"
            >
              <CheckCircle2 class="w-10 h-10" />
            </div>
            <h3 class="text-2xl font-bold text-gray-900">Agendamento Realizado!</h3>
            <p class="text-gray-500 max-w-xs">
              Obrigado, <b>{{ customer.name }}</b>! Seu horário para <b>{{ formatDateDisplay(selectedDate) }} às {{ selectedTime }}</b> foi reservado.
            </p>
            <div class="w-full pt-8">
              <button @click="closeScheduling" class="w-full py-4 rounded-xl font-bold text-white shadow-lg" :style="{ backgroundColor: catalogSettings.primaryColor }">
                Voltar ao Início
              </button>
            </div>
          </div>
        </div>

        <!-- Footer Actions (Sticky) -->
        <div v-if="step < 4" class="p-6 border-t border-gray-100 bg-white absolute bottom-0 w-full z-20">
          <div class="flex gap-3">
            <button 
              v-if="step > 1" 
              @click="prevStep"
              class="px-6 py-3.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200"
            >
              Voltar
            </button>
            <button 
              @click="step === 3 ? confirmSchedule() : nextStep()"
              class="flex-1 py-3.5 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2"
              :style="{ backgroundColor: catalogSettings.primaryColor }"
              :disabled="(step === 2 && !selectedTime) || (step === 3 && (!customer.name || !customer.phone))"
              :class="{ 'opacity-50 cursor-not-allowed': (step === 2 && !selectedTime) || (step === 3 && (!customer.name || !customer.phone)) }"
            >
              {{ step === 3 ? 'Confirmar Agendamento' : 'Continuar' }}
              <ChevronRight v-if="step < 3" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<style scoped>
.font-display {
  font-family: 'Plus Jakarta Sans', sans-serif;
}
</style>
