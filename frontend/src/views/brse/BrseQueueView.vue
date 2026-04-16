<template>
  <div class="queue-page">

    <!-- ── Tab bar ── -->
    <div class="tab-bar">
      <button
        v-for="t in tabs" :key="t.key"
        class="tab-btn" :class="{ active: activeTab === t.key }"
        @click="activeTab = t.key"
      >
        {{ t.label }}
        <span v-if="t.count > 0" class="tab-count" :class="t.cls">{{ t.count }}</span>
      </button>
    </div>

    <!-- ── Filter bar ── -->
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

    <!-- ── Tables ── -->
    <div class="table-card">

      <!-- Tab: Từ Tester (new-tester / draft-brse / again-tester) -->
      <template v-if="activeTab === 'from-tester'">
        <div class="table-hint hint-orange">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h8M2 12h5" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Các QA dưới đây cần được dịch câu hỏi từ Tiếng Việt sang Tiếng Nhật và gửi cho Khách hàng.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Câu hỏi (VI)</th><th>Trạng thái</th><th>Ngày tạo</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-q">{{ qa.question_vi || '—' }}</td>
              <td><StatusBadge :status="qa.status"/></td>
              <td class="td-date">{{ formatDate(qa.datetime_created) }}</td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa.id)">Xem</button>
                <button class="btn-translate" @click="translateQA(qa.id)">
                  {{ qa.status === 'draft-brse' ? 'Tiếp tục dịch' : 'Dịch ngay' }}
                </button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="8" class="empty-row">Không có QA nào cần dịch từ Tester</td>
            </tr>
          </tbody>
        </table>
      </template>

      <!-- Tab: Từ Khách hàng (customer-answered) -->
      <template v-else-if="activeTab === 'from-customer'">
        <div class="table-hint hint-blue">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#3b82f6" stroke-width="1.3"/>
            <path d="M8 7v4M8 5h.01" stroke="#3b82f6" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Các QA dưới đây có câu trả lời từ Khách hàng cần được dịch từ Tiếng Nhật sang Tiếng Việt.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Câu trả lời (JA)</th><th>Ngày nhận</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-q">{{ qa.answer_ja || '—' }}</td>
              <td class="td-date">{{ formatDate(qa.datetime_answered) }}</td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa.id)">Xem</button>
                <button class="btn-translate" @click="translateQA(qa.id)">Dịch trả lời</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="7" class="empty-row">Không có QA nào cần dịch từ Khách hàng</td>
            </tr>
          </tbody>
        </table>
      </template>

      <!-- Tab: Chờ xác nhận (brse-answered) -->
      <template v-else-if="activeTab === 'awaiting'">
        <div class="table-hint hint-green">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#16a34a" stroke-width="1.3"/>
            <path d="M5 8l2 2 4-4" stroke="#16a34a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Các QA đã được gửi cho Tester, đang chờ xác nhận từ Tester.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Tester</th><th>Câu trả lời (VI)</th><th>Ngày gửi</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-tester">{{ qa.user_name || qa.user_question }}</td>
              <td class="td-q">{{ qa.answer_vi || '—' }}</td>
              <td class="td-date">{{ formatDate(qa.datetime_answered) }}</td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa.id)">Xem</button>
                <button class="btn-edit" @click="editQA(qa.id)">Chỉnh sửa</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="8" class="empty-row">Không có QA nào đang chờ xác nhận</td>
            </tr>
          </tbody>
        </table>
      </template>

      <!-- Tab: Đang kiểm tra (tester-checking) -->
      <template v-else-if="activeTab === 'checking'">
        <div class="table-hint hint-purple">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#7c3aed" stroke-width="1.3"/>
            <path d="M8 5v3l2 2" stroke="#7c3aed" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Tester đang kiểm tra các QA này. Bạn có thể chỉnh sửa nếu cần.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Tester</th><th>Trạng thái</th><th>Ngày gửi</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-tester">{{ qa.user_name || qa.user_question }}</td>
              <td><StatusBadge :status="qa.status"/></td>
              <td class="td-date">{{ formatDate(qa.datetime_answered) }}</td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa.id)">Xem</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="8" class="empty-row">Không có QA nào đang được kiểm tra</td>
            </tr>
          </tbody>
        </table>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useQAStore } from '@/stores/qa.js'
import { PROJECTS } from '@/mock/data.js'
import StatusBadge from '@/components/common/StatusBadge.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const qaStore = useQAStore()

const brseId = computed(() => auth.user?.id || '')

// Sync tab with route query
const activeTab = ref(route.query.tab || 'from-tester')
watch(() => route.query.tab, val => { if (val) activeTab.value = val })

const filterQ = ref('')
const filterProject = ref('')
const filterPriority = ref('')

const myProjects = computed(() =>
  PROJECTS.filter(p => p.brse_id === brseId.value)
)

const fromTester   = computed(() => qaStore.getBrseFromTester(brseId.value))
const fromCustomer = computed(() => qaStore.getBrseFromCustomer(brseId.value))
const awaiting     = computed(() => qaStore.getBrseAwaitingConfirm(brseId.value))
const checking     = computed(() => qaStore.getBrseChecking(brseId.value))

const tabs = computed(() => [
  { key: 'from-tester',   label: 'Từ Tester',       count: fromTester.value.length,   cls: 'cnt-orange' },
  { key: 'from-customer', label: 'Từ Khách hàng',   count: fromCustomer.value.length, cls: 'cnt-blue'   },
  { key: 'awaiting',      label: 'Chờ xác nhận',    count: awaiting.value.length,     cls: 'cnt-green'  },
  { key: 'checking',      label: 'Đang kiểm tra',   count: checking.value.length,     cls: ''           },
])

const currentList = computed(() => {
  if (activeTab.value === 'from-tester')   return fromTester.value
  if (activeTab.value === 'from-customer') return fromCustomer.value
  if (activeTab.value === 'awaiting')      return awaiting.value
  if (activeTab.value === 'checking')      return checking.value
  return []
})

const filtered = computed(() =>
  currentList.value.filter(qa => {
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
)

function formatDate(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
function viewQA(id)      { router.push(`/brse/qa/${id}`) }
function translateQA(id) { router.push(`/brse/qa/${id}?mode=translate`) }
function editQA(id)      { router.push(`/brse/qa/${id}?mode=edit`) }
</script>

<style scoped>
.queue-page { display: flex; flex-direction: column; flex: 1; overflow: hidden; }

/* Tab bar */
.tab-bar {
  display: flex; background: #fff;
  border-bottom: 1px solid #eaecef; padding: 0 24px; flex-shrink: 0;
}
.tab-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 14px 20px; font-size: 13.5px; color: #888;
  background: none; border: none; border-bottom: 2.5px solid transparent;
  cursor: pointer; margin-bottom: -1px; transition: all 0.12s;
}
.tab-btn:hover { color: #333; }
.tab-btn.active { color: #2563eb; border-bottom-color: #3b82f6; font-weight: 500; }
.tab-count {
  font-size: 11px; font-weight: 700; padding: 1px 7px;
  border-radius: 10px; min-width: 20px; text-align: center;
}
.cnt-orange { background: #fef3c7; color: #d97706; }
.cnt-blue   { background: #dbeafe; color: #1d4ed8; }
.cnt-green  { background: #dcfce7; color: #16a34a; }

/* Filter bar */
.filter-bar {
  display: flex; gap: 10px; align-items: center;
  padding: 12px 24px; background: #fff;
  border-bottom: 1px solid #eaecef; flex-shrink: 0;
}
.search-wrap { position: relative; flex: 1; max-width: 280px; }
.si { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input {
  width: 100%; height: 34px; border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 0 10px 0 30px; font-size: 13px; outline: none;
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
  padding: 10px 24px; font-size: 13px;
  border-bottom: 1px solid; flex-shrink: 0;
}
.hint-orange { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.hint-blue   { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
.hint-green  { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
.hint-purple { background: #f5f3ff; border-color: #ddd6fe; color: #5b21b6; }

.qa-table { width: 100%; border-collapse: collapse; }
.qa-table thead tr { background: #fafafa; border-bottom: 1px solid #f0f0f0; }
.qa-table th {
  padding: 11px 18px; text-align: left;
  font-size: 12.5px; font-weight: 600; color: #666;
}
.qa-row { border-bottom: 1px solid #f5f5f5; transition: background 0.1s; }
.qa-row:hover { background: #f8faff; }
.qa-row td { padding: 12px 18px; font-size: 13px; color: #333; vertical-align: middle; }
.td-code { font-weight: 600; color: #1a1a1a; min-width: 90px; }
.td-proj, .td-tester { color: #555; }
.td-fn  { max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.td-q   { max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #555; }
.td-date { color: #888; white-space: nowrap; }
.td-action { display: flex; gap: 8px; align-items: center; }
.empty-row { text-align: center; padding: 48px; color: #bbb; font-size: 14px; }

.prio-badge {
  display: inline-block; padding: 2px 10px; border-radius: 4px; font-size: 11.5px; font-weight: 600;
}
.prio-high   { background: #fee2e2; color: #dc2626; }
.prio-medium { background: #fef3c7; color: #d97706; }
.prio-low    { background: #dcfce7; color: #16a34a; }

.btn-view {
  height: 30px; padding: 0 14px; border: 1px solid #e0e0e0;
  border-radius: 6px; background: #fff; font-size: 12.5px; color: #555;
  cursor: pointer; font-weight: 500;
}
.btn-view:hover { border-color: #3b82f6; color: #3b82f6; }
.btn-translate {
  height: 30px; padding: 0 14px; border: none; border-radius: 6px;
  background: #f59e0b; color: #fff; font-size: 12.5px; cursor: pointer; font-weight: 500;
}
.btn-translate:hover { background: #d97706; }
.btn-edit {
  height: 30px; padding: 0 14px; border: none; border-radius: 6px;
  background: #e0f2fe; color: #0369a1; font-size: 12.5px; cursor: pointer; font-weight: 500;
}
.btn-edit:hover { background: #bae6fd; }
</style>
