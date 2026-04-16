import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { NOTIFICATIONS } from '@/mock/data.js'

export const useNotificationStore = defineStore('notification', () => {
  const items = ref([...NOTIFICATIONS])
  const isOpen = ref(false)

  const unreadCount = computed(() => items.value.filter(n => !n.read).length)

  function toggle() { isOpen.value = !isOpen.value }
  function close() { isOpen.value = false }

  function markRead(id) {
    const n = items.value.find(n => n.id === id)
    if (n) n.read = true
  }

  function markAllRead() {
    items.value.forEach(n => { n.read = true })
  }

  function push(message, qaId = null) {
    items.value.unshift({
      id: `n-${Date.now()}`,
      message,
      time: 'Vừa xong',
      read: false,
      type: 'system',
      qa_id: qaId,
    })
  }

  return { items, isOpen, unreadCount, toggle, close, markRead, markAllRead, push }
})
