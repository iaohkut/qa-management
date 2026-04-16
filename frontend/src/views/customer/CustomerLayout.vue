<template>
  <div class="cu-shell">
    <!-- ── Sidebar ──────────────────────── -->
    <aside class="sidebar">
      <div class="sb-brand">
        <div class="brand-icon">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <rect x="1" y="1" width="7" height="7" rx="1.5" fill="#fff"/>
            <rect x="10" y="1" width="7" height="7" rx="1.5" fill="rgba(255,255,255,0.4)"/>
            <rect x="1" y="10" width="7" height="7" rx="1.5" fill="rgba(255,255,255,0.4)"/>
            <rect x="10" y="10" width="7" height="7" rx="1.5" fill="#fff"/>
          </svg>
        </div>
        <div class="brand-texts">
          <span class="brand-name">QA-Pentest</span>
          <span class="brand-tag">Customer</span>
        </div>
      </div>

      <nav class="sb-nav">
        <RouterLink to="/customer/dashboard" class="nav-item" :class="{ active: route.path === '/customer/dashboard' }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3"/>
            <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.6"/>
            <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3" opacity="0.6"/>
            <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3"/>
          </svg>
          Dashboard
        </RouterLink>

        <RouterLink to="/customer/queue" class="nav-item" :class="{ active: route.path.startsWith('/customer/queue') }">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h9M2 12h6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Câu hỏi cần trả lời
          <span v-if="pendingCount > 0" class="nav-badge">{{ pendingCount }}</span>
        </RouterLink>

        <RouterLink to="/customer/projects" class="nav-item" :class="{ active: route.path === '/customer/projects' }">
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
          <span class="user-role">Customer</span>
        </div>
        <button class="logout-btn" @click="doLogout" title="Đăng xuất">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 5l3 3-3 3M13 8H6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </aside>

    <!-- ── Main ─────────────────────── -->
    <div class="main-area">
      <header class="topbar">
        <div class="search-wrap">
          <svg class="si" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="5" stroke="#aaa" stroke-width="1.3"/>
            <path d="M10.5 10.5l3 3" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          <input
            class="search-input"
            v-model="searchQ"
            placeholder="Tìm kiếm câu hỏi..."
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
              <span class="sr-desc">{{ r.question_ja || r.question_vi || r.function_name }}</span>
              <StatusBadge :status="r.status" />
            </div>
          </div>
        </div>
        <div class="tb-right">
          <NotificationBell />
          <div class="tb-user">
            <div class="tb-av">{{ auth.userInitials }}</div>
            <div class="tb-uinfo">
              <span class="tb-uname">{{ auth.userName }}</span>
              <span class="tb-urole">Customer</span>
            </div>
            <button class="tb-logout" @click="doLogout">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3M10 5l3 3-3 3M13 8H6" stroke="#aaa" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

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
import StatusBadge from '@/components/common/StatusBadge.vue'

const auth = useAuthStore()
const qaStore = useQAStore()
const router = useRouter()
const route = useRoute()

const searchQ = ref('')
const showResults = ref(false)

const customerId = computed(() => auth.user?.id || '')

const pendingCount = computed(() =>
  qaStore.getCustomerQueue(customerId.value).filter(q => q.status !== 'draft-customer').length
)

const searchResults = computed(() => {
  const q = searchQ.value.trim().toLowerCase()
  if (!q) return []
  return qaStore.getCustomerAll(customerId.value).filter(qa =>
    qa.request_code.toLowerCase().includes(q) ||
    (qa.question_ja || '').toLowerCase().includes(q) ||
    qa.function_name.toLowerCase().includes(q)
  ).slice(0, 6)
})

function delayHide() { setTimeout(() => { showResults.value = false }, 150) }
function selectResult(qa) {
  searchQ.value = ''
  showResults.value = false
  router.push(`/customer/qa/${qa.id}`)
}
function doLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.cu-shell { display: flex; height: 100vh; background: #f4f6f8; overflow: hidden; }

/* Sidebar */
.sidebar {
  width: 230px; background: #16213e;
  display: flex; flex-direction: column; flex-shrink: 0;
}
.sb-brand {
  padding: 18px 16px 16px; border-bottom: 1px solid rgba(255,255,255,0.07);
  display: flex; align-items: center; gap: 10px;
}
.brand-icon {
  width: 32px; height: 32px; background: #378add; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.brand-texts { display: flex; flex-direction: column; }
.brand-name { font-size: 14px; font-weight: 600; color: #fff; line-height: 1.2; }
.brand-tag {
  font-size: 10px; color: rgba(255,255,255,0.4);
  background: rgba(55,138,221,0.25); padding: 1px 6px; border-radius: 3px;
  width: fit-content; margin-top: 2px; font-weight: 500; letter-spacing: 0.5px;
}
.sb-nav { flex: 1; padding: 12px 10px; display: flex; flex-direction: column; gap: 2px; }
.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: 7px;
  font-size: 13.5px; color: rgba(255,255,255,0.5);
  text-decoration: none; transition: all 0.12s; position: relative;
}
.nav-item:hover { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.85); }
.nav-item.active { background: rgba(55,138,221,0.2); color: #85b7eb; font-weight: 500; border-left: 3px solid #378add; padding-left: 9px; }
.nav-item svg { opacity: 0.6; flex-shrink: 0; }
.nav-item.active svg { opacity: 1; }
.nav-badge {
  margin-left: auto; background: #e24b4a; color: #fff;
  font-size: 10px; font-weight: 700; padding: 1px 7px;
  border-radius: 10px; min-width: 18px; text-align: center;
}
.sb-footer {
  padding: 12px 14px; border-top: 1px solid rgba(255,255,255,0.07);
  display: flex; align-items: center; gap: 10px;
}
.user-av {
  width: 30px; height: 30px; background: #378add; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 11px; font-weight: 600; flex-shrink: 0;
}
.user-info { flex: 1; min-width: 0; }
.user-name { display: block; font-size: 12.5px; font-weight: 500; color: rgba(255,255,255,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.user-role { font-size: 11px; color: rgba(255,255,255,0.35); }
.logout-btn { background: none; border: none; cursor: pointer; color: rgba(255,255,255,0.3); padding: 4px; }
.logout-btn:hover { color: #e24b4a; }

/* Main */
.main-area { flex: 1; display: flex; flex-direction: column; min-width: 0; overflow: hidden; }
.topbar {
  height: 54px; background: #fff; border-bottom: 1px solid #eaecef;
  display: flex; align-items: center; padding: 0 24px; gap: 16px; flex-shrink: 0;
}
.search-wrap { position: relative; flex: 1; max-width: 420px; }
.si { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input {
  width: 100%; height: 36px; background: #f5f7fa; border: 1px solid #e8eaed;
  border-radius: 8px; padding: 0 12px 0 34px; font-size: 13.5px; color: #333; outline: none;
}
.search-input:focus { border-color: #378add; background: #fff; }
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
.sr-code { font-size: 12px; font-weight: 600; color: #1a1a1a; min-width: 72px; flex-shrink: 0; }
.sr-desc { font-size: 12.5px; color: #666; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tb-right { margin-left: auto; display: flex; align-items: center; gap: 12px; }
.tb-user { display: flex; align-items: center; gap: 8px; }
.tb-av {
  width: 30px; height: 30px; background: #378add; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; color: #fff; font-size: 11px; font-weight: 600;
}
.tb-uinfo { display: flex; flex-direction: column; }
.tb-uname { font-size: 13px; color: #333; font-weight: 500; line-height: 1.2; }
.tb-urole { font-size: 11px; color: #aaa; }
.tb-logout { background: none; border: none; cursor: pointer; padding: 4px; display: flex; align-items: center; }
.tb-logout:hover svg { stroke: #e24b4a !important; }
</style>
