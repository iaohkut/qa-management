<template>
  <div class="notif-wrap" ref="wrapRef">
    <button class="notif-btn" @click="store.toggle()">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1a5 5 0 015 5v3l1 2H2l1-2V6a5 5 0 015-5zm-1 12h2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      </svg>
      <span v-if="store.unreadCount > 0" class="badge">{{ store.unreadCount }}</span>
    </button>

    <div v-if="store.isOpen" class="dropdown">
      <div class="drop-header">
        <span class="drop-title">Notifications</span>
        <button class="read-all" @click="store.markAllRead()">Mark all read</button>
      </div>
      <div class="drop-list">
        <div v-for="n in store.items" :key="n.id"
          class="notif-item" :class="{ unread: !n.read }"
          @click="store.markRead(n.id)">
          <div class="ni-icon" :class="n.type">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.2"/>
              <path d="M5 7l2 2 3-3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="ni-body">
            <div class="ni-msg">{{ n.message }}</div>
            <div class="ni-time">{{ n.time }}</div>
          </div>
          <div v-if="!n.read" class="ni-dot"></div>
        </div>
      </div>
      <div class="drop-footer">
        <router-link to="#" @click="store.close()">View all</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useNotificationStore } from '@/stores/notification.js'

const store = useNotificationStore()
const wrapRef = ref(null)

function onClickOutside(e) {
  if (wrapRef.value && !wrapRef.value.contains(e.target)) store.close()
}
onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))
</script>

<style scoped>
.notif-wrap { position: relative; }
.notif-btn {
  width: 34px; height: 34px;
  border-radius: 8px;
  background: #f5f5f5;
  border: none;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  position: relative;
  color: #555;
}
.notif-btn:hover { background: #ebebeb; }
.badge {
  position: absolute;
  top: 4px; right: 4px;
  min-width: 16px; height: 16px;
  background: #e24b4a;
  border-radius: 8px;
  border: 1.5px solid #fff;
  font-size: 9px;
  color: #fff;
  font-weight: 600;
  display: flex; align-items: center; justify-content: center;
  padding: 0 3px;
}
.dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 300px;
  background: #fff;
  border: 0.5px solid #e0e0e0;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  z-index: 1000;
}
.drop-header {
  padding: 14px 16px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 0.5px solid #f0f0f0;
}
.drop-title { font-size: 13.5px; font-weight: 600; color: #1a1a1a; }
.read-all { background: none; border: none; font-size: 12px; color: #378add; cursor: pointer; }
.drop-list { max-height: 240px; overflow-y: auto; }
.notif-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.1s;
  border-bottom: 0.5px solid #f8f8f8;
}
.notif-item:hover { background: #f8f8f8; }
.notif-item.unread { background: #f5f9ff; }
.ni-icon {
  width: 28px; height: 28px;
  border-radius: 7px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  background: #e6f1fb;
  color: #378add;
}
.ni-icon.customer { background: #faeeda; color: #854f0b; }
.ni-icon.new { background: #eaf3de; color: #3b6d11; }
.ni-body { flex: 1; }
.ni-msg { font-size: 12.5px; color: #333; line-height: 1.4; margin-bottom: 3px; }
.ni-time { font-size: 11px; color: #aaa; }
.ni-dot { width: 7px; height: 7px; border-radius: 50%; background: #378add; flex-shrink: 0; margin-top: 4px; }
.drop-footer {
  padding: 10px 16px;
  text-align: center;
  border-top: 0.5px solid #f0f0f0;
}
.drop-footer a { font-size: 12.5px; color: #378add; text-decoration: none; }
</style>
