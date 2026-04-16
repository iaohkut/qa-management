<template>
  <div class="queue-page">

    <!-- Tab bar -->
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

    <!-- Filter bar -->
    <div class="filter-bar">
      <div class="search-wrap">
        <svg class="si" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <circle cx="6.5" cy="6.5" r="5" stroke="#aaa" stroke-width="1.3"/>
          <path d="M10.5 10.5l3 3" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        <input class="search-input" v-model="filterQ" placeholder="Tìm kiếm câu hỏi..." />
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

    <!-- Tables -->
    <div class="table-card">

      <!-- Tab: Chờ trả lời (new-brse + again-brse) -->
      <template v-if="activeTab === 'pending'">
        <div class="table-hint hint-red">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2 4h12M2 8h9M2 12h6" stroke="#dc2626" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Các câu hỏi dưới đây đang chờ bạn trả lời bằng tiếng Nhật.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Câu hỏi (JA)</th><th>Ngày nhận</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-q">{{ qa.question_ja || qa.question_vi || '—' }}</td>
              <td class="td-date">{{ formatDate(qa.datetime_translated) }}</td>
              <td class="td-action">
                <button class="btn-view" @click="viewQA(qa.id)">Xem</button>
                <button class="btn-answer" @click="answerQA(qa.id)">Trả lời</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="7" class="empty-row">Không có câu hỏi nào đang chờ trả lời</td>
            </tr>
          </tbody>
        </table>
      </template>

      <!-- Tab: Đang soạn nháp (draft-customer) -->
      <template v-else-if="activeTab === 'drafts'">
        <div class="table-hint hint-yellow">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2 10.5V14h3.5l7-7-3.5-3.5-7 7z" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
          Các câu hỏi bạn đã bắt đầu soạn nhưng chưa gửi.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Câu trả lời nháp (JA)</th><th>Ngày nhận</th><th>Hành động</th>
          </tr></thead>
          <tbody>
            <tr v-for="qa in filtered" :key="qa.id" class="qa-row">
              <td class="td-code">{{ qa.request_code }}</td>
              <td class="td-proj">{{ qa.project_name }}</td>
              <td class="td-fn">{{ qa.function_name }}</td>
              <td><span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span></td>
              <td class="td-q">{{ qa.answer_ja || '—' }}</td>
              <td class="td-date">{{ formatDate(qa.datetime_translated) }}</td>
              <td class="td-action">
                <button class="btn-answer" @click="answerQA(qa.id)">Tiếp tục soạn</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="7" class="empty-row">Không có nháp nào</td>
            </tr>
          </tbody>
        </table>
      </template>

      <!-- Tab: Đã trả lời (customer-answered) -->
      <template v-else-if="activeTab === 'answered'">
        <div class="table-hint hint-green">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="#16a34a" stroke-width="1.3"/>
            <path d="M5 8l2 2 4-4" stroke="#16a34a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Các câu hỏi đã được bạn trả lời và gửi cho BRSE.
        </div>
        <table class="qa-table">
          <thead><tr>
            <th>Mã QA</th><th>Dự án</th><th>Chức năng</th>
            <th>Priority</th><th>Câu trả lời (JA)</th><th>Ngày trả lời</th><th>Hành động</th>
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
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="7" class="empty-row">Chưa có câu hỏi nào được trả lời</td>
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

const customerId = computed(() => auth.user?.id || '')
const activeTab = ref(route.query.tab || 'pending')
watch(() => route.query.tab, val => { if (val) activeTab.value = val })

const filterQ = ref('')
const filterProject = ref('')
const filterPriority = ref('')

const myProjects = computed(() => PROJECTS.filter(p => p.customer_id === customerId.value))

const pendingList  = computed(() => qaStore.getCustomerQueue(customerId.value).filter(q => ['new-brse', 'again-brse'].includes(q.status)))
const draftsList   = computed(() => qaStore.getCustomerQueue(customerId.value).filter(q => q.status === 'draft-customer'))
const answeredList = computed(() => qaStore.getCustomerAnswered(customerId.value))

const tabs = computed(() => [
  { key: 'pending',  label: 'Chờ trả lời',  count: pendingList.value.length,  cls: 'cnt-red'    },
  { key: 'drafts',   label: 'Đang soạn',     count: draftsList.value.length,   cls: 'cnt-yellow' },
  { key: 'answered', label: 'Đã trả lời',    count: answeredList.value.length, cls: ''           },
])

const currentList = computed(() => {
  if (activeTab.value === 'pending')  return pendingList.value
  if (activeTab.value === 'drafts')   return draftsList.value
  if (activeTab.value === 'answered') return answeredList.value
  return []
})

const filtered = computed(() =>
  currentList.value.filter(qa => {
    if (filterQ.value) {
      const q = filterQ.value.toLowerCase()
      if (
        !qa.request_code.toLowerCase().includes(q) &&
        !(qa.question_ja || '').toLowerCase().includes(q) &&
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
function viewQA(id)   { router.push(`/customer/qa/${id}`) }
function answerQA(id) { router.push(`/customer/qa/${id}?mode=answer`) }
</script>

<style scoped>
.queue-page { display: flex; flex-direction: column; flex: 1; overflow: hidden; }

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
.tab-btn.active { color: #185fa5; border-bottom-color: #378add; font-weight: 500; }
.tab-count {
  font-size: 11px; font-weight: 700; padding: 1px 7px;
  border-radius: 10px; min-width: 20px; text-align: center;
}
.cnt-red    { background: #fee2e2; color: #dc2626; }
.cnt-yellow { background: #fef3c7; color: #d97706; }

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
.search-input:focus { border-color: #378add; }
.fsel {
  height: 34px; border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 0 10px; font-size: 13px; background: #fff;
  color: #555; outline: none; cursor: pointer; min-width: 140px;
}

.table-card { flex: 1; overflow-y: auto; }
.table-hint {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 24px; font-size: 13px; border-bottom: 1px solid; flex-shrink: 0;
}
.hint-red    { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
.hint-yellow { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.hint-green  { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }

.qa-table { width: 100%; border-collapse: collapse; }
.qa-table thead tr { background: #fafafa; border-bottom: 1px solid #f0f0f0; }
.qa-table th {
  padding: 11px 18px; text-align: left; font-size: 12.5px; font-weight: 600; color: #666;
}
.qa-row { border-bottom: 1px solid #f5f5f5; transition: background 0.1s; }
.qa-row:hover { background: #fafcff; }
.qa-row td { padding: 12px 18px; font-size: 13px; color: #333; vertical-align: middle; }
.td-code { font-weight: 600; color: #1a1a1a; min-width: 90px; }
.td-proj { color: #555; }
.td-fn   { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.td-q    { max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #555; }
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
.btn-view:hover { border-color: #378add; color: #185fa5; }
.btn-answer {
  height: 30px; padding: 0 14px; border: none; border-radius: 6px;
  background: #378add; color: #fff; font-size: 12.5px; cursor: pointer; font-weight: 500;
}
.btn-answer:hover { background: #2272c3; }
</style>
