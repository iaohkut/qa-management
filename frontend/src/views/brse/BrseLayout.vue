<template>
  <div class="brse-shell">
    <!-- ── Dark Sidebar ──────────────────────── -->
    <aside class="sidebar">
      <div class="sb-brand">
        <div class="brand-icon">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 9l4 4 8-8" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <span class="brand-title">QA Bridge</span>
      </div>

      <nav class="sb-nav">
        <RouterLink to="/brse/dashboard" class="nav-item" :class="{ active: route.path === '/brse/dashboard' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3"/>
            <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.6"/>
            <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.6"/>
            <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3"/>
          </svg>
          Dashboard
        </RouterLink>

        <div class="nav-section-label">Hàng đợi</div>

        <RouterLink to="/brse/queue?tab=from-tester" class="nav-item"
          :class="{ active: route.path === '/brse/queue' && (route.query.tab === 'from-tester' || !route.query.tab) }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h8M2 12h5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Từ Tester
          <span v-if="fromTesterCount > 0" class="nav-badge badge-orange">{{ fromTesterCount }}</span>
        </RouterLink>

        <RouterLink to="/brse/queue?tab=from-customer" class="nav-item"
          :class="{ active: route.path === '/brse/queue' && route.query.tab === 'from-customer' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="5" r="3" stroke="currentColor" stroke-width="1.3"/>
            <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Từ Khách hàng
          <span v-if="fromCustomerCount > 0" class="nav-badge badge-blue">{{ fromCustomerCount }}</span>
        </RouterLink>

        <RouterLink to="/brse/queue?tab=awaiting" class="nav-item"
          :class="{ active: route.path === '/brse/queue' && route.query.tab === 'awaiting' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.3"/>
            <path d="M8 5v3l2 2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Chờ xác nhận
          <span v-if="awaitingCount > 0" class="nav-badge badge-green">{{ awaitingCount }}</span>
        </RouterLink>

        <RouterLink to="/brse/queue?tab=checking" class="nav-item"
          :class="{ active: route.path === '/brse/queue' && route.query.tab === 'checking' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M5 8l2 2 4-4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.3"/>
          </svg>
          Đang kiểm tra
        </RouterLink>

        <div class="nav-section-label">Quản lý</div>

        <RouterLink to="/brse/projects" class="nav-item" :class="{ active: route.path === '/brse/projects' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/>
            <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
            <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
            <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.5"/>
          </svg>
          Dự án
        </RouterLink>
      </nav>

      <div class="sb-footer">
        <div class="user-av">{{ auth.userInitials }}</div>
        <div class="user-info">
          <span class="user-name">{{ auth.userName }}</span>
          <span class="user-role">{{ auth.role === 'pm' ? 'PM' : 'BrSE' }}</span>
        </div>
        <button class="logout-btn" @click="doLogout" title="Đăng xuất">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 5l3 3-3 3M13 8H6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </aside>

    <!-- ── Main area ──────────────────────────────── -->
    <div class="main-area">
      <!-- Topbar -->
      <header class="topbar">
        <span class="topbar-brand">QA Bridge</span>
        <div class="search-wrap">
          <svg class="si" width="14" height="14" viewBox="0 0 16 16" fill="none">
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
            <div class="tb-av">{{ auth.userInitials }}</div>
            <div class="tb-uinfo">
              <span class="tb-uname">{{ auth.userName }}</span>
              <span class="tb-urole">{{ auth.role === 'pm' ? 'PM' : 'BrSE' }}</span>
            </div>
            <button class="tb-logout" @click="doLogout" title="Đăng xuất">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 5l3 3-3 3M13 8H6" stroke="#aaa" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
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

const brseId = computed(() => auth.user?.id || '')

const fromTesterCount   = computed(() => qaStore.getBrseFromTester(brseId.value).length)
const fromCustomerCount = computed(() => qaStore.getBrseFromCustomer(brseId.value).length)
const awaitingCount     = computed(() => qaStore.getBrseAwaitingConfirm(brseId.value).length)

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
  router.push(`/brse/qa/${qa.id}`)
}
function doLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.brse-shell { display: flex; height: 100vh; background: #f0f2f5; overflow: hidden; }

/* ── Sidebar ── */
.sidebar {
  width: 230px; background: #1a2035;
  display: flex; flex-direction: column; flex-shrink: 0;
}
.sb-brand {
  padding: 18px 16px 16px; border-bottom: 1px solid rgba(255,255,255,0.07);
  display: flex; align-items: center; gap: 10px;
}
.brand-icon {
  width: 30px; height: 30px; background: #3b82f6; border-radius: 7px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.brand-title { font-size: 15px; font-weight: 700; color: #fff; }
.sb-nav { flex: 1; padding: 10px 10px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
.nav-section-label {
  font-size: 10px; font-weight: 600; color: rgba(255,255,255,0.3);
  text-transform: uppercase; letter-spacing: 0.8px;
  padding: 12px 12px 4px;
}
.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 12px; border-radius: 7px;
  font-size: 13.5px; color: rgba(255,255,255,0.5);
  text-decoration: none; transition: all 0.12s; position: relative;
}
.nav-item:hover { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.85); }
.nav-item.active { background: #3b82f6; color: #fff; font-weight: 500; }
.nav-item svg { flex-shrink: 0; opacity: 0.7; }
.nav-item.active svg { opacity: 1; }
.nav-badge {
  margin-left: auto; font-size: 10px; font-weight: 700;
  padding: 1px 6px; border-radius: 10px; min-width: 18px; text-align: center;
}
.badge-orange { background: #f59e0b; color: #fff; }
.badge-blue   { background: #3b82f6; color: #fff; }
.badge-green  { background: #22c55e; color: #fff; }
.sb-footer {
  padding: 12px 14px; border-top: 1px solid rgba(255,255,255,0.07);
  display: flex; align-items: center; gap: 10px;
}
.user-av {
  width: 30px; height: 30px; background: #3b82f6; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 11px; font-weight: 600; flex-shrink: 0;
}
.user-info { flex: 1; min-width: 0; }
.user-name { display: block; font-size: 12.5px; font-weight: 500; color: rgba(255,255,255,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.user-role { font-size: 11px; color: rgba(255,255,255,0.4); }
.logout-btn { background: none; border: none; cursor: pointer; color: rgba(255,255,255,0.3); padding: 4px; }
.logout-btn:hover { color: #ef4444; }

/* ── Main ── */
.main-area { flex: 1; display: flex; flex-direction: column; min-width: 0; overflow: hidden; }
.topbar {
  height: 54px; background: #fff; border-bottom: 1px solid #e8eaed;
  display: flex; align-items: center; padding: 0 24px; gap: 16px; flex-shrink: 0;
}
.topbar-brand { font-size: 16px; font-weight: 700; color: #3b82f6; white-space: nowrap; }
.search-wrap { position: relative; flex: 1; max-width: 420px; }
.si { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input {
  width: 100%; height: 36px; background: #f5f7fa; border: 1px solid #e8eaed;
  border-radius: 8px; padding: 0 12px 0 34px; font-size: 13.5px; color: #333; outline: none;
}
.search-input:focus { border-color: #3b82f6; background: #fff; }
.search-dropdown {
  position: absolute; top: calc(100% + 4px); left: 0; right: 0;
  background: #fff; border: 1px solid #e0e0e0; border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0,0,0,0.1); z-index: 500; overflow: hidden;
}
.search-result {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; cursor: pointer; border-bottom: 1px solid #f8f8f8;
}
.search-result:hover { background: #f5f5f5; }
.sr-code { font-size: 12px; font-weight: 600; color: #1a1a1a; min-width: 70px; }
.sr-desc { font-size: 12.5px; color: #666; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sr-status { font-size: 11px; padding: 2px 8px; border-radius: 4px; white-space: nowrap; }
.cls-pending  { background: #f1efe8; color: #5f5e5a; }
.cls-waiting  { background: #fef3c7; color: #92400e; }
.cls-review   { background: #dbeafe; color: #1e40af; }
.cls-matched  { background: #dcfce7; color: #166534; }
.cls-closed   { background: #f0f0f0; color: #888; }
.tb-right { margin-left: auto; display: flex; align-items: center; gap: 12px; }
.tb-user { display: flex; align-items: center; gap: 8px; }
.tb-av {
  width: 30px; height: 30px; background: #3b82f6; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; color: #fff; font-size: 11px; font-weight: 600;
}
.tb-uinfo { display: flex; flex-direction: column; }
.tb-uname { font-size: 13px; color: #333; font-weight: 500; line-height: 1.2; }
.tb-urole { font-size: 11px; color: #aaa; }
.tb-logout { background: none; border: none; cursor: pointer; padding: 4px; display: flex; align-items: center; }
.tb-logout:hover svg { stroke: #ef4444 !important; }
</style>
