<template>
  <div class="dashboard">
    <!-- ── Tab bar ──────────────────────────────────── -->
    <div class="tab-bar">
      <button
        v-for="t in tabs" :key="t.key"
        class="tab-btn" :class="{ active: activeTab === t.key }"
        @click="activeTab = t.key"
      >
        {{ t.label }}
        <span v-if="t.count > 0" class="tab-count" :class="t.countCls">{{ t.count }}</span>
      </button>
    </div>

    <!-- ── Filter bar ───────────────────────────────── -->
    <div class="filter-bar">
      <div class="search-wrap">
        <svg class="si" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <circle cx="6.5" cy="6.5" r="5" stroke="#aaa" stroke-width="1.3"/>
          <path d="M10.5 10.5l3 3" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        <input class="search-input" v-model="filterQ" placeholder="Tìm kiếm..." />
      </div>
      <select class="fsel" v-model="filterProject">
        <option value="">Tất cả dự án</option>
        <option v-for="p in myProjects" :key="p.id" :value="p.id">{{ p.project_name }}</option>
      </select>
      <select class="fsel" v-model="filterPriority">
        <option value="">Tất cả priority</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>
    </div>

    <!-- ── Table ────────────────────────────────────── -->
    <div class="table-card">
      <!-- QA Cần Phản Hồi -->
      <template v-if="activeTab === 'need-review'">
        <div class="table-hint">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#3b82f6" stroke-width="1.3"/>
            <path d="M8 7v4M8 5h.01" stroke="#3b82f6" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          BRSE đã dịch xong câu trả lời — hãy kiểm tra và xác nhận từng QA bên dưới.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Câu trả lời (VI)</th><th>Trạng thái</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-answer">{{ qa.answer_vi || '—' }}</td>
              <td><StatusBadge :status="qa.status"/></td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa)">Xem chi tiết</button>
                <button class="btn-check" @click="startChecking(qa)">Bắt đầu kiểm tra</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0"><td colspan="7" class="empty-row">Không có QA nào cần phản hồi</td></tr>
          </tbody>
        </table>
      </template>

      <!-- QA Đã Gửi -->
      <template v-else-if="activeTab === 'sent'">
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Ngày tạo</th><th>Trạng thái</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-date">{{ formatDate(qa.datetime_created) }}</td>
              <td><StatusBadge :status="qa.status"/></td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa)">Xem</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0"><td colspan="7" class="empty-row">Chưa có QA nào được gửi</td></tr>
          </tbody>
        </table>
      </template>

      <!-- QA Chưa Dịch -->
      <template v-else-if="activeTab === 'not-translated'">
        <div class="table-hint hint-warn">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M8 1L15 14H1L8 1z" stroke="#d97706" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M8 6v4M8 11h.01" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Các QA dưới đây đã gửi cho BRSE nhưng chưa được dịch sang tiếng Nhật.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>BRSE phụ trách</th><th>Ngày gửi</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-brse">{{ qa.brse_name }}</td>
              <td class="td-date">{{ formatDate(qa.datetime_created) }}</td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa)">Xem</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0"><td colspan="7" class="empty-row">Tất cả QA đã được dịch</td></tr>
          </tbody>
        </table>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useQAStore } from '@/stores/qa.js'
import { PROJECTS } from '@/mock/data.js'
import StatusBadge from '@/components/common/StatusBadge.vue'

const router = useRouter()
const auth   = useAuthStore()
const qaStore = useQAStore()

const account = auth.user?.account || ''
const activeTab = ref('need-review')
const filterQ = ref('')
const filterProject = ref('')
const filterPriority = ref('')

const needReview     = computed(() => qaStore.getNeedReview(account))
const sent           = computed(() => qaStore.getMySent(account))
const notTranslated  = computed(() => qaStore.getNotTranslated(account))

const myProjects = computed(() =>
  PROJECTS.filter(p => p.members.includes(auth.user?.id || ''))
)

const tabs = computed(() => [
  { key: 'need-review',    label: 'Cần Phản Hồi',  count: needReview.value.length,    countCls: 'cnt-red' },
  { key: 'sent',           label: 'Đã Gửi',         count: sent.value.length,          countCls: 'cnt-blue' },
  { key: 'not-translated', label: 'Chưa Dịch',      count: notTranslated.value.length, countCls: 'cnt-orange' },
])

const currentList = computed(() => {
  if (activeTab.value === 'need-review')    return needReview.value
  if (activeTab.value === 'sent')           return sent.value
  if (activeTab.value === 'not-translated') return notTranslated.value
  return []
})

const filtered = computed(() => {
  return currentList.value.filter(qa => {
    if (filterQ.value) {
      const q = filterQ.value.toLowerCase()
      if (
        !qa.request_code.toLowerCase().includes(q) &&
        !(qa.question_vi || '').toLowerCase().includes(q) &&
        !qa.function_name.toLowerCase().includes(q)
      ) return false
    }
    if (filterProject.value && qa.project_id !== filterProject.value) return false
    if (filterPriority.value && qa.priority !== filterPriority.value) return false
    return true
  })
})

function formatDate(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function viewQA(qa) {
  qaStore.setActive(qa.id)
  router.push(`/tester/qa/${qa.id}`)
}

function startChecking(qa) {
  qaStore.startChecking(qa.id)
  router.push(`/tester/qa/${qa.id}`)
}
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 0; flex: 1; overflow: hidden; }

/* Tabs */
.tab-bar {
  display: flex; gap: 0;
  background: #fff;
  border-bottom: 1px solid #eaecef;
  padding: 0 24px;
  flex-shrink: 0;
}
.tab-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 14px 20px; font-size: 13.5px;
  color: #888; background: none; border: none;
  border-bottom: 2.5px solid transparent;
  cursor: pointer; margin-bottom: -1px;
  transition: all 0.12s;
}
.tab-btn:hover { color: #333; }
.tab-btn.active { color: #2563eb; border-bottom-color: #3b82f6; font-weight: 500; }
.tab-count {
  font-size: 11px; font-weight: 700;
  padding: 1px 7px; border-radius: 10px;
  min-width: 20px; text-align: center;
}
.cnt-red    { background: #fee2e2; color: #dc2626; }
.cnt-blue   { background: #dbeafe; color: #1d4ed8; }
.cnt-orange { background: #fef3c7; color: #d97706; }

/* Filter */
.filter-bar {
  display: flex; gap: 10px; align-items: center;
  padding: 14px 24px; background: #fff;
  border-bottom: 1px solid #eaecef; flex-shrink: 0;
}
.search-wrap { position: relative; flex: 1; max-width: 300px; }
.si { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input {
  width: 100%; height: 34px;
  border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 0 10px 0 32px; font-size: 13px; outline: none;
}
.search-input:focus { border-color: #3b82f6; }
.fsel {
  height: 34px; border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 0 10px; font-size: 13px; background: #fff;
  color: #555; outline: none; cursor: pointer; min-width: 140px;
}

/* Table */
.table-card { flex: 1; overflow-y: auto; }
.table-hint {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 24px; background: #eff6ff;
  border-bottom: 1px solid #dbeafe;
  font-size: 13px; color: #1d4ed8;
}
.table-hint.hint-warn { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.qa-table { width: 100%; border-collapse: collapse; }
.qa-table thead tr { background: #fafafa; border-bottom: 1px solid #f0f0f0; }
.qa-table th {
  padding: 12px 20px; text-align: left;
  font-size: 12.5px; font-weight: 600; color: #666;
}
.qa-row { border-bottom: 1px solid #f5f5f5; transition: background 0.1s; }
.qa-row:hover { background: #f8faff; }
.qa-row td { padding: 13px 20px; font-size: 13.5px; color: #333; vertical-align: middle; }
.td-code { font-weight: 600; color: #1a1a1a; min-width: 90px; }
.td-proj { color: #555; }
.td-fn { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.td-answer { max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #555; }
.td-brse, .td-date { color: #777; }
.td-action { display: flex; gap: 8px; align-items: center; }

/* Badges */
.prio-badge {
  display: inline-block; padding: 2px 10px;
  border-radius: 4px; font-size: 11.5px; font-weight: 600;
}
.prio-high   { background: #fee2e2; color: #dc2626; }
.prio-medium { background: #fef3c7; color: #d97706; }
.prio-low    { background: #dcfce7; color: #16a34a; }

/* Buttons */
.btn-view {
  height: 30px; padding: 0 14px;
  border: 1px solid #e0e0e0; border-radius: 6px;
  background: #fff; font-size: 12.5px; color: #555;
  cursor: pointer; font-weight: 500;
}
.btn-view:hover { border-color: #3b82f6; color: #3b82f6; }
.btn-check {
  height: 30px; padding: 0 14px;
  border: none; border-radius: 6px;
  background: #3b82f6; color: #fff;
  font-size: 12.5px; cursor: pointer; font-weight: 500;
}
.btn-check:hover { background: #2563eb; }
.empty-row { text-align: center; padding: 48px; color: #aaa; font-size: 14px; }
</style>
