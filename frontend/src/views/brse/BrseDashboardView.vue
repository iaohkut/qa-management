<template>
  <div class="dashboard">

    <!-- ── Page title ── -->
    <div class="page-header">
      <h2 class="page-title">Dashboard</h2>
      <p class="page-sub">Tổng quan công việc dịch thuật QA</p>
    </div>

    <!-- ── Stat cards ── -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon icon-total">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
            <rect x="9" y="1" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
            <rect x="1" y="9" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
            <rect x="9" y="9" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Tổng QA phụ trách</div>
          <div class="stat-value">{{ stats.total }}</div>
        </div>
      </div>
      <div class="stat-card clickable" @click="goQueue('from-tester')">
        <div class="stat-icon icon-orange">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h8M2 12h5" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Cần dịch từ Tester</div>
          <div class="stat-value orange">{{ stats.fromTester }}</div>
        </div>
        <svg class="stat-arrow" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M5 8h6M8 5l3 3-3 3" stroke="#d97706" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="stat-card clickable" @click="goQueue('from-customer')">
        <div class="stat-icon icon-blue">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="5" r="3" stroke="#fff" stroke-width="1.3"/>
            <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Cần dịch từ KH</div>
          <div class="stat-value blue">{{ stats.fromCustomer }}</div>
        </div>
        <svg class="stat-arrow" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M5 8h6M8 5l3 3-3 3" stroke="#2563eb" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="stat-card clickable" @click="goQueue('awaiting')">
        <div class="stat-icon icon-green">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#fff" stroke-width="1.3"/>
            <path d="M5 8l2 2 4-4" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Chờ tester xác nhận</div>
          <div class="stat-value green">{{ stats.awaiting }}</div>
        </div>
        <svg class="stat-arrow" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M5 8h6M8 5l3 3-3 3" stroke="#16a34a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>

    <!-- ── Overdue warning ── -->
    <div v-if="overdueItems.length > 0" class="warn-banner">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1L15 14H1L8 1z" stroke="#d97706" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M8 6v4M8 11h.01" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
      </svg>
      <span><strong>{{ overdueItems.length }} QA</strong> đang chờ dịch quá 2 ngày — cần xử lý sớm</span>
      <button class="warn-link" @click="goQueue('from-tester')">Xem ngay →</button>
    </div>

    <!-- ── Project overview ── -->
    <div class="section-card">
      <div class="section-header">
        <span class="section-title">Dự án phụ trách</span>
        <RouterLink to="/brse/projects" class="section-link">Xem tất cả</RouterLink>
      </div>
      <table class="proj-table">
        <thead><tr>
          <th>Dự án</th><th>Tester PIC</th><th>Deadline QA</th>
          <th class="th-center">Tổng QA</th><th class="th-center">Còn lại</th><th class="th-center">Tiến độ</th>
        </tr></thead>
        <tbody>
          <tr v-for="p in myProjects" :key="p.id" class="proj-row">
            <td class="td-pname">
              <span class="pname">{{ p.project_name }}</span>
            </td>
            <td class="td-pic">{{ p.pic }}</td>
            <td class="td-dl">
              <span v-if="p.deadline_qa" :class="isNearDeadline(p.deadline_qa) ? 'dl-warn' : 'dl-ok'">
                {{ formatDate(p.deadline_qa) }}
              </span>
              <span v-else class="dl-none">—</span>
            </td>
            <td class="td-num">{{ p.qa_total }}</td>
            <td class="td-num">
              <span :class="p.qa_remain > 0 ? 'num-remain' : 'num-done'">{{ p.qa_remain }}</span>
            </td>
            <td class="td-progress">
              <div class="prog-bar">
                <div class="prog-fill" :style="{ width: progressPct(p) + '%' }"></div>
              </div>
              <span class="prog-pct">{{ progressPct(p) }}%</span>
            </td>
          </tr>
          <tr v-if="myProjects.length === 0">
            <td colspan="6" class="empty-row">Không có dự án nào</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ── Recent activity ── -->
    <div class="section-card">
      <div class="section-header">
        <span class="section-title">QA gần đây cần xử lý</span>
        <button class="section-link" @click="goQueue('from-tester')">Xem hàng đợi</button>
      </div>
      <div v-if="recentPending.length === 0" class="empty-queue">
        Không có QA nào đang chờ xử lý
      </div>
      <div v-for="qa in recentPending" :key="qa.id" class="qa-item" @click="viewQA(qa.id)">
        <div class="qa-item-left">
          <div class="qa-code">{{ qa.request_code }}</div>
          <div class="qa-fn">{{ qa.function_name }}</div>
          <div class="qa-proj">{{ qa.project_name }}</div>
        </div>
        <div class="qa-item-right">
          <span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span>
          <StatusBadge :status="qa.status" />
          <span class="qa-age">{{ formatAge(qa.datetime_created) }}</span>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useQAStore } from '@/stores/qa.js'
import { PROJECTS } from '@/mock/data.js'
import StatusBadge from '@/components/common/StatusBadge.vue'

const router = useRouter()
const auth = useAuthStore()
const qaStore = useQAStore()

const brseId = computed(() => auth.user?.id || '')

const myProjects = computed(() =>
  PROJECTS.filter(p => p.brse_id === brseId.value)
)

const stats = computed(() => ({
  total:        qaStore.getBrseAll(brseId.value).length,
  fromTester:   qaStore.getBrseFromTester(brseId.value).length,
  fromCustomer: qaStore.getBrseFromCustomer(brseId.value).length,
  awaiting:     qaStore.getBrseAwaitingConfirm(brseId.value).length,
}))

const overdueItems = computed(() => {
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
  return qaStore.getBrseFromTester(brseId.value).filter(qa =>
    new Date(qa.datetime_created) < twoDaysAgo
  )
})

const recentPending = computed(() => {
  const fromT = qaStore.getBrseFromTester(brseId.value)
  const fromC = qaStore.getBrseFromCustomer(brseId.value)
  return [...fromT, ...fromC]
    .sort((a, b) => new Date(b.datetime_created) - new Date(a.datetime_created))
    .slice(0, 5)
})

function goQueue(tab) {
  router.push(`/brse/queue?tab=${tab}`)
}
function viewQA(id) {
  router.push(`/brse/qa/${id}`)
}

function formatDate(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function formatAge(dt) {
  if (!dt) return ''
  const diff = Date.now() - new Date(dt).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'Vừa xong'
  if (h < 24) return `${h}h trước`
  return `${Math.floor(h / 24)}d trước`
}

function isNearDeadline(dt) {
  if (!dt) return false
  const diff = new Date(dt).getTime() - Date.now()
  return diff < 7 * 24 * 60 * 60 * 1000
}

function progressPct(p) {
  if (!p.qa_total) return 0
  return Math.round(((p.qa_total - p.qa_remain) / p.qa_total) * 100)
}
</script>

<style scoped>
.dashboard {
  display: flex; flex-direction: column; gap: 20px;
  flex: 1; overflow-y: auto; padding: 24px 28px;
}

.page-header { margin-bottom: 4px; }
.page-title { font-size: 20px; font-weight: 600; color: #1a1a1a; margin: 0 0 4px; }
.page-sub { font-size: 13px; color: #888; }

/* Stat cards */
.stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.stat-card {
  background: #fff; border: 1px solid #e8eaed; border-radius: 12px;
  padding: 18px 20px; display: flex; align-items: center; gap: 14px;
}
.stat-card.clickable { cursor: pointer; transition: box-shadow 0.15s; }
.stat-card.clickable:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); border-color: #d0d0d0; }
.stat-icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.icon-total  { background: #475569; }
.icon-orange { background: #f59e0b; }
.icon-blue   { background: #3b82f6; }
.icon-green  { background: #22c55e; }
.stat-body { flex: 1; min-width: 0; }
.stat-label { font-size: 12px; color: #888; margin-bottom: 4px; }
.stat-value { font-size: 26px; font-weight: 700; color: #1a1a1a; }
.stat-value.orange { color: #d97706; }
.stat-value.blue   { color: #2563eb; }
.stat-value.green  { color: #16a34a; }
.stat-arrow { flex-shrink: 0; }

/* Warning banner */
.warn-banner {
  display: flex; align-items: center; gap: 10px;
  background: #fffbeb; border: 1px solid #fcd34d; border-radius: 10px;
  padding: 12px 18px; font-size: 13.5px; color: #92400e;
}
.warn-link {
  margin-left: auto; background: none; border: none; cursor: pointer;
  color: #d97706; font-size: 13px; font-weight: 600; text-decoration: underline;
}

/* Section cards */
.section-card {
  background: #fff; border: 1px solid #e8eaed; border-radius: 12px; overflow: hidden;
}
.section-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #f0f0f0;
}
.section-title { font-size: 13.5px; font-weight: 600; color: #1a1a1a; }
.section-link {
  font-size: 12.5px; color: #3b82f6; text-decoration: none; background: none;
  border: none; cursor: pointer; font-weight: 500;
}
.section-link:hover { text-decoration: underline; }

/* Project table */
.proj-table { width: 100%; border-collapse: collapse; }
.proj-table thead tr { border-bottom: 1px solid #f0f0f0; background: #fafafa; }
.proj-table th {
  padding: 10px 20px; text-align: left; font-size: 12px;
  font-weight: 600; color: #666;
}
.th-center { text-align: center; }
.proj-row { border-bottom: 1px solid #f8f8f8; transition: background 0.1s; cursor: pointer; }
.proj-row:hover { background: #f8faff; }
.proj-row td { padding: 12px 20px; font-size: 13px; }
.td-pname { font-weight: 500; }
.pname { color: #1a1a1a; }
.td-pic, .td-dl { color: #666; }
.td-num { text-align: center; font-weight: 500; color: #1a1a1a; }
.num-remain { color: #d97706; }
.num-done { color: #22c55e; }
.dl-warn { color: #ef4444; font-weight: 500; }
.dl-ok { color: #555; }
.dl-none { color: #ccc; }

.td-progress { display: flex; align-items: center; gap: 8px; }
.prog-bar { flex: 1; height: 6px; background: #f0f0f0; border-radius: 3px; overflow: hidden; min-width: 60px; }
.prog-fill { height: 100%; background: #3b82f6; border-radius: 3px; transition: width 0.3s; }
.prog-pct { font-size: 11.5px; color: #888; min-width: 30px; text-align: right; }

/* QA items */
.empty-queue { padding: 32px; text-align: center; color: #bbb; font-size: 13px; }
.qa-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 20px; border-bottom: 1px solid #f8f8f8;
  cursor: pointer; transition: background 0.1s;
}
.qa-item:hover { background: #f8faff; }
.qa-item:last-child { border-bottom: none; }
.qa-item-left { display: flex; flex-direction: column; gap: 3px; }
.qa-code { font-size: 12.5px; font-weight: 600; color: #1a1a1a; }
.qa-fn { font-size: 13px; color: #333; }
.qa-proj { font-size: 12px; color: #888; }
.qa-item-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.qa-age { font-size: 11.5px; color: #bbb; }

.prio-badge {
  display: inline-block; padding: 2px 8px; border-radius: 4px;
  font-size: 11px; font-weight: 600;
}
.prio-high   { background: #fee2e2; color: #dc2626; }
.prio-medium { background: #fef3c7; color: #d97706; }
.prio-low    { background: #dcfce7; color: #16a34a; }
.empty-row { text-align: center; padding: 32px; color: #bbb; font-size: 13px; }
</style>
