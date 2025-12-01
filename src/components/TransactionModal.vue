<script setup>
import { ref, watch, computed } from 'vue'
import { useData } from '../stores/data'
import { useToast } from '../stores/toast'
import { DollarSign, Tag, Calendar, FileText, ArrowUpRight, ArrowDownRight } from 'lucide-vue-next'

const props = defineProps({
  show: Boolean,
  type: {
    type: String,
    default: 'income'
  }
})

const emit = defineEmits(['update:show'])

const toast = useToast()
const { addTransaction } = useData()

const form = ref({
  type: 'income',
  amount: '',
  category: null,
  description: '',
  date: ''
})

const visible = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

const incomeCategories = [
  { label: 'Serviço', value: 'Serviço' },
  { label: 'Produto', value: 'Produto' },
  { label: 'Comissão', value: 'Comissão' },
  { label: 'Outros', value: 'Outros' }
]

const expenseCategories = [
  { label: 'Produtos', value: 'Produtos' },
  { label: 'Aluguel', value: 'Aluguel' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Equipamentos', value: 'Equipamentos' },
  { label: 'Conta de Luz', value: 'Conta de Luz' },
  { label: 'Conta de Água', value: 'Conta de Água' },
  { label: 'Internet', value: 'Internet' },
  { label: 'Outros', value: 'Outros' }
]

// Initialize form when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    const today = new Date().toISOString().split('T')[0]
    form.value = {
      type: props.type,
      amount: '',
      category: null,
      description: '',
      date: today
    }
  }
})

// Submit form
function handleSubmit() {
  if (!form.value.amount || parseFloat(form.value.amount) <= 0) {
    toast.error('Informe um valor válido')
    return
  }
  if (!form.value.category) {
    toast.error('Selecione uma categoria')
    return
  }
  if (!form.value.description) {
    toast.error('Informe uma descrição')
    return
  }

  addTransaction({
    ...form.value,
    amount: parseFloat(form.value.amount)
  })

  toast.success(form.value.type === 'income' ? 'Receita registrada!' : 'Despesa registrada!')
  visible.value = false
}
</script>

<template>
  <Dialog 
    v-model:visible="visible" 
    modal 
    :header="form.type === 'income' ? 'Nova Receita' : 'Nova Despesa'"
    :style="{ width: '440px' }"
    :pt="{
      root: { class: 'rounded-2xl overflow-hidden' },
      header: { class: 'bg-white border-b border-soft-gray px-6 py-4' },
      content: { class: 'p-0' },
      headerTitle: { class: 'font-display text-xl font-bold text-jade' }
    }"
  >
    <form @submit.prevent="handleSubmit" class="p-6 space-y-5">
      <!-- Type toggle -->
      <div class="flex bg-warm-gray rounded-xl p-1">
        <button
          type="button"
          @click="form.type = 'income'; form.category = null"
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
            form.type === 'income' 
              ? 'bg-green-500 text-white shadow-sm' 
              : 'text-jade/60 hover:text-jade'
          ]"
        >
          <ArrowUpRight class="w-4 h-4" />
          Receita
        </button>
        <button
          type="button"
          @click="form.type = 'expense'; form.category = null"
          :class="[
            'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
            form.type === 'expense' 
              ? 'bg-red-500 text-white shadow-sm' 
              : 'text-jade/60 hover:text-jade'
          ]"
        >
          <ArrowDownRight class="w-4 h-4" />
          Despesa
        </button>
      </div>

      <!-- Amount -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <DollarSign class="w-4 h-4 inline mr-1" />
          Valor
        </label>
        <div class="relative">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-jade/50 font-medium">R$</span>
          <input
            v-model="form.amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0,00"
            class="input-field pl-12 text-lg font-semibold"
          />
        </div>
      </div>

      <!-- Category -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <Tag class="w-4 h-4 inline mr-1" />
          Categoria
        </label>
        <Select
          v-model="form.category"
          :options="form.type === 'income' ? incomeCategories : expenseCategories"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecione uma categoria"
          class="w-full"
        />
      </div>

      <!-- Description -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <FileText class="w-4 h-4 inline mr-1" />
          Descrição
        </label>
        <input
          v-model="form.description"
          type="text"
          placeholder="Ex: Corte feminino - Maria"
          class="input-field"
        />
      </div>

      <!-- Date -->
      <div>
        <label class="block text-sm font-medium text-jade mb-2">
          <Calendar class="w-4 h-4 inline mr-1" />
          Data
        </label>
        <input
          v-model="form.date"
          type="date"
          class="input-field"
        />
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-2">
        <Button 
          type="button"
          label="Cancelar"
          outlined
          @click="visible = false"
          class="flex-1"
        />
        <Button 
          type="submit"
          label="Registrar"
          :icon="form.type === 'income' ? 'pi pi-arrow-up' : 'pi pi-arrow-down'"
          :severity="form.type === 'income' ? 'success' : 'danger'"
          class="flex-1"
        />
      </div>
    </form>
  </Dialog>
</template>
