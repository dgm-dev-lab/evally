import { reactive, computed } from 'vue'
import { format, subDays, addDays, startOfWeek, endOfWeek, isToday, isSameDay, parseISO, subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Helper to generate dates
const today = new Date()
const formatDate = (date) => format(date, 'yyyy-MM-dd')

// Mock Data
const state = reactive({
  // Catalog Settings
  catalogSettings: {
    primaryColor: '#0F1F17', // Jade
    backgroundColor: '#f3f4f6',
    coverImage: 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?q=80&w=2574&auto=format&fit=crop'
  },

  // Services
  services: [
    { 
      id: 1, 
      name: 'Corte Feminino', 
      price: 85, 
      cost: 15, 
      duration: 45, 
      category: 'Cabelo', 
      color: '#AA3737', 
      visibleInCatalog: true,
      image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=800&auto=format&fit=crop'
    },
    { 
      id: 2, 
      name: 'Coloração', 
      price: 180, 
      cost: 45, 
      duration: 120, 
      category: 'Cabelo', 
      color: '#D17070', 
      visibleInCatalog: true,
      image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?q=80&w=800&auto=format&fit=crop'
    },
    { 
      id: 3, 
      name: 'Escova', 
      price: 60, 
      cost: 8, 
      duration: 40, 
      category: 'Cabelo', 
      color: '#F0B5B5', 
      visibleInCatalog: true,
      image: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?q=80&w=800&auto=format&fit=crop'
    },
    { 
      id: 4, 
      name: 'Manicure', 
      price: 45, 
      cost: 10, 
      duration: 45, 
      category: 'Unhas', 
      color: '#0F1F17', 
      visibleInCatalog: true,
      image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=800&auto=format&fit=crop'
    },
    { id: 6, name: 'Design de Sobrancelhas', price: 40, cost: 5, duration: 30, category: 'Estética', color: '#AA3737', visibleInCatalog: true, image: '' },
    { id: 7, name: 'Limpeza de Pele', price: 120, cost: 25, duration: 60, category: 'Estética', color: '#D17070', visibleInCatalog: false, image: '' },
    { id: 8, name: 'Hidratação Capilar', price: 90, cost: 20, duration: 45, category: 'Cabelo', color: '#F0B5B5', visibleInCatalog: true, image: '' },
    { id: 9, name: 'Penteado', price: 150, cost: 15, duration: 60, category: 'Cabelo', color: '#0F1F17', visibleInCatalog: true, image: '' },
    { id: 10, name: 'Maquiagem', price: 180, cost: 35, duration: 60, category: 'Estética', color: '#4a6358', visibleInCatalog: true, image: '' }
  ],

  // Packages
  packages: [
    { 
      id: 1, 
      name: 'Dia da Noiva Basic', 
      price: 450, 
      originalPrice: 515, 
      services: ['Penteado', 'Maquiagem', 'Manicure', 'Pedicure'], 
      serviceIds: [9, 10, 4, 5],
      description: 'Pacote essencial para noivas.',
      visibleInCatalog: true
    },
    { 
      id: 2, 
      name: 'Combo Mãos e Pés', 
      price: 90, 
      originalPrice: 100, 
      services: ['Manicure', 'Pedicure'], 
      serviceIds: [4, 5],
      description: 'Cuidados completos para unhas.',
      visibleInCatalog: true 
    },
    { 
      id: 3, 
      name: 'Transformação Total', 
      price: 320, 
      originalPrice: 355, 
      services: ['Corte Feminino', 'Coloração', 'Hidratação Capilar'], 
      serviceIds: [1, 2, 8],
      description: 'Renove seu visual completo.',
      visibleInCatalog: false
    },
    { 
      id: 4, 
      name: 'Spa Day Relax', 
      price: 250, 
      originalPrice: 290, 
      services: ['Massagem Relaxante', 'Limpeza de Pele', 'Pedicure'], 
      serviceIds: [7, 5],
      description: 'Relaxe e renove suas energias com nosso combo especial.',
      visibleInCatalog: true 
    },
    { 
      id: 5, 
      name: 'Beleza Express', 
      price: 120, 
      originalPrice: 145, 
      services: ['Escova', 'Manicure', 'Sobrancelha'], 
      serviceIds: [3, 4, 6],
      description: 'Fique linda em pouco tempo para aquela ocasião especial.',
      visibleInCatalog: true 
    }
  ],

  // Clients
  clients: [
    { 
      id: 1, 
      name: 'Maria Fernanda Costa', 
      phone: '(11) 98765-4321', 
      email: 'maria.costa@email.com',
      birthday: '1990-03-15',
      tags: ['VIP', 'Recorrente'],
      notes: 'Prefere horários pela manhã',
      lastVisit: formatDate(subDays(today, 3)),
      totalVisits: 24,
      totalSpent: 4850
    },
    { 
      id: 2, 
      name: 'Juliana Santos', 
      phone: '(11) 91234-5678', 
      email: 'juliana.s@email.com',
      birthday: '1985-11-28',
      tags: ['Recorrente'],
      notes: '',
      lastVisit: formatDate(subDays(today, 7)),
      totalVisits: 18,
      totalSpent: 3200
    },
    { 
      id: 3, 
      name: 'Carla Mendes', 
      phone: '(11) 99876-5432', 
      email: 'carla.mendes@email.com',
      birthday: '1992-06-22',
      tags: ['Nova'],
      notes: 'Alérgica a amônia',
      lastVisit: formatDate(subDays(today, 2)),
      totalVisits: 3,
      totalSpent: 420
    },
    { 
      id: 4, 
      name: 'Beatriz Oliveira', 
      phone: '(11) 94567-8901', 
      email: 'bia.oliveira@email.com',
      birthday: '1988-12-05',
      tags: ['VIP', 'Recorrente'],
      notes: 'Sempre faz combo cabelo + unhas',
      lastVisit: formatDate(subDays(today, 1)),
      totalVisits: 45,
      totalSpent: 8900
    },
    { 
      id: 5, 
      name: 'Ana Paula Lima', 
      phone: '(11) 93456-7890', 
      email: 'ana.lima@email.com',
      birthday: '1995-09-18',
      tags: ['Inativa'],
      notes: '',
      lastVisit: formatDate(subDays(today, 45)),
      totalVisits: 8,
      totalSpent: 1200
    },
    { 
      id: 6, 
      name: 'Fernanda Rocha', 
      phone: '(11) 92345-6789', 
      email: 'fe.rocha@email.com',
      birthday: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-20`,
      tags: ['Recorrente'],
      notes: 'Aniversariante do mês!',
      lastVisit: formatDate(subDays(today, 14)),
      totalVisits: 12,
      totalSpent: 2100
    },
    { 
      id: 7, 
      name: 'Patrícia Almeida', 
      phone: '(11) 91234-0987', 
      email: 'patricia.a@email.com',
      birthday: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-08`,
      tags: ['VIP'],
      notes: 'Prefere produtos veganos',
      lastVisit: formatDate(subDays(today, 5)),
      totalVisits: 30,
      totalSpent: 5600
    },
    { 
      id: 8, 
      name: 'Renata Souza', 
      phone: '(11) 98901-2345', 
      email: 'renata.souza@email.com',
      birthday: '1991-04-12',
      tags: ['Nova'],
      notes: '',
      lastVisit: formatDate(subDays(today, 1)),
      totalVisits: 2,
      totalSpent: 265
    }
  ],

  // Appointments
  appointments: [
    { 
      id: 1, 
      clientId: 1, 
      serviceId: 1, 
      date: formatDate(today), 
      time: '09:00', 
      status: 'confirmed',
      price: 85
    },
    { 
      id: 2, 
      clientId: 4, 
      serviceId: 2, 
      date: formatDate(today), 
      time: '10:00', 
      status: 'confirmed',
      price: 180
    },
    { 
      id: 3, 
      clientId: 2, 
      serviceId: 4, 
      date: formatDate(today), 
      time: '14:00', 
      status: 'pending',
      price: 45
    },
    { 
      id: 4, 
      clientId: 3, 
      serviceId: 6, 
      date: formatDate(today), 
      time: '15:30', 
      status: 'confirmed',
      price: 40
    },
    { 
      id: 5, 
      clientId: 8, 
      serviceId: 3, 
      date: formatDate(today), 
      time: '16:30', 
      status: 'pending',
      price: 60
    },
    { 
      id: 6, 
      clientId: 7, 
      serviceId: 7, 
      date: formatDate(addDays(today, 1)), 
      time: '09:00', 
      status: 'confirmed',
      price: 120
    },
    { 
      id: 7, 
      clientId: 6, 
      serviceId: 1, 
      date: formatDate(addDays(today, 1)), 
      time: '11:00', 
      status: 'confirmed',
      price: 85
    },
    { 
      id: 8, 
      clientId: 1, 
      serviceId: 8, 
      date: formatDate(addDays(today, 2)), 
      time: '10:00', 
      status: 'pending',
      price: 90
    },
    { 
      id: 9, 
      clientId: 4, 
      serviceId: 9, 
      date: formatDate(addDays(today, 3)), 
      time: '14:00', 
      status: 'confirmed',
      price: 150
    },
    { 
      id: 10, 
      clientId: 2, 
      serviceId: 10, 
      date: formatDate(addDays(today, 4)), 
      time: '09:00', 
      status: 'confirmed',
      price: 180
    }
  ],

  // Financial Transactions
  transactions: [
    // Today's income
    { id: 1, type: 'income', category: 'Serviço', description: 'Corte Feminino - Maria Fernanda', amount: 85, date: formatDate(today) },
    { id: 2, type: 'income', category: 'Serviço', description: 'Coloração - Beatriz', amount: 180, date: formatDate(today) },
    { id: 3, type: 'income', category: 'Produto', description: 'Shampoo profissional', amount: 65, date: formatDate(today) },
    { id: 4, type: 'income', category: 'Serviço', description: 'Design de Sobrancelhas', amount: 40, date: formatDate(today) },
    
    // This week
    { id: 5, type: 'income', category: 'Serviço', description: 'Manicure + Pedicure', amount: 100, date: formatDate(subDays(today, 1)) },
    { id: 6, type: 'income', category: 'Serviço', description: 'Escova progressiva', amount: 250, date: formatDate(subDays(today, 1)) },
    { id: 7, type: 'expense', category: 'Produtos', description: 'Tinta para cabelo (Estoque)', amount: 180, date: formatDate(subDays(today, 1)) },
    
    { id: 8, type: 'income', category: 'Serviço', description: 'Design de sobrancelhas', amount: 40, date: formatDate(subDays(today, 2)) },
    { id: 9, type: 'income', category: 'Serviço', description: 'Corte Feminino - Ana', amount: 85, date: formatDate(subDays(today, 2)) },
    { id: 10, type: 'income', category: 'Serviço', description: 'Hidratação Profunda', amount: 90, date: formatDate(subDays(today, 2)) },
    { id: 11, type: 'expense', category: 'Outros', description: 'Manutenção Ar Condicionado', amount: 150, date: formatDate(subDays(today, 2)) },
    
    { id: 12, type: 'income', category: 'Serviço', description: 'Maquiagem - Evento', amount: 180, date: formatDate(subDays(today, 3)) },
    { id: 13, type: 'expense', category: 'Aluguel', description: 'Aluguel sala (Mensal)', amount: 800, date: formatDate(subDays(today, 3)) },
    
    { id: 14, type: 'income', category: 'Serviço', description: 'Penteado - Casamento', amount: 200, date: formatDate(subDays(today, 4)) },
    { id: 15, type: 'income', category: 'Serviço', description: 'Coloração', amount: 180, date: formatDate(subDays(today, 4)) },
    { id: 16, type: 'expense', category: 'Marketing', description: 'Anúncios Instagram', amount: 150, date: formatDate(subDays(today, 4)) },
    
    { id: 17, type: 'income', category: 'Serviço', description: 'Limpeza de pele', amount: 120, date: formatDate(subDays(today, 5)) },
    { id: 18, type: 'income', category: 'Serviço', description: 'Manicure', amount: 45, date: formatDate(subDays(today, 5)) },
    { id: 19, type: 'expense', category: 'Outros', description: 'Café e Água', amount: 45, date: formatDate(subDays(today, 5)) },
    
    { id: 20, type: 'income', category: 'Serviço', description: 'Corte + Escova', amount: 145, date: formatDate(subDays(today, 6)) },
    { id: 21, type: 'expense', category: 'Produtos', description: 'Material de limpeza', amount: 85, date: formatDate(subDays(today, 6)) },

    // Last Week
    { id: 22, type: 'income', category: 'Serviço', description: 'Dia da Noiva Completo', amount: 850, date: formatDate(subDays(today, 8)) },
    { id: 23, type: 'expense', category: 'Produtos', description: 'Kit Maquiagem', amount: 420, date: formatDate(subDays(today, 9)) },
    { id: 24, type: 'income', category: 'Produto', description: 'Venda de Produtos Home Care', amount: 240, date: formatDate(subDays(today, 10)) },
    { id: 25, type: 'income', category: 'Serviço', description: 'Corte e Barba', amount: 70, date: formatDate(subDays(today, 11)) },

    // Earlier this month
    { id: 26, type: 'expense', category: 'Marketing', description: 'Panfletos', amount: 120, date: formatDate(subDays(today, 15)) },
    { id: 27, type: 'income', category: 'Serviço', description: 'Pacote Mensal Unhas', amount: 160, date: formatDate(subDays(today, 16)) },
    { id: 28, type: 'expense', category: 'Aluguel', description: 'Internet e Telefone', amount: 110, date: formatDate(subDays(today, 18)) },

    // Last Month
    { id: 29, type: 'income', category: 'Serviço', description: 'Progressiva', amount: 350, date: formatDate(subDays(today, 35)) },
    { id: 30, type: 'expense', category: 'Aluguel', description: 'Aluguel sala (Mês Passado)', amount: 800, date: formatDate(subDays(today, 33)) },
    { id: 31, type: 'income', category: 'Serviço', description: 'Coloração e Corte', amount: 240, date: formatDate(subDays(today, 40)) },
    { id: 32, type: 'expense', category: 'Produtos', description: 'Reposição Esmaltes', amount: 150, date: formatDate(subDays(today, 42)) },
    { id: 33, type: 'income', category: 'Serviço', description: 'Design Sobrancelha', amount: 45, date: formatDate(subDays(today, 45)) }
  ],

  // Marketing Campaigns
  campaigns: [
    {
      id: 1,
      name: 'Aniversariantes de Novembro',
      type: 'birthday',
      status: 'active',
      message: 'Parabéns pelo seu dia especial! 🎂 Venha celebrar conosco e ganhe 20% de desconto em qualquer serviço!',
      targetCount: 2,
      sentCount: 1,
      scheduledDate: null
    },
    {
      id: 2,
      name: 'Reativação de Clientes',
      type: 'inactive',
      status: 'scheduled',
      message: 'Sentimos sua falta! 💕 Volte a nos visitar e ganhe um mimo especial. Agende agora!',
      targetCount: 1,
      sentCount: 0,
      scheduledDate: formatDate(addDays(today, 2))
    },
    {
      id: 3,
      name: 'Black Friday Beleza',
      type: 'promotion',
      status: 'active',
      message: '🖤 BLACK FRIDAY! Todos os serviços com até 30% OFF. Válido apenas esta semana!',
      targetCount: 8,
      sentCount: 5,
      scheduledDate: null
    }
  ]
})

export function useData() {
  // Catalog Settings
  const catalogSettings = computed(() => state.catalogSettings)

  function updateCatalogSettings(settings) {
    Object.assign(state.catalogSettings, settings)
  }

  // Services
  const services = computed(() => state.services)
  
  function addService(service) {
    const newService = {
      ...service,
      id: Math.max(...state.services.map(s => s.id)) + 1,
      visibleInCatalog: true
    }
    state.services.push(newService)
    return newService
  }

  function updateService(id, data) {
    const index = state.services.findIndex(s => s.id === id)
    if (index > -1) {
      state.services[index] = { ...state.services[index], ...data }
    }
  }

  function deleteService(id) {
    const index = state.services.findIndex(s => s.id === id)
    if (index > -1) {
      state.services.splice(index, 1)
    }
  }

  // Packages
  const packages = computed(() => state.packages)

  function addPackage(pkg) {
    const newPackage = {
      ...pkg,
      id: Math.max(...state.packages.map(p => p.id), 0) + 1,
      visibleInCatalog: true
    }
    state.packages.push(newPackage)
    return newPackage
  }

  function updatePackage(id, data) {
    const index = state.packages.findIndex(p => p.id === id)
    if (index > -1) {
      state.packages[index] = { ...state.packages[index], ...data }
    }
  }

  function deletePackage(id) {
    const index = state.packages.findIndex(p => p.id === id)
    if (index > -1) {
      state.packages.splice(index, 1)
    }
  }

  // Clients
  const clients = computed(() => state.clients)
  
  const activeClients = computed(() => 
    state.clients.filter(c => {
      const lastVisit = new Date(c.lastVisit)
      const daysSince = Math.floor((today - lastVisit) / (1000 * 60 * 60 * 24))
      return daysSince <= 30
    })
  )

  const inactiveClients = computed(() => 
    state.clients.filter(c => {
      const lastVisit = new Date(c.lastVisit)
      const daysSince = Math.floor((today - lastVisit) / (1000 * 60 * 60 * 24))
      return daysSince > 30
    })
  )

  const birthdayClients = computed(() => {
    const currentMonth = today.getMonth() + 1
    return state.clients.filter(c => {
      const birthMonth = parseInt(c.birthday.split('-')[1])
      return birthMonth === currentMonth
    })
  })

  function addClient(client) {
    const newClient = {
      ...client,
      id: Math.max(...state.clients.map(c => c.id)) + 1,
      lastVisit: formatDate(today),
      totalVisits: 0,
      totalSpent: 0,
      tags: client.tags || ['Nova']
    }
    state.clients.push(newClient)
    return newClient
  }

  function updateClient(id, data) {
    const index = state.clients.findIndex(c => c.id === id)
    if (index > -1) {
      state.clients[index] = { ...state.clients[index], ...data }
    }
  }

  function deleteClient(id) {
    const index = state.clients.findIndex(c => c.id === id)
    if (index > -1) {
      state.clients.splice(index, 1)
    }
  }

  function getClient(id) {
    return state.clients.find(c => c.id === id)
  }

  // Appointments
  const appointments = computed(() => state.appointments)
  
  const todayAppointments = computed(() => 
    state.appointments.filter(a => a.date === formatDate(today))
  )

  const upcomingAppointments = computed(() => 
    state.appointments
      .filter(a => new Date(a.date) >= today)
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date)
        if (dateCompare !== 0) return dateCompare
        return a.time.localeCompare(b.time)
      })
      .slice(0, 5)
  )

  function addAppointment(appointment) {
    const service = state.services.find(s => s.id === appointment.serviceId)
    const newAppointment = {
      ...appointment,
      id: Math.max(...state.appointments.map(a => a.id), 0) + 1,
      status: 'confirmed',
      price: service?.price || 0
    }
    state.appointments.push(newAppointment)
    return newAppointment
  }

  function updateAppointment(id, data) {
    const index = state.appointments.findIndex(a => a.id === id)
    if (index > -1) {
      state.appointments[index] = { ...state.appointments[index], ...data }
    }
  }

  function deleteAppointment(id) {
    const index = state.appointments.findIndex(a => a.id === id)
    if (index > -1) {
      state.appointments.splice(index, 1)
    }
  }

  function getAppointmentsByDate(date) {
    return state.appointments.filter(a => a.date === date)
  }

  // Transactions
  const transactions = computed(() => state.transactions)

  const todayIncome = computed(() => 
    state.transactions
      .filter(t => t.date === formatDate(today) && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
  )

  const todayExpenses = computed(() => 
    state.transactions
      .filter(t => t.date === formatDate(today) && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
  )

  const todayProfit = computed(() => todayIncome.value - todayExpenses.value)

  const weeklyData = computed(() => {
    const data = []
    for (let i = 6; i >= 0; i--) {
      const date = formatDate(subDays(today, i))
      const dayTransactions = state.transactions.filter(t => t.date === date)
      const income = dayTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
      const expenses = dayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
      data.push({
        date,
        dayName: format(subDays(today, i), 'EEE', { locale: ptBR }),
        income,
        expenses,
        profit: income - expenses
      })
    }
    return data
  })

  const monthlyIncome = computed(() => {
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    return state.transactions
      .filter(t => new Date(t.date) >= startOfMonth && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
  })

  const monthlyExpenses = computed(() => {
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    return state.transactions
      .filter(t => new Date(t.date) >= startOfMonth && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
  })

  function addTransaction(transaction) {
    const newTransaction = {
      ...transaction,
      id: Math.max(...state.transactions.map(t => t.id)) + 1,
      date: transaction.date || formatDate(today)
    }
    state.transactions.push(newTransaction)
    return newTransaction
  }

  // Service popularity
  const servicePopularity = computed(() => {
    const counts = {}
    state.appointments.forEach(a => {
      counts[a.serviceId] = (counts[a.serviceId] || 0) + 1
    })
    
    return Object.entries(counts)
      .map(([serviceId, count]) => {
        const service = state.services.find(s => s.id === parseInt(serviceId))
        return {
          name: service?.name || 'Desconhecido',
          count,
          color: service?.color || getServiceColor(parseInt(serviceId))
        }
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  })

  function getServiceColor(id) {
    const colors = ['#AA3737', '#D17070', '#F0B5B5', '#0F1F17', '#4a6358']
    return colors[id % colors.length]
  }

  // Campaigns
  const campaigns = computed(() => state.campaigns)

  function addCampaign(campaign) {
    const newCampaign = {
      ...campaign,
      id: Math.max(...state.campaigns.map(c => c.id)) + 1,
      sentCount: 0
    }
    state.campaigns.push(newCampaign)
    return newCampaign
  }

  // Stats
  const noShowRate = computed(() => {
    const completed = state.appointments.filter(a => a.status === 'completed').length
    const noShow = state.appointments.filter(a => a.status === 'no-show').length
    const total = completed + noShow
    return total > 0 ? Math.round((noShow / total) * 100) : 0
  })

  const getService = (id) => state.services.find(s => s.id === id)

  return {
    // Catalog Settings
    catalogSettings,
    updateCatalogSettings,

    // Services
    services,
    addService,
    updateService,
    deleteService,
    getService,
    servicePopularity,

    // Packages
    packages,
    addPackage,
    updatePackage,
    deletePackage,

    // Clients
    clients,
    activeClients,
    inactiveClients,
    birthdayClients,
    addClient,
    updateClient,
    deleteClient,
    getClient,

    // Appointments
    appointments,
    todayAppointments,
    upcomingAppointments,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    getAppointmentsByDate,

    // Transactions
    transactions,
    todayIncome,
    todayExpenses,
    todayProfit,
    weeklyData,
    monthlyIncome,
    monthlyExpenses,
    addTransaction,

    // Campaigns
    campaigns,
    addCampaign,

    // Stats
    noShowRate
  }
}
