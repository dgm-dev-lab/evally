import { ref, watch } from 'vue'

// Estado global persistente da sidebar
const isCollapsed = ref(localStorage.getItem('sidebar_collapsed') === 'true')

// Persistir no localStorage quando mudar
watch(isCollapsed, (value) => {
  localStorage.setItem('sidebar_collapsed', value.toString())
})

export function useSidebar() {
  const toggle = () => {
    isCollapsed.value = !isCollapsed.value
  }

  const collapse = () => {
    isCollapsed.value = true
  }

  const expand = () => {
    isCollapsed.value = false
  }

  return {
    isCollapsed,
    toggle,
    collapse,
    expand
  }
}

