<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '../stores/auth'
import { useToast } from '../stores/toast'
import { useSidebar } from '../stores/sidebar'
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Wallet, 
  Megaphone, 
  BarChart3, 
  Settings,
  LogOut,
  Sparkles,
  ChevronsLeft,
  ChevronsRight,
  Bell,
  Clock,
  Gift,
  AlertCircle,
  ShoppingBag,
  Scissors,
  Package,
  Monitor,
  ChevronDown
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const { user, logout } = useAuth()
const toast = useToast()
const { isCollapsed, toggle: toggleCollapse } = useSidebar()

// State
const mobileOpen = ref(false)
const showLogoutDialog = ref(false)
const notificationPanel = ref()
const expandedItem = ref(null)

// Mock notifications
const notifications = ref([
  { id: 1, type: 'appointment', title: 'Novo agendamento', message: 'Maria Silva agendou para hoje às 14h', time: '5 min', read: false },
  { id: 2, type: 'birthday', title: 'Aniversariante', message: 'Ana Costa faz aniversário hoje!', time: '1h', read: false },
  { id: 3, type: 'alert', title: 'Horário livre', message: 'Você tem 2 horários vagos amanhã', time: '2h', read: true }
])

const unreadCount = computed(() => notifications.value.filter(n => !n.read).length)

// Navigation items
const navItems = [
  { name: 'Agenda', path: '/agenda', icon: Calendar },
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Clientes', path: '/clientes', icon: Users },
  { 
    name: 'Catálogo', 
    icon: ShoppingBag,
    children: [
      { name: 'Serviços', path: '/servicos', icon: Scissors },
      { name: 'Pacotes', path: '/pacotes', icon: Package },
      { name: 'Catálogo Digital', path: '/catalogo-digital', icon: Monitor }
    ]
  },
  { name: 'Financeiro', path: '/financeiro', icon: Wallet },
  { name: 'Marketing', path: '/marketing', icon: Megaphone },
  { name: 'Configurações', path: '/configuracoes', icon: Settings }
]

// Computed
const currentPage = computed(() => {
  const path = route.path
  for (const item of navItems) {
    if (item.path === path) return item.name
    if (item.children) {
      const child = item.children.find(c => c.path === path)
      if (child) return child.name
    }
  }
  return 'Agenda'
})

// Methods
function toggleExpand(itemName) {
  if (expandedItem.value === itemName) {
    expandedItem.value = null
  } else {
    expandedItem.value = itemName
  }
}

function goTo(path) {
  router.push(path)
}

function goToMobile(path) {
  router.push(path)
  mobileOpen.value = false
}

function confirmLogout() {
  logout()
  toast.success('Até logo! 👋')
  router.push('/login')
  showLogoutDialog.value = false
  mobileOpen.value = false
}

function toggleNotifications(event) {
  notificationPanel.value.toggle(event)
}

function markAllRead() {
  notifications.value.forEach(n => n.read = true)
}

function getNotificationIcon(type) {
  switch(type) {
    case 'appointment': return Clock
    case 'birthday': return Gift
    case 'alert': return AlertCircle
    default: return Bell
  }
}
</script>

<template>
  <div class="h-screen bg-jade flex overflow-hidden">
    
    <!-- ========== DESKTOP SIDEBAR ========== -->
    <aside 
      class="hidden lg:flex flex-col fixed inset-y-0 left-0 z-50 bg-jade"
      :style="{ width: isCollapsed ? '72px' : '256px', transition: 'width 0.2s ease' }"
    >
      <!-- Logo -->
      <div 
        class="h-16 flex items-center border-b border-white/10 overflow-hidden" 
        :class="isCollapsed ? 'justify-center px-3' : 'px-5'"
      >
        <div class="w-10 h-10 bg-rose rounded-xl flex items-center justify-center shrink-0 shadow-lg">
          <Sparkles class="w-5 h-5 text-white" />
        </div>
        <span v-if="!isCollapsed" class="ml-3 font-display text-xl font-semibold text-white whitespace-nowrap">
          Evalli
        </span>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 py-4 overflow-y-auto" :class="isCollapsed ? 'px-2' : 'px-3'">
        <div v-for="item in navItems" :key="item.name">
          <!-- Item without children -->
        <button
            v-if="!item.children"
          @click="goTo(item.path)"
            v-ripple
          :title="isCollapsed ? item.name : ''"
            class="w-full flex items-center h-11 rounded-xl mb-1 transition-all duration-150 p-ripple relative overflow-hidden"
          :class="[
            isCollapsed ? 'justify-center' : 'px-4 gap-3',
            route.path === item.path 
              ? 'bg-white text-jade shadow-md' 
              : 'text-white/70 hover:bg-white/10 hover:text-white'
          ]"
        >
          <component 
            :is="item.icon" 
            class="w-5 h-5 shrink-0"
            :class="route.path === item.path ? 'text-jade' : ''"
          />
          <span v-if="!isCollapsed" class="text-sm font-medium">{{ item.name }}</span>
        </button>

          <!-- Item with children -->
          <div v-else class="mb-1">
            <button
              @click="isCollapsed ? null : toggleExpand(item.name)"
              v-ripple
              v-styleclass="{
                selector: '@next',
                enterFromClass: 'hidden',
                enterActiveClass: 'animate-slidedown',
                leaveToClass: 'hidden',
                leaveActiveClass: 'animate-slideup'
              }"
              :title="isCollapsed ? item.name : ''"
              class="w-full flex items-center h-11 rounded-xl transition-all duration-150 group p-ripple relative overflow-hidden select-none cursor-pointer"
              :class="[
                isCollapsed ? 'justify-center' : 'px-4 gap-3',
                (expandedItem === item.name || item.children.some(c => c.path === route.path))
                  ? 'text-white bg-white/10' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              ]"
            >
              <component 
                :is="item.icon" 
                class="w-5 h-5 shrink-0"
              />
              <span v-if="!isCollapsed" class="text-sm font-medium flex-1 text-left">{{ item.name }}</span>
              <ChevronDown 
                v-if="!isCollapsed"
                class="w-4 h-4 transition-transform duration-200"
                :class="{ 'rotate-180': expandedItem === item.name }"
              />
            </button>

            <!-- Submenu -->
            <ul 
              class="list-none py-0 pl-3 pr-0 m-0 hidden overflow-hidden"
            >
              <li v-for="child in item.children" :key="child.path" class="mt-1">
                <button
                  @click="goTo(child.path)"
                  v-ripple
                  class="w-full flex items-center gap-3 px-4 h-10 rounded-xl transition-all duration-150 p-ripple relative overflow-hidden select-none cursor-pointer"
                  :class="route.path === child.path 
                    ? 'bg-white text-jade shadow-sm' 
                    : 'text-white/60 hover:text-white hover:bg-white/5'"
                >
                  <component 
                    :is="child.icon" 
                    class="w-4 h-4 shrink-0"
                    :class="route.path === child.path ? 'text-jade' : ''"
                  />
                  <span class="text-sm font-medium">{{ child.name }}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <!-- Footer -->
      <div class="border-t border-white/10" :class="isCollapsed ? 'p-2' : 'p-3'">
        <!-- Toggle button -->
        <button 
          @click="toggleCollapse"
          :title="isCollapsed ? 'Expandir' : 'Recolher'"
          class="w-full flex items-center h-10 rounded-xl text-white/50 hover:bg-white/10 hover:text-white transition-colors mb-2"
          :class="isCollapsed ? 'justify-center' : 'px-4 gap-3'"
        >
          <ChevronsRight v-if="isCollapsed" class="w-5 h-5" />
          <ChevronsLeft v-else class="w-5 h-5" />
          <span v-if="!isCollapsed" class="text-sm">Recolher</span>
        </button>

        <!-- User -->
        <div 
          class="flex items-center rounded-xl bg-white/10 mb-2"
          :class="isCollapsed ? 'justify-center p-2' : 'gap-3 p-3'"
        >
          <div class="w-9 h-9 rounded-full bg-rose-muted flex items-center justify-center shrink-0">
            <span class="text-rose text-sm font-bold">{{ user?.name?.charAt(0) || 'U' }}</span>
          </div>
          <div v-if="!isCollapsed" class="flex-1 min-w-0">
            <p class="text-sm font-medium text-white truncate">{{ user?.name }}</p>
            <p class="text-xs text-white/50 truncate">{{ user?.businessName }}</p>
          </div>
        </div>

        <!-- Logout -->
        <button 
          @click="showLogoutDialog = true"
          :title="isCollapsed ? 'Sair' : ''"
          class="w-full flex items-center h-10 rounded-xl text-white/50 hover:bg-red-500/20 hover:text-red-300 transition-colors"
          :class="isCollapsed ? 'justify-center' : 'px-4 gap-3'"
        >
          <LogOut class="w-5 h-5" />
          <span v-if="!isCollapsed" class="text-sm font-medium">Sair</span>
        </button>
      </div>
    </aside>

    <!-- ========== MOBILE MENU ========== -->
    <Teleport to="body">
      <Transition name="mobile-menu">
        <div v-if="mobileOpen" class="lg:hidden fixed inset-0 z-50 flex">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="mobileOpen = false" />
          
          <!-- Sidebar -->
          <aside class="relative w-72 bg-jade flex flex-col shadow-2xl">
            <!-- Header -->
            <div class="h-16 flex items-center justify-between px-5 border-b border-white/10">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-rose rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles class="w-5 h-5 text-white" />
                </div>
                <span class="font-display text-xl font-semibold text-white">Evalli</span>
              </div>
              <Button icon="pi pi-times" text rounded @click="mobileOpen = false" />
            </div>

            <!-- Nav -->
            <nav class="flex-1 py-4 px-3 overflow-y-auto">
              <div v-for="item in navItems" :key="item.path" class="mb-1">
                <button
                  @click="item.children ? toggleExpand(item.name) : goToMobile(item.path)"
                  class="w-full flex items-center gap-3 px-4 h-11 rounded-xl transition-all duration-150 justify-between group"
                  :class="[
                    route.path === item.path 
                      ? 'bg-white text-jade shadow-md' 
                      : 'text-white/70 hover:bg-white/10 hover:text-white',
                     item.children && expandedItem === item.name ? 'bg-white/5 text-white' : ''
                  ]"
                >
                  <div class="flex items-center gap-3">
                    <component 
                      :is="item.icon" 
                      class="w-5 h-5 shrink-0"
                      :class="route.path === item.path ? 'text-jade' : ''"
                    />
                    <span class="text-sm font-medium">{{ item.name }}</span>
                  </div>
                  <ChevronDown 
                    v-if="item.children" 
                    class="w-4 h-4 transition-transform duration-200"
                    :class="{ 'rotate-180': expandedItem === item.name }"
                  />
                </button>
              <!-- Mobile Submenu for Catalog -->
              <div v-if="item.children && expandedItem === item.name" class="ml-4 mt-1 border-l border-white/10 pl-2">
                <button
                  v-for="child in item.children"
                  :key="child.path"
                  @click="goToMobile(child.path)"
                  class="w-full flex items-center gap-3 px-4 h-10 rounded-xl mb-1 transition-all duration-150"
                  :class="route.path === child.path 
                    ? 'bg-white text-jade shadow-md' 
                    : 'text-white/60 hover:text-white hover:bg-white/5'"
                >
                  <component 
                    :is="child.icon" 
                    class="w-4 h-4 shrink-0"
                    :class="route.path === child.path ? 'text-jade' : ''"
                  />
                  <span class="text-sm font-medium">{{ child.name }}</span>
                </button>
              </div>
            </div>
          </nav>

            <!-- Footer -->
            <div class="border-t border-white/10 p-3">
              <div class="flex items-center gap-3 p-3 rounded-xl bg-white/10 mb-2">
                <div class="w-9 h-9 rounded-full bg-rose-muted flex items-center justify-center">
                  <span class="text-rose text-sm font-bold">{{ user?.name?.charAt(0) || 'U' }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-white truncate">{{ user?.name }}</p>
                  <p class="text-xs text-white/50 truncate">{{ user?.businessName }}</p>
                </div>
              </div>
              <Button 
                icon="pi pi-sign-out" 
                label="Sair" 
                severity="danger" 
                text 
                @click="showLogoutDialog = true"
              />
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>

    <!-- ========== MAIN CONTENT ========== -->
    <div 
      class="flex-1 flex flex-col h-full bg-jade"
      :class="{ 'lg:ml-[72px]': isCollapsed, 'lg:ml-[256px]': !isCollapsed }"
      style="transition: margin-left 0.2s ease"
    >
      <!-- Inner Container for "Connected" effect -->
      <div class="flex-1 flex flex-col bg-cream lg:rounded-tl-3xl overflow-hidden relative">
        <!-- Header -->
        <header class="bg-white border-b border-soft-gray shrink-0">
          <div class="h-14 flex items-center justify-between px-4 lg:px-6">
            <!-- Left: Menu + Title -->
            <div class="flex items-center gap-3">
              <button 
                @click="mobileOpen = true"
                class="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-warm-gray transition-colors"
              >
                <i class="pi pi-bars text-jade"></i>
              </button>
              <h1 class="font-display text-lg font-bold text-jade">{{ currentPage }}</h1>
            </div>

            <!-- Right: Actions -->
            <div class="flex items-center gap-2">
              <!-- Notifications -->
              <button 
                @click="toggleNotifications"
                class="relative w-10 h-10 flex items-center justify-center rounded-xl bg-warm-gray hover:bg-soft-gray transition-colors"
              >
                <Bell class="w-5 h-5 text-jade" />
                <span 
                  v-if="unreadCount > 0"
                  class="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 bg-rose text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm"
                >
                  {{ unreadCount }}
                </span>
              </button>

              <!-- Popover de Notificações -->
              <Popover ref="notificationPanel">
                <div class="w-80">
                  <div class="flex items-center justify-between p-3 border-b border-soft-gray">
                    <span class="font-semibold text-jade">Notificações</span>
                    <button 
                      v-if="unreadCount > 0"
                      @click="markAllRead"
                      class="text-xs text-rose hover:text-rose-light transition-colors"
                    >
                      Marcar todas como lidas
                    </button>
                  </div>
                  <div class="max-h-80 overflow-y-auto">
                    <div 
                      v-for="notification in notifications" 
                      :key="notification.id"
                      class="flex gap-3 p-3 hover:bg-warm-gray/50 transition-colors cursor-pointer border-b border-soft-gray/50 last:border-0"
                      :class="{ 'bg-rose-pale/30': !notification.read }"
                    >
                      <div 
                        class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        :class="{
                          'bg-blue-100 text-blue-600': notification.type === 'appointment',
                          'bg-rose-pale text-rose': notification.type === 'birthday',
                          'bg-amber-100 text-amber-600': notification.type === 'alert'
                        }"
                      >
                        <component :is="getNotificationIcon(notification.type)" class="w-4 h-4" />
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-jade">{{ notification.title }}</p>
                        <p class="text-xs text-jade/60 truncate">{{ notification.message }}</p>
                        <p class="text-[10px] text-jade/40 mt-1">{{ notification.time }}</p>
                      </div>
                      <div v-if="!notification.read" class="w-2 h-2 rounded-full bg-rose shrink-0 mt-2"></div>
                    </div>
                  </div>
                  <div class="p-2 border-t border-soft-gray">
                    <Button label="Ver todas" text size="small" class="w-full" />
                  </div>
                </div>
              </Popover>

              <!-- User Avatar -->
              <div class="flex items-center gap-2 ml-2 pl-2 border-l border-soft-gray">
                <div 
                  class="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-muted to-rose-pale flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
                  @click="mobileOpen = true"
                >
                  <span class="text-rose text-sm font-bold">{{ user?.name?.charAt(0) || 'U' }}</span>
                </div>
                <div class="hidden md:block">
                  <p class="text-sm font-medium text-jade leading-tight">{{ user?.name }}</p>
                  <p class="text-[11px] text-jade/50">{{ user?.businessName }}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <!-- Content -->
        <main class="flex-1 p-4 lg:p-6 bg-cream overflow-y-auto">
          <slot />
        </main>
      </div>
    </div>

    <!-- ========== LOGOUT DIALOG ========== -->
    <Dialog 
      v-model:visible="showLogoutDialog" 
      modal 
      header="Sair da conta?" 
      :style="{ width: '400px' }"
      :pt="{
        root: { class: 'rounded-2xl' },
        header: { class: 'pb-0' },
        content: { class: 'pt-4' }
      }"
    >
      <div class="flex flex-col items-center text-center">
        <div class="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mb-4">
          <LogOut class="w-8 h-8 text-red-600" />
        </div>
        <p class="text-jade/70 mb-6">Você precisará fazer login novamente para acessar o sistema.</p>
      </div>
      <template #footer>
        <div class="flex gap-3 w-full">
          <Button 
            label="Cancelar" 
            outlined 
            @click="showLogoutDialog = false" 
            class="flex-1"
          />
          <Button 
            label="Sair" 
            severity="danger" 
            icon="pi pi-sign-out" 
            @click="confirmLogout" 
            class="flex-1"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.mobile-menu-enter-active, .mobile-menu-leave-active {
  transition: opacity 0.25s ease;
}
.mobile-menu-enter-active aside, .mobile-menu-leave-active aside {
  transition: transform 0.25s ease;
}
.mobile-menu-enter-from, .mobile-menu-leave-to {
  opacity: 0;
}
.mobile-menu-enter-from aside, .mobile-menu-leave-to aside {
  transform: translateX(-100%);
}
</style>
