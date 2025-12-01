import { reactive, readonly } from 'vue'

const state = reactive({
  toasts: []
})

let toastId = 0

export function useToast() {
  function show(message, type = 'info', duration = 4000) {
    const id = ++toastId
    
    state.toasts.push({
      id,
      message,
      type,
      visible: true
    })

    setTimeout(() => {
      remove(id)
    }, duration)

    return id
  }

  function success(message, duration) {
    return show(message, 'success', duration)
  }

  function error(message, duration) {
    return show(message, 'error', duration)
  }

  function warning(message, duration) {
    return show(message, 'warning', duration)
  }

  function info(message, duration) {
    return show(message, 'info', duration)
  }

  function remove(id) {
    const index = state.toasts.findIndex(t => t.id === id)
    if (index > -1) {
      state.toasts.splice(index, 1)
    }
  }

  return {
    toasts: readonly(state.toasts),
    show,
    success,
    error,
    warning,
    info,
    remove
  }
}

