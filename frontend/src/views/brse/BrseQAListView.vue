<template>
  <div class="qa-list-page">
    <h1 class="page-title">QA List</h1>

    <!-- ── Filters ─────────────────────────── -->
    <div class="filter-bar">
      <div class="filter-select-wrap">
        <select class="fsel" v-model="filterProject">
          <option value="">All Project</option>
          <option v-for="p in projectOptions" :key="p" :value="p">{{ p }}</option>
        </select>
        <svg class="sel-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 4l4 4 4-4" stroke="#888" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="filter-select-wrap">
        <select class="fsel" v-model="filterStatus">
          <option value="">All Status</option>
          <option value="tester-waiting">Tester đợi dịch (VI→JA)</option>
          <option value="jp-waiting">Nhật đợi dịch (JA→VI)</option>
          <option value="done">Done</option>
        </select>
        <svg class="sel-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 4l4 4 4-4" stroke="#888" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
      </div>
      <input
        class="search-input"
        v-model="searchQ"
        placeholder="Search name QA..."
      />
    </div>

    <!-- ── Table ────────────────────────────── -->
    <div class="table-card">
      <table class="qa-table">
        <thead>
          <tr>
            <th class="col-name">Name QA</th>
            <th class="col-project">Project</th>
            <th class="col-round">Round</th>
            <th class="col-owner">Owner QA</th>
            <th class="col-pic">PIC Project</th>
            <th class="col-status">Status</th>
            <th class="col-action">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="qa in filteredQAs" :key="qa.id" class="qa-row" @click="openQA(qa)">
            <td class="td-name">{{ qa.name }}</td>
            <td class="td-project">{{ qa.project }}</td>
            <td class="td-round">{{ qa.round }}</td>
            <td class="td-owner">{{ qa.owner }}</td>
            <td class="td-pic">{{ qa.pic }}</td>
            <td class="td-status">
              <span class="status-badge" :class="`st-${qa.brseStatus}`">
                {{ STATUS_LABELS[qa.brseStatus] }}
              </span>
            </td>
            <td class="td-action" @click.stop>
              <button
                v-if="qa.brseStatus !== 'done'"
                class="translate-btn"
                @click="translateQA(qa)"
              >
                Translate
              </button>
              <span v-else class="no-action">—</span>
            </td>
          </tr>
          <tr v-if="filteredQAs.length === 0">
            <td colspan="7" class="empty-row">Không có QA nào phù hợp</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ── Translate Modal ───────────────────── -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 class="modal-title">{{ activeQA?.name }}</h3>
            <div class="modal-meta">
              <span class="meta-tag">{{ activeQA?.project }}</span>
              <span class="meta-tag">{{ activeQA?.round }}</span>
              <span class="status-badge" :class="`st-${activeQA?.brseStatus}`">
                {{ STATUS_LABELS[activeQA?.brseStatus] }}
              </span>
            </div>
          </div>
          <button class="close-btn" @click="showModal = false">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 3l10 10M13 3L3 13" stroke="#888" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="modal-body">
          <!-- Vietnamese question (read-only) -->
          <div class="form-group" v-if="activeQA?.brseStatus === 'tester-waiting'">
            <label class="flabel">Câu hỏi tiếng Việt <span class="ro-tag">read only</span></label>
            <textarea class="ftextarea ro" :value="activeQA?.questionVi" readonly></textarea>
          </div>

          <!-- Japanese answer (read-only) when translating JA→VI -->
          <div class="form-group" v-if="activeQA?.brseStatus === 'jp-waiting'">
            <label class="flabel">Câu trả lời tiếng Nhật <span class="ro-tag">read only</span></label>
            <textarea class="ftextarea ro" :value="activeQA?.answerJa" readonly></textarea>
          </div>

          <!-- Translation input -->
          <div class="form-group">
            <label class="flabel">
              {{ activeQA?.brseStatus === 'tester-waiting' ? 'Bản dịch tiếng Nhật (VI→JA)' : 'Bản dịch tiếng Việt (JA→VI)' }}
            </label>
            <textarea
              class="ftextarea"
              v-model="translateForm.translation"
              :placeholder="activeQA?.brseStatus === 'tester-waiting'
                ? 'Nhập bản dịch tiếng Nhật...'
                : 'Nhập bản dịch tiếng Việt...'"
              rows="5"
            ></textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-cancel" @click="showModal = false">Hủy</button>
          <button class="btn-save-draft" @click="saveDraft">Save Draft</button>
          <button class="btn-submit" @click="submitTranslation">
            {{ activeQA?.brseStatus === 'tester-waiting' ? 'Send to Customer' : 'Send to Tester' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'

const STATUS_LABELS = {
  'tester-waiting': 'Tester đợi dịch (VI→JA)',
  'jp-waiting':     'Nhật đợi dịch (JA→VI)',
  'done':           'Done',
}

const qaItems = ref([
  {
    id: 'b1', name: 'API Order – Path mismatch',
    project: 'JP-EC', round: 'Phase 2',
    owner: 'Tester A', pic: 'Tanaka',
    brseStatus: 'tester-waiting',
    questionVi: 'API /order/create trả về path không khớp với spec. Cần xác nhận endpoint đúng.',
    answerJa: '',
  },
  {
    id: 'b2', name: 'Payment API – Param unclear',
    project: 'JP-BANK', round: 'Phase 1',
    owner: 'Tester B', pic: 'Sato',
    brseStatus: 'jp-waiting',
    questionVi: 'Tham số amount trong API thanh toán không rõ đơn vị.',
    answerJa: 'amountフィールドは円単位で指定してください。例：1000は1000円を意味します。',
  },
  {
    id: 'b3', name: 'User Login – Confirm flow',
    project: 'JP-EC', round: 'Phase 2',
    owner: 'Tester C', pic: 'Yamada',
    brseStatus: 'done',
    questionVi: 'Flow xác nhận đăng nhập 2FA chưa đúng theo spec.',
    answerJa: '2FAのフローはOTPコードを入力後、確認ボタンを押す設計です。',
  },
  {
    id: 'b4', name: 'Cart item – Quantity limit',
    project: 'JP-EC', round: 'Phase 1',
    owner: 'Tester A', pic: 'Tanaka',
    brseStatus: 'tester-waiting',
    questionVi: 'Giới hạn số lượng item trong giỏ hàng là bao nhiêu?',
    answerJa: '',
  },
  {
    id: 'b5', name: 'Notification – Email delay',
    project: 'JP-BANK', round: 'Phase 2',
    owner: 'Tester D', pic: 'Sato',
    brseStatus: 'jp-waiting',
    questionVi: 'Email thông báo bị delay hơn 5 phút sau khi giao dịch.',
    answerJa: 'メール送信は非同期処理のため、最大10分の遅延が発生する場合があります。',
  },
])

const filterProject = ref('')
const filterStatus  = ref('')
const searchQ       = ref('')

const projectOptions = computed(() => [...new Set(qaItems.value.map(q => q.project))])

const filteredQAs = computed(() => {
  return qaItems.value.filter(qa => {
    if (filterProject.value && qa.project !== filterProject.value) return false
    if (filterStatus.value  && qa.brseStatus !== filterStatus.value) return false
    if (searchQ.value) {
      const q = searchQ.value.toLowerCase()
      if (!qa.name.toLowerCase().includes(q)) return false
    }
    return true
  })
})

const showModal   = ref(false)
const activeQA    = ref(null)
const translateForm = reactive({ translation: '' })

function openQA(qa) {
  if (qa.brseStatus === 'done') return
  translateQA(qa)
}

function translateQA(qa) {
  activeQA.value = qa
  translateForm.translation = ''
  showModal.value = true
}

function saveDraft() {
  showModal.value = false
}

function submitTranslation() {
  if (!activeQA.value) return
  const qa = qaItems.value.find(q => q.id === activeQA.value.id)
  if (!qa) return
  if (qa.brseStatus === 'tester-waiting') {
    qa.answerJa = translateForm.translation
    qa.brseStatus = 'jp-waiting'
  } else if (qa.brseStatus === 'jp-waiting') {
    qa.brseStatus = 'done'
  }
  showModal.value = false
}
</script>

<style scoped>
.qa-list-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

/* ── Filters ── */
.filter-bar {
  display: flex;
  gap: 12px;
  align-items: center;
}
.filter-select-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.fsel {
  height: 40px;
  min-width: 180px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  padding: 0 36px 0 14px;
  font-size: 14px;
  color: #333;
  background: #fff;
  appearance: none;
  cursor: pointer;
  outline: none;
}
.fsel:focus { border-color: #3b82f6; }
.sel-chevron {
  position: absolute;
  right: 12px;
  pointer-events: none;
}
.search-input {
  height: 40px;
  flex: 1;
  max-width: 280px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  padding: 0 14px;
  font-size: 14px;
  color: #333;
  outline: none;
  background: #fff;
}
.search-input:focus { border-color: #3b82f6; }

/* ── Table ── */
.table-card {
  background: #fff;
  border: 1px solid #e8eaed;
  border-radius: 12px;
  overflow: hidden;
}
.qa-table {
  width: 100%;
  border-collapse: collapse;
}
.qa-table thead tr {
  border-bottom: 1px solid #f0f0f0;
  background: #fafafa;
}
.qa-table th {
  padding: 14px 20px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: #555;
}
.col-name    { width: 28%; }
.col-project { width: 10%; }
.col-round   { width: 10%; }
.col-owner   { width: 11%; }
.col-pic     { width: 10%; }
.col-status  { width: 20%; }
.col-action  { width: 11%; }

.qa-row {
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background 0.1s;
}
.qa-row:hover { background: #f8faff; }
.qa-row td { padding: 14px 20px; font-size: 14px; color: #333; }
.td-name { font-weight: 500; color: #1a1a1a; }
.td-project, .td-round { color: #555; }
.td-owner, .td-pic { color: #555; }

/* Status badges */
.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
}
.st-tester-waiting { background: #fef3c7; color: #92400e; }
.st-jp-waiting     { background: #dbeafe; color: #1e40af; }
.st-done           { background: #dcfce7; color: #166534; }

/* Action */
.translate-btn {
  height: 32px;
  padding: 0 18px;
  border: 1.5px solid #d0d5dd;
  border-radius: 7px;
  background: #fff;
  font-size: 13px;
  color: #333;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.12s;
}
.translate-btn:hover {
  border-color: #3b82f6;
  color: #3b82f6;
  background: #eff6ff;
}
.no-action { color: #ccc; font-size: 16px; }
.empty-row {
  text-align: center;
  padding: 40px;
  color: #aaa;
  font-size: 14px;
}

/* ── Modal ── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-card {
  background: #fff;
  border-radius: 14px;
  width: 580px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  overflow: hidden;
}
.modal-header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px;
}
.modal-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}
.meta-tag {
  font-size: 12px;
  background: #f0f0f0;
  color: #555;
  padding: 2px 8px;
  border-radius: 4px;
}
.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: #888;
  flex-shrink: 0;
}
.close-btn:hover { color: #333; }
.modal-body {
  padding: 20px 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.form-group { display: flex; flex-direction: column; gap: 6px; }
.flabel {
  font-size: 12.5px;
  font-weight: 600;
  color: #555;
  display: flex;
  align-items: center;
  gap: 6px;
}
.ro-tag {
  font-size: 10px;
  background: #f1efe8;
  color: #5f5e5a;
  padding: 1px 6px;
  border-radius: 3px;
  font-weight: 400;
}
.ftextarea {
  width: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 13.5px;
  color: #333;
  resize: vertical;
  min-height: 90px;
  outline: none;
  line-height: 1.5;
  font-family: inherit;
}
.ftextarea:focus { border-color: #3b82f6; }
.ftextarea.ro { background: #f8f8f8; color: #777; }
.modal-footer {
  padding: 14px 24px 18px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
.btn-cancel {
  height: 38px;
  padding: 0 18px;
  background: #fff;
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  font-size: 13.5px;
  color: #555;
  cursor: pointer;
}
.btn-cancel:hover { background: #f5f5f5; }
.btn-save-draft {
  height: 38px;
  padding: 0 18px;
  background: #fff;
  border: 1px solid #3b82f6;
  border-radius: 8px;
  font-size: 13.5px;
  color: #3b82f6;
  cursor: pointer;
  font-weight: 500;
}
.btn-save-draft:hover { background: #eff6ff; }
.btn-submit {
  height: 38px;
  padding: 0 22px;
  background: #3b82f6;
  border: none;
  border-radius: 8px;
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}
.btn-submit:hover { background: #2563eb; }
</style>
