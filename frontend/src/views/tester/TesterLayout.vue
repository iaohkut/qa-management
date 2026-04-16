<template>
  <div class="app-shell">
    <!-- ── Sidebar ─────────────────────────────── -->
    <aside class="sidebar">
      <div class="sb-brand">
        <div class="brand-icon">
          <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
            <path d="M3 9l4 4 8-8" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <span class="brand-name">QA Management</span>
      </div>

      <nav class="sb-nav">
        <RouterLink to="/tester/dashboard" class="nav-item" :class="{ active: route.path.startsWith('/tester/dashboard') }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3"/>
            <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
            <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
            <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3"/>
          </svg>
          Dashboard
          <span v-if="needReviewCount > 0" class="nav-badge">{{ needReviewCount }}</span>
        </RouterLink>

        <RouterLink to="/tester/create-qa" class="nav-item" :class="{ active: route.path === '/tester/create-qa' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.3"/>
            <path d="M8 5v6M5 8h6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Tạo QA mới
        </RouterLink>

        <RouterLink to="/tester/projects" class="nav-item" :class="{ active: route.path === '/tester/projects' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/>
            <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
            <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
            <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
          </svg>
          Dự án
        </RouterLink>

        <div class="nav-section">Cài đặt</div>
        <a href="#" class="nav-item">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.3"/>
            <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.42 1.42M11.53 11.53l1.42 1.42M3.05 12.95l1.42-1.42M11.53 4.47l1.42-1.42" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Cài đặt
        </a>
      </nav>

      <div class="sb-footer">
        <div class="user-avatar">{{ auth.userInitials }}</div>
        <div class="user-info">
          <span class="user-name">{{ auth.userName }}</span>
          <span class="user-role">Tester</span>
        </div>
        <button class="logout-btn" @click="doLogout" title="Đăng xuất">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 5l3 3-3 3M13 8H6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </aside>

    <!-- ── Main area ──────────────────────────── -->
    <div class="main-area">
      <!-- Top bar -->
      <header class="topbar">
        <div class="search-wrap">
          <svg class="search-icon" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="5" stroke="#aaa" stroke-width="1.3"/>
            <path d="M10.5 10.5l3 3" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          <input
            class="search-input"
            v-model="searchQ"
            placeholder="Tìm kiếm QA..."
            @input="showResults = true"
            @focus="showResults = true"
            @blur="delayHide"
          />
          <div v-if="showResults && searchResults.length > 0" class="search-dropdown">
            <div v-for="r in searchResults" :key="r.id"
              class="search-result"
              @mousedown="selectResult(r)"
            >
              <span class="sr-code">{{ r.request_code }}</span>
              <span class="sr-desc">{{ r.question_vi || r.function_name }}</span>
              <span class="sr-status" :class="`cls-${qaStore.getStatusInfo(r.status).cls}`">
                {{ qaStore.getStatusInfo(r.status).label }}
              </span>
            </div>
          </div>
        </div>
        <div class="tb-right">
          <NotificationBell />
          <div class="tb-user">
            <div class="tb-avatar">{{ auth.userInitials }}</div>
            <div class="tb-user-info">
              <span class="tb-uname">{{ auth.userName }}</span>
              <span class="tb-role">Tester</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Page content -->
      <RouterView />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink, RouterView, useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useQAStore } from '@/stores/qa.js'
import NotificationBell from '@/components/common/NotificationBell.vue'

const auth = useAuthStore()
const qaStore = useQAStore()
const router = useRouter()
const route = useRoute()

const searchQ = ref('')
const showResults = ref(false)

const needReviewCount = computed(() =>
  qaStore.getNeedReview(auth.user?.account || '').length
)

const searchResults = computed(() => {
  const q = searchQ.value.trim().toLowerCase()
  if (!q) return []
  return qaStore.items.filter(qa =>
    qa.request_code.toLowerCase().includes(q) ||
    (qa.question_vi || '').toLowerCase().includes(q) ||
    qa.function_name.toLowerCase().includes(q)
  ).slice(0, 6)
})

function delayHide() { setTimeout(() => { showResults.value = false }, 150) }
function selectResult(qa) {
  searchQ.value = ''
  showResults.value = false
  qaStore.setActive(qa.id)
  router.push(`/tester/qa/${qa.id}`)
}
function doLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-shell { display: flex; height: 100vh; background: #f4f6f8; }

/* ── Sidebar ── */
.sidebar {
  width: 220px;
  background: #fff;
  border-right: 1px solid #eaecef;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.sb-brand {
  padding: 18px 18px 16px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-icon {
  width: 32px; height: 32px;
  background: #3b82f6;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.brand-name { font-size: 13.5px; font-weight: 600; color: #1a1a1a; }
.sb-nav {
  flex: 1; padding: 10px 10px; display: flex;
  flex-direction: column; gap: 2px;
}
.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 12px; border-radius: 7px;
  font-size: 13.5px; color: #666;
  text-decoration: none; transition: all 0.12s;
  position: relative;
}
.nav-item:hover { background: #f5f7fa; color: #333; }
.nav-item.active { background: #eff6ff; color: #2563eb; font-weight: 500; }
.nav-item.active svg { color: #2563eb; }
.nav-item svg { opacity: 0.6; flex-shrink: 0; }
.nav-item.active svg { opacity: 1; }
.nav-badge {
  margin-left: auto;
  background: #ef4444; color: #fff;
  font-size: 10px; font-weight: 700;
  padding: 1px 6px; border-radius: 10px;
  min-width: 18px; text-align: center;
}
.nav-section {
  font-size: 10px; font-weight: 600; color: #bbb;
  text-transform: uppercase; letter-spacing: 0.8px;
  padding: 12px 12px 4px;
}
.sb-footer {
  padding: 14px 16px; border-top: 1px solid #f0f0f0;
  display: flex; align-items: center; gap: 10px;
}
.user-avatar {
  width: 32px; height: 32px; background: #3b82f6;
  border-radius: 50%; display: flex; align-items: center;
  justify-content: center; color: #fff; font-size: 11px;
  font-weight: 600; flex-shrink: 0;
}
.user-info { flex: 1; min-width: 0; }
.user-name { display: block; font-size: 12.5px; font-weight: 500; color: #1a1a1a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.user-role { font-size: 11px; color: #aaa; }
.logout-btn { background: none; border: none; cursor: pointer; color: #ccc; padding: 4px; }
.logout-btn:hover { color: #ef4444; }

/* ── Main ── */
.main-area { flex: 1; display: flex; flex-direction: column; min-width: 0; overflow: hidden; }
.topbar {
  height: 54px; background: #fff;
  border-bottom: 1px solid #eaecef;
  display: flex; align-items: center;
  padding: 0 22px; gap: 14px; flex-shrink: 0;
}
.search-wrap { position: relative; flex: 1; max-width: 440px; }
.search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input {
  width: 100%; height: 36px;
  background: #f5f7fa; border: 1px solid #e8eaed;
  border-radius: 8px; padding: 0 12px 0 34px;
  font-size: 13.5px; color: #333; outline: none;
}
.search-input:focus { border-color: #3b82f6; background: #fff; }
.search-dropdown {
  position: absolute; top: calc(100% + 4px); left: 0; right: 0;
  background: #fff; border: 1px solid #e0e0e0;
  border-radius: 8px; box-shadow: 0 6px 20px rgba(0,0,0,0.1);
  z-index: 500; overflow: hidden;
}
.search-result {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; cursor: pointer;
  border-bottom: 1px solid #f8f8f8;
}
.search-result:hover { background: #f5f5f5; }
.sr-code { font-size: 12px; font-weight: 600; color: #1a1a1a; min-width: 72px; }
.sr-desc { font-size: 12.5px; color: #666; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sr-status { font-size: 11px; padding: 2px 8px; border-radius: 4px; white-space: nowrap; }
.cls-pending  { background: #f1efe8; color: #5f5e5a; }
.cls-waiting  { background: #fef3c7; color: #92400e; }
.cls-review   { background: #dbeafe; color: #1e40af; }
.cls-matched  { background: #dcfce7; color: #166534; }
.cls-closed   { background: #f0f0f0; color: #888; }
.tb-right { margin-left: auto; display: flex; align-items: center; gap: 12px; }
.tb-user { display: flex; align-items: center; gap: 8px; }
.tb-avatar {
  width: 32px; height: 32px; background: #3b82f6;
  border-radius: 50%; display: flex; align-items: center;
  justify-content: center; color: #fff; font-size: 11px; font-weight: 600;
}
.tb-uname { font-size: 13px; color: #333; font-weight: 500; }
.tb-role { font-size: 11px; color: #aaa; }
</style>
