<template>
  <div class="dashboard">

    <div class="page-header">
      <h2 class="page-title">Dashboard</h2>
      <p class="page-sub">Xin chào, <strong>{{ auth.userName }}</strong> — đây là tổng quan Q&A của bạn</p>
    </div>

    <!-- Stats -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon icon-gray">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
            <rect x="9" y="1" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
            <rect x="1" y="9" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
            <rect x="9" y="9" width="6" height="6" rx="1" stroke="#fff" stroke-width="1.3"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Tổng câu hỏi nhận được</div>
          <div class="stat-value">{{ stats.total }}</div>
        </div>
      </div>
      <div class="stat-card clickable" @click="goQueue('pending')">
        <div class="stat-icon icon-red">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h9M2 12h6" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Chờ trả lời</div>
          <div class="stat-value red">{{ stats.pending }}</div>
        </div>
        <svg class="stat-arrow" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M5 8h6M8 5l3 3-3 3" stroke="#dc2626" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="stat-card">
        <div class="stat-icon icon-yellow">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <path d="M2 10.5V14h3.5l7-7-3.5-3.5-7 7z" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Đang soạn nháp</div>
          <div class="stat-value yellow">{{ stats.drafts }}</div>
        </div>
      </div>
      <div class="stat-card clickable" @click="goQueue('answered')">
        <div class="stat-icon icon-green">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#fff" stroke-width="1.3"/>
            <path d="M5 8l2 2 4-4" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="stat-body">
          <div class="stat-label">Đã trả lời</div>
          <div class="stat-value green">{{ stats.answered }}</div>
        </div>
        <svg class="stat-arrow" width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M5 8h6M8 5l3 3-3 3" stroke="#16a34a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>

    <!-- Urgent banner -->
    <div v-if="urgentItems.length > 0" class="urgent-banner">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 1L15 14H1L8 1z" stroke="#dc2626" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M8 6v4M8 11h.01" stroke="#dc2626" stroke-width="1.3" stroke-linecap="round"/>
      </svg>
      <span>Có <strong>{{ urgentItems.length }} câu hỏi</strong> ưu tiên cao đang chờ trả lời</span>
      <button class="urgent-link" @click="goQueue('pending')">Trả lời ngay →</button>
    </div>

    <!-- Pending QA list -->
    <div class="section-card">
      <div class="section-header">
        <span class="section-title">Câu hỏi chờ trả lời</span>
        <button class="section-link" @click="goQueue('pending')">Xem tất cả</button>
      </div>
      <div v-if="pendingList.length === 0" class="empty-section">
        Không có câu hỏi nào đang chờ trả lời
      </div>
      <div v-for="qa in pendingList" :key="qa.id" class="qa-item" @click="viewQA(qa.id)">
        <div class="qi-left">
          <div class="qi-top-row">
            <span class="qi-code">{{ qa.request_code }}</span>
            <span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span>
            <StatusBadge :status="qa.status" />
          </div>
          <div class="qi-question">{{ qa.question_ja || qa.question_vi || qa.function_name }}</div>
          <div class="qi-meta">{{ qa.project_name }} · {{ qa.function_name }}</div>
        </div>
        <div class="qi-right">
          <span class="qi-age">{{ formatAge(qa.datetime_translated) }}</span>
          <button class="btn-answer" @click.stop="viewQA(qa.id)">Trả lời</button>
        </div>
      </div>
    </div>

    <!-- Projects overview -->
    <div class="section-card">
      <div class="section-header">
        <span class="section-title">Dự án tham gia</span>
        <RouterLink to="/customer/projects" class="section-link">Xem tất cả</RouterLink>
      </div>
      <div class="proj-grid">
        <div v-for="p in myProjects" :key="p.id" class="proj-card">
          <div class="proj-header">
            <span class="cat-pill" :class="`cat-${p.catKey}`">{{ p.category }}</span>
            <span class="proj-status" :class="`ps-${p.status}`">{{ STATUS_LABELS[p.status] }}</span>
          </div>
          <div class="proj-name">{{ p.project_name }}</div>
          <div class="proj-desc">{{ p.description }}</div>
          <div class="proj-footer">
            <span class="proj-qa-count">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path d="M2 4h12M2 8h8M2 12h5" stroke="#888" stroke-width="1.3" stroke-linecap="round"/>
              </svg>
              {{ projectQACounts[p.id]?.pending || 0 }} chờ trả lời
            </span>
            <span class="proj-deadline" v-if="p.deadline_qa">
              Deadline: {{ formatDate(p.deadline_qa) }}
            </span>
          </div>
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

const customerId = computed(() => auth.user?.id || '')

const myProjects = computed(() =>
  PROJECTS.filter(p => p.customer_id === customerId.value)
)

const queueList   = computed(() => qaStore.getCustomerQueue(customerId.value))
const answeredList = computed(() => qaStore.getCustomerAnswered(customerId.value))

const pendingList = computed(() =>
  queueList.value.filter(q => q.status !== 'draft-customer').slice(0, 5)
)

const stats = computed(() => ({
  total:    qaStore.getCustomerAll(customerId.value).length,
  pending:  queueList.value.filter(q => ['new-brse', 'again-brse'].includes(q.status)).length,
  drafts:   queueList.value.filter(q => q.status === 'draft-customer').length,
  answered: answeredList.value.length,
}))

const urgentItems = computed(() =>
  queueList.value.filter(q => q.priority === 'High' && ['new-brse', 'again-brse'].includes(q.status))
)

const projectQACounts = computed(() => {
  const counts = {}
  myProjects.value.forEach(p => {
    counts[p.id] = {
      pending: queueList.value.filter(q => q.project_id === p.id && ['new-brse', 'again-brse'].includes(q.status)).length
    }
  })
  return counts
})

const STATUS_LABELS = {
  'pending': 'Pending', 'in-review': 'In Review',
  'matched': 'Matched', 'waiting': 'Waiting'
}

function goQueue(tab) { router.push(`/customer/queue?tab=${tab}`) }
function viewQA(id)   { router.push(`/customer/qa/${id}`) }

function formatDate(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
function formatAge(dt) {
  if (!dt) return ''
  const diff = Date.now() - new Date(dt).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'Vừa nhận'
  if (h < 24) return `${h}h trước`
  return `${Math.floor(h / 24)} ngày trước`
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

/* Stats */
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
.icon-gray   { background: #475569; }
.icon-red    { background: #ef4444; }
.icon-yellow { background: #f59e0b; }
.icon-green  { background: #22c55e; }
.stat-body { flex: 1; }
.stat-label { font-size: 12px; color: #888; margin-bottom: 4px; }
.stat-value { font-size: 26px; font-weight: 700; color: #1a1a1a; }
.stat-value.red    { color: #dc2626; }
.stat-value.yellow { color: #d97706; }
.stat-value.green  { color: #16a34a; }
.stat-arrow { flex-shrink: 0; }

/* Urgent banner */
.urgent-banner {
  display: flex; align-items: center; gap: 10px;
  background: #fef2f2; border: 1px solid #fca5a5; border-radius: 10px;
  padding: 12px 18px; font-size: 13.5px; color: #991b1b;
}
.urgent-link {
  margin-left: auto; background: none; border: none; cursor: pointer;
  color: #dc2626; font-size: 13px; font-weight: 600; text-decoration: underline;
}

/* Section cards */
.section-card { background: #fff; border: 1px solid #e8eaed; border-radius: 12px; overflow: hidden; }
.section-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #f0f0f0;
}
.section-title { font-size: 13.5px; font-weight: 600; color: #1a1a1a; }
.section-link {
  font-size: 12.5px; color: #378add; text-decoration: none; background: none;
  border: none; cursor: pointer; font-weight: 500;
}
.section-link:hover { text-decoration: underline; }
.empty-section { padding: 32px; text-align: center; color: #bbb; font-size: 13px; }

/* QA items */
.qa-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 20px; border-bottom: 1px solid #f8f8f8;
  cursor: pointer; transition: background 0.1s;
}
.qa-item:hover { background: #fafcff; }
.qa-item:last-child { border-bottom: none; }
.qi-left { flex: 1; min-width: 0; }
.qi-top-row { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.qi-code { font-size: 12.5px; font-weight: 600; color: #1a1a1a; }
.qi-question {
  font-size: 13.5px; color: #333; line-height: 1.4; margin-bottom: 4px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 560px;
}
.qi-meta { font-size: 12px; color: #aaa; }
.qi-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; padding-left: 16px; }
.qi-age { font-size: 11.5px; color: #bbb; }
.btn-answer {
  height: 30px; padding: 0 16px; border: none; border-radius: 6px;
  background: #378add; color: #fff; font-size: 12.5px; font-weight: 500; cursor: pointer;
}
.btn-answer:hover { background: #2272c3; }

/* Project grid */
.proj-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; padding: 16px 20px; }
.proj-card {
  border: 1px solid #e8eaed; border-radius: 10px; padding: 16px; cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.proj-card:hover { border-color: #b5d4f4; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.proj-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.cat-pill {
  display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 500;
}
.cat-ls { background: #faeeda; color: #854f0b; }
.cat-kh { background: #eaf3de; color: #3b6d11; }
.cat-vl { background: #e6f1fb; color: #185fa5; }
.proj-status { font-size: 11px; color: #888; }
.ps-in-review { color: #185fa5; }
.ps-matched   { color: #3b6d11; }
.proj-name { font-size: 14px; font-weight: 500; color: #1a1a1a; margin-bottom: 4px; }
.proj-desc { font-size: 12.5px; color: #888; line-height: 1.4; margin-bottom: 10px; }
.proj-footer { display: flex; align-items: center; justify-content: space-between; }
.proj-qa-count { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #888; }
.proj-deadline { font-size: 12px; color: #d97706; }

.prio-badge {
  display: inline-block; padding: 1px 8px; border-radius: 4px; font-size: 11px; font-weight: 600;
}
.prio-high   { background: #fee2e2; color: #dc2626; }
.prio-medium { background: #fef3c7; color: #d97706; }
.prio-low    { background: #dcfce7; color: #16a34a; }
</style>
