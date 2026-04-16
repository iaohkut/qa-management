<template>
  <div class="detail-page">
    <div v-if="!qa" class="not-found">
      <p>Không tìm thấy QA.</p>
      <button class="btn-outline" @click="$router.back()">Quay lại</button>
    </div>

    <template v-else>
      <!-- ── Header ── -->
      <div class="page-header">
        <div class="header-left">
          <button class="btn-back" @click="$router.back()">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M10 3L5 8l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Quay lại
          </button>
          <div class="header-info">
            <div class="header-row">
              <h2 class="qa-code">{{ qa.request_code }}</h2>
              <StatusBadge :status="qa.status" />
              <span class="prio-badge" :class="`prio-${qa.priority?.toLowerCase()}`">{{ qa.priority }}</span>
            </div>
            <p class="qa-proj">{{ qa.project_name }} · {{ qa.sheet }} · {{ qa.function_name }}</p>
          </div>
        </div>

        <!-- Header actions -->
        <div class="header-actions">
          <!-- Translate question mode (new-tester / draft-brse / again-tester) -->
          <template v-if="isTranslateMode">
            <button class="btn-outline" @click="doDraftBrse" :disabled="saving">
              {{ saving === 'draft' ? 'Đang lưu...' : 'Lưu nháp' }}
            </button>
            <button class="btn-primary" @click="doSendToCustomer" :disabled="saving">
              {{ saving === 'send' ? 'Đang gửi...' : 'Gửi cho Khách hàng' }}
            </button>
          </template>
          <!-- Translate answer mode (customer-answered) -->
          <template v-else-if="isAnswerMode">
            <button class="btn-primary" @click="doSendToTester" :disabled="saving">
              {{ saving === 'send' ? 'Đang gửi...' : 'Gửi cho Tester' }}
            </button>
          </template>
          <!-- Read/edit mode (brse-answered / tester-checking) -->
          <template v-else-if="isEditableStatus">
            <template v-if="!editMode">
              <button class="btn-outline" @click="enterEditMode">Chỉnh sửa</button>
            </template>
            <template v-else>
              <button class="btn-ghost" @click="cancelEdit">Hủy</button>
              <button class="btn-primary" @click="saveEdit" :disabled="saving">
                {{ saving ? 'Đang lưu...' : 'Lưu & Thông báo' }}
              </button>
            </template>
          </template>
        </div>
      </div>

      <!-- ── Mode hint banners ── -->
      <div v-if="isTranslateMode && qa.status === 'new-tester'" class="hint-bar hint-orange">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 4h12M2 8h8M2 12h5" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        Dịch câu hỏi từ Tiếng Việt sang Tiếng Nhật, sau đó gửi cho Khách hàng.
      </div>
      <div v-if="qa.status === 'draft-brse'" class="hint-bar hint-gray">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#888" stroke-width="1.3"/>
          <path d="M8 7v4M8 5h.01" stroke="#888" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        Đang dịch dở — hoàn thiện bản dịch và gửi cho Khách hàng.
      </div>
      <div v-if="qa.status === 'again-tester'" class="hint-bar hint-orange">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 8a6 6 0 1 1 1.5 4" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M2 12V8h4" stroke="#d97706" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Tester đã gửi lại — xem lý do bên dưới và cập nhật bản dịch cho Khách hàng.
        <span v-if="qa.again_reason" class="hint-reason">Lý do: "{{ qa.again_reason }}"</span>
      </div>
      <div v-if="isAnswerMode" class="hint-bar hint-blue">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="5" r="3" stroke="#3b82f6" stroke-width="1.3"/>
          <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#3b82f6" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        Khách hàng đã trả lời — dịch câu trả lời từ Tiếng Nhật sang Tiếng Việt và gửi cho Tester.
      </div>
      <div v-if="qa.status === 'brse-answered' && !editMode" class="hint-bar hint-green">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#16a34a" stroke-width="1.3"/>
          <path d="M5 8l2 2 4-4" stroke="#16a34a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Đã gửi cho Tester — đang chờ xác nhận. Nhấn "Chỉnh sửa" nếu cần cập nhật.
      </div>
      <div v-if="qa.status === 'tester-checking' && !editMode" class="hint-bar hint-purple">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#7c3aed" stroke-width="1.3"/>
          <path d="M8 5v3l2 2" stroke="#7c3aed" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        Tester đang kiểm tra. Nhấn "Chỉnh sửa" nếu cần cập nhật nội dung.
      </div>

      <!-- ── Body ── -->
      <div class="detail-body">

        <!-- Left: Info + Question + Answer -->
        <div class="main-col">

          <!-- Basic info -->
          <div class="card">
            <div class="card-title">Thông tin chung</div>
            <div class="info-grid">
              <div class="info-row"><span class="info-lbl">Dự án</span><span class="info-val">{{ qa.project_name }}</span></div>
              <div class="info-row"><span class="info-lbl">Sheet</span><span class="info-val">{{ qa.sheet }}</span></div>
              <div class="info-row"><span class="info-lbl">Chức năng</span><span class="info-val">{{ qa.function_name }}</span></div>
              <div class="info-row"><span class="info-lbl">Loại QA</span><span class="info-val">{{ qa.qa_type_name || '—' }}</span></div>
              <div class="info-row"><span class="info-lbl">Tester</span><span class="info-val">{{ qa.user_name || qa.user_question }}</span></div>
              <div class="info-row"><span class="info-lbl">Ngày tạo</span><span class="info-val">{{ formatDate(qa.datetime_created) }}</span></div>
              <div class="info-row" v-if="qa.datetime_translated">
                <span class="info-lbl">Ngày dịch</span><span class="info-val">{{ formatDate(qa.datetime_translated) }}</span>
              </div>
              <div class="info-row" v-if="qa.request_url">
                <span class="info-lbl">Request URL</span>
                <span class="info-val url-val">{{ qa.request_url }}</span>
              </div>
              <div class="info-row" v-if="qa.account_used">
                <span class="info-lbl">Account dùng</span><span class="info-val">{{ qa.account_used }}</span>
              </div>
            </div>
          </div>

          <!-- Question VI (always read-only for BRSE) -->
          <div class="card">
            <div class="card-title">Câu hỏi từ Tester</div>
            <div class="qa-block">
              <div class="qa-lang">
                <span class="lang-tag vi">VI</span>
                <p class="qa-text">{{ qa.question_vi || '—' }}</p>
              </div>
            </div>
          </div>

          <!-- Question JA — editable when in translate/edit mode -->
          <div class="card" :class="{ 'card-editing': isTranslateMode || editMode }">
            <div class="card-title-row">
              <span class="card-title">Bản dịch câu hỏi (JA)</span>
              <span v-if="isTranslateMode || editMode" class="edit-tag">Đang chỉnh sửa</span>
            </div>
            <div v-if="isTranslateMode || editMode">
              <textarea
                class="edit-textarea"
                v-model="form.question_ja"
                rows="5"
                placeholder="Nhập bản dịch tiếng Nhật..."
              ></textarea>
              <p v-if="formErrors.question_ja" class="field-error">{{ formErrors.question_ja }}</p>
            </div>
            <div v-else class="qa-block">
              <div class="qa-lang">
                <span class="lang-tag ja">JA</span>
                <p class="qa-text" :class="{ muted: !qa.question_ja }">
                  {{ qa.question_ja || 'Chưa được dịch' }}
                </p>
              </div>
            </div>
          </div>

          <!-- Answer JA (read-only — from customer) -->
          <div v-if="showAnswerSection" class="card">
            <div class="card-title">Câu trả lời từ Khách hàng</div>
            <div class="qa-block">
              <div class="qa-lang">
                <span class="lang-tag ja">JA</span>
                <p class="qa-text" :class="{ muted: !qa.answer_ja }">
                  {{ qa.answer_ja || 'Chưa có câu trả lời' }}
                </p>
              </div>
            </div>
          </div>

          <!-- Answer VI — editable when in answer/edit mode -->
          <div v-if="showAnswerSection" class="card" :class="{ 'card-editing': isAnswerMode || editMode }">
            <div class="card-title-row">
              <span class="card-title">Bản dịch câu trả lời (VI)</span>
              <span v-if="isAnswerMode || editMode" class="edit-tag">Đang chỉnh sửa</span>
            </div>
            <div v-if="isAnswerMode || editMode">
              <textarea
                class="edit-textarea"
                v-model="form.answer_vi"
                rows="5"
                placeholder="Nhập bản dịch tiếng Việt..."
              ></textarea>
              <p v-if="formErrors.answer_vi" class="field-error">{{ formErrors.answer_vi }}</p>
            </div>
            <div v-else class="qa-block">
              <div class="qa-lang">
                <span class="lang-tag vi">VI</span>
                <p class="qa-text" :class="{ muted: !qa.answer_vi }">
                  {{ qa.answer_vi || 'Chưa được dịch' }}
                </p>
              </div>
            </div>
          </div>

        </div>

        <!-- Right: Evidence -->
        <div class="evidence-col">
          <div class="card">
            <div class="card-title-row">
              <span class="card-title">Evidence</span>
              <span class="step-count">{{ qa.evidence?.length || 0 }} bước</span>
            </div>

            <div v-if="!qa.evidence?.length" class="steps-empty">Không có evidence</div>

            <div v-for="(ev, idx) in qa.evidence" :key="ev.id" class="step-block">
              <div class="step-header">
                <span class="step-num">Bước {{ idx + 1 }}</span>
              </div>

              <!-- VI description (read-only) -->
              <div class="step-pair">
                <span class="lang-tag-sm vi">VI</span>
                <p class="step-text" :class="{ muted: !ev.description_vi }">
                  {{ ev.description_vi || 'Chưa có mô tả' }}
                </p>
              </div>

              <!-- JA description — editable in translate/edit mode -->
              <div class="step-pair">
                <span class="lang-tag-sm ja">JA</span>
                <div v-if="isTranslateMode || editMode" class="ev-edit-wrap">
                  <textarea
                    class="ev-textarea"
                    v-model="form.evidenceJa[ev.id]"
                    rows="2"
                    placeholder="Nhập mô tả tiếng Nhật..."
                  ></textarea>
                </div>
                <p v-else class="step-text" :class="{ muted: !ev.description_ja }">
                  {{ ev.description_ja || 'Chưa được dịch' }}
                </p>
              </div>

              <!-- Image -->
              <div v-if="ev.image_url" class="step-img-wrap">
                <img :src="ev.image_url" class="step-img" @click="previewImg = ev.image_url" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ── Image preview ── -->
    <div v-if="previewImg" class="img-overlay" @click="previewImg = null">
      <img :src="previewImg" class="img-full" />
    </div>

    <!-- ── Notification confirm modal ── -->
    <div v-if="showNotifyModal" class="modal-overlay" @click.self="showNotifyModal = false">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">Xác nhận lưu & thông báo</span>
          <button class="modal-close" @click="showNotifyModal = false">✕</button>
        </div>
        <div class="modal-body">
          <p>Thay đổi sẽ được lưu và thông báo sẽ được gửi đến:</p>
          <ul class="notify-list">
            <li v-if="qa?.user_question">
              <span class="notify-role tester">Tester</span> {{ qa?.user_name || qa?.user_question }}
            </li>
            <li>
              <span class="notify-role customer">Khách hàng</span> {{ qa?.brse_name ? 'via ' + qa.brse_name : '' }}
            </li>
          </ul>
        </div>
        <div class="modal-footer">
          <button class="btn-outline" @click="showNotifyModal = false">Hủy</button>
          <button class="btn-primary" @click="confirmSaveEdit">Lưu & Thông báo</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQAStore } from '@/stores/qa.js'
import { useNotificationStore } from '@/stores/notification.js'
import StatusBadge from '@/components/common/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const qaStore = useQAStore()
const notifStore = useNotificationStore()

const qa = computed(() => qaStore.items.find(q => q.id === route.params.id) || null)

// ── Mode detection ──────────────────────────────────────────────
// Statuses where BRSE needs to translate question VI→JA
const translateStatuses = ['new-tester', 'draft-brse', 'again-tester']
// Statuses where BRSE needs to translate answer JA→VI
const answerStatuses    = ['customer-answered']
// Statuses where BRSE can optionally edit (already sent)
const editableStatuses  = ['brse-answered', 'tester-checking']

const routeMode    = computed(() => route.query.mode || '')
const isTranslateMode = computed(() => qa.value && translateStatuses.includes(qa.value.status))
const isAnswerMode    = computed(() => qa.value && answerStatuses.includes(qa.value.status))
const isEditableStatus = computed(() => qa.value && editableStatuses.includes(qa.value.status))
const editMode = ref(routeMode.value === 'edit')

const showAnswerSection = computed(() =>
  qa.value && ['customer-answered', 'brse-answered', 'tester-checking', 'closed', 'again-tester'].includes(qa.value.status)
)

// ── Form state ─────────────────────────────────────────────────
const form = reactive({
  question_ja: '',
  answer_vi: '',
  evidenceJa: {},
})
const formErrors = reactive({})
const saving = ref(null)
const previewImg = ref(null)
const showNotifyModal = ref(false)

// Initialize form when QA loads
watch(qa, (val) => {
  if (!val) return
  form.question_ja = val.question_ja || ''
  form.answer_vi   = val.answer_vi   || ''
  form.evidenceJa  = {}
  val.evidence?.forEach(ev => {
    form.evidenceJa[ev.id] = ev.description_ja || ''
  })
}, { immediate: true })

// ── Actions ────────────────────────────────────────────────────
function doDraftBrse() {
  saving.value = 'draft'
  setTimeout(() => {
    qaStore.brseSaveDraft(route.params.id, {
      question_ja: form.question_ja,
      evidenceJa: { ...form.evidenceJa },
    })
    saving.value = null
  }, 200)
}

function doSendToCustomer() {
  Object.keys(formErrors).forEach(k => delete formErrors[k])
  if (!form.question_ja.trim()) {
    formErrors.question_ja = 'Vui lòng nhập bản dịch tiếng Nhật'
    return
  }
  saving.value = 'send'
  setTimeout(() => {
    qaStore.brseSendToCustomer(route.params.id, {
      question_ja: form.question_ja,
      evidenceJa: { ...form.evidenceJa },
    })
    notifStore.push(`BRSE đã dịch ${qa.value?.request_code} và gửi cho Khách hàng`, route.params.id)
    saving.value = null
    router.push('/brse/queue?tab=from-tester')
  }, 300)
}

function doSendToTester() {
  Object.keys(formErrors).forEach(k => delete formErrors[k])
  if (!form.answer_vi.trim()) {
    formErrors.answer_vi = 'Vui lòng nhập bản dịch tiếng Việt'
    return
  }
  saving.value = 'send'
  setTimeout(() => {
    qaStore.brseUpdateAnswer(route.params.id, { answer_vi: form.answer_vi })
    notifStore.push(`BRSE đã dịch câu trả lời ${qa.value?.request_code} và gửi cho Tester`, route.params.id)
    saving.value = null
    router.push('/brse/queue?tab=from-customer')
  }, 300)
}

function enterEditMode() {
  editMode.value = true
}
function cancelEdit() {
  editMode.value = false
  // Reset form to current QA values
  if (qa.value) {
    form.question_ja = qa.value.question_ja || ''
    form.answer_vi   = qa.value.answer_vi   || ''
    qa.value.evidence?.forEach(ev => {
      form.evidenceJa[ev.id] = ev.description_ja || ''
    })
  }
}
function saveEdit() {
  showNotifyModal.value = true
}
function confirmSaveEdit() {
  saving.value = true
  const payload = { question_ja: form.question_ja, answer_vi: form.answer_vi }
  qaStore.brseEditQA(route.params.id, payload)
  // Update evidence JA in place
  if (qa.value) {
    qa.value.evidence?.forEach(ev => {
      if (form.evidenceJa[ev.id] !== undefined) ev.description_ja = form.evidenceJa[ev.id]
    })
  }
  notifStore.push(`BRSE đã cập nhật QA ${qa.value?.request_code}`, route.params.id)
  showNotifyModal.value = false
  editMode.value = false
  saving.value = false
}

function formatDate(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}
</script>

<style scoped>
.detail-page {
  display: flex; flex-direction: column;
  flex: 1; overflow-y: auto; background: #f0f2f5;
}
.not-found {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 16px; flex: 1;
  color: #aaa; font-size: 15px; padding: 60px;
}

/* Header */
.page-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 26px; background: #fff;
  border-bottom: 1px solid #eaecef; flex-shrink: 0; gap: 16px;
}
.header-left { display: flex; align-items: center; gap: 16px; }
.btn-back {
  display: flex; align-items: center; gap: 5px;
  background: none; border: none; cursor: pointer; font-size: 13px; color: #888; padding: 4px 0;
}
.btn-back:hover { color: #333; }
.header-row { display: flex; align-items: center; gap: 10px; margin-bottom: 3px; }
.qa-code { font-size: 16px; font-weight: 600; color: #1a1a1a; }
.qa-proj { font-size: 12.5px; color: #888; }
.header-actions { display: flex; gap: 10px; flex-shrink: 0; }

/* Hint banners */
.hint-bar {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 26px; font-size: 13px; border-bottom: 1px solid; flex-shrink: 0;
}
.hint-orange { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.hint-blue   { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
.hint-green  { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
.hint-purple { background: #f5f3ff; border-color: #ddd6fe; color: #5b21b6; }
.hint-gray   { background: #f9fafb; border-color: #e5e7eb; color: #6b7280; }
.hint-reason { margin-left: 6px; font-style: italic; background: rgba(0,0,0,0.05); padding: 2px 8px; border-radius: 4px; }

/* Body */
.detail-body { display: flex; gap: 18px; padding: 20px 26px; flex: 1; min-height: 0; }
.main-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
.evidence-col { width: 320px; flex-shrink: 0; display: flex; flex-direction: column; gap: 14px; }

/* Cards */
.card {
  background: #fff; border-radius: 10px;
  border: 1px solid #e8eaed; padding: 18px;
}
.card.card-editing { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.08); }
.card-title {
  font-size: 12.5px; font-weight: 600; color: #666;
  text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 14px;
}
.card-title-row {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;
}
.edit-tag { font-size: 11px; color: #3b82f6; font-weight: 500; background: #eff6ff; padding: 2px 8px; border-radius: 4px; }
.step-count { font-size: 12px; color: #aaa; }

/* Info grid */
.info-grid { display: flex; flex-direction: column; gap: 8px; }
.info-row { display: flex; align-items: flex-start; gap: 12px; }
.info-lbl { font-size: 12.5px; color: #888; min-width: 110px; flex-shrink: 0; }
.info-val { font-size: 13px; color: #333; flex: 1; word-break: break-word; }
.url-val { color: #3b82f6; word-break: break-all; }

/* QA text */
.qa-block { display: flex; flex-direction: column; gap: 12px; }
.qa-lang  { display: flex; gap: 10px; align-items: flex-start; }
.lang-tag {
  display: inline-block; padding: 2px 8px; border-radius: 4px;
  font-size: 11px; font-weight: 600; flex-shrink: 0; margin-top: 2px;
}
.lang-tag.vi { background: #eff6ff; color: #2563eb; }
.lang-tag.ja { background: #f0fdf4; color: #15803d; }
.lang-tag-sm {
  display: inline-block; padding: 1px 6px; border-radius: 3px;
  font-size: 10px; font-weight: 600; flex-shrink: 0;
}
.lang-tag-sm.vi { background: #eff6ff; color: #2563eb; }
.lang-tag-sm.ja { background: #f0fdf4; color: #15803d; }
.qa-text { font-size: 13.5px; color: #333; line-height: 1.6; margin: 0; flex: 1; }
.qa-text.muted { color: #bbb; font-style: italic; }

/* Edit form */
.edit-textarea {
  width: 100%; box-sizing: border-box;
  border: 1px solid #d0d0d0; border-radius: 7px;
  padding: 10px 12px; font-size: 13.5px; color: #333;
  outline: none; resize: vertical; font-family: inherit; line-height: 1.6;
}
.edit-textarea:focus { border-color: #3b82f6; }
.field-error { font-size: 11.5px; color: #ef4444; margin-top: 5px; }

/* Priority */
.prio-badge {
  display: inline-block; padding: 2px 10px; border-radius: 4px; font-size: 11.5px; font-weight: 600;
}
.prio-high   { background: #fee2e2; color: #dc2626; }
.prio-medium { background: #fef3c7; color: #d97706; }
.prio-low    { background: #dcfce7; color: #16a34a; }

/* Evidence */
.steps-empty { text-align: center; padding: 24px; color: #bbb; font-size: 13px; }
.step-block  { border: 1px solid #e8eaed; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #fafafa; }
.step-header { margin-bottom: 8px; }
.step-num    { font-size: 12px; font-weight: 600; color: #3b82f6; }
.step-pair   { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 8px; }
.step-text   { font-size: 12.5px; color: #444; line-height: 1.5; flex: 1; margin: 0; }
.step-text.muted { color: #bbb; font-style: italic; }
.ev-edit-wrap { flex: 1; }
.ev-textarea {
  width: 100%; box-sizing: border-box;
  border: 1px solid #d0d0d0; border-radius: 6px;
  padding: 7px 10px; font-size: 12.5px; color: #333;
  outline: none; resize: vertical; font-family: inherit;
}
.ev-textarea:focus { border-color: #3b82f6; }
.step-img-wrap { margin-top: 6px; }
.step-img {
  width: 100%; max-height: 160px; object-fit: contain;
  border-radius: 6px; cursor: pointer; border: 1px solid #e5e7eb;
}

/* Buttons */
.btn-primary {
  height: 34px; padding: 0 18px; border-radius: 7px;
  background: #3b82f6; color: #fff; border: none;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-primary:hover:not(:disabled) { background: #2563eb; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-outline {
  height: 34px; padding: 0 16px; border-radius: 7px;
  background: #fff; color: #555; border: 1px solid #d0d0d0;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-outline:hover:not(:disabled) { border-color: #3b82f6; color: #3b82f6; }
.btn-outline:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-ghost {
  height: 34px; padding: 0 16px; border-radius: 7px;
  background: none; color: #888; border: none;
  font-size: 13px; cursor: pointer;
}
.btn-ghost:hover { color: #333; }

/* Modal */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.35);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.modal { background: #fff; border-radius: 12px; width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); overflow: hidden; }
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #f0f0f0;
}
.modal-title { font-size: 15px; font-weight: 600; color: #1a1a1a; }
.modal-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #bbb; }
.modal-close:hover { color: #333; }
.modal-body { padding: 18px 20px; font-size: 13.5px; color: #444; line-height: 1.6; }
.modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; border-top: 1px solid #f0f0f0; }
.notify-list { margin: 10px 0 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; }
.notify-list li { display: flex; align-items: center; gap: 8px; list-style: none; padding-left: 0; }
.notify-role {
  font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 4px;
}
.notify-role.tester   { background: #dbeafe; color: #1d4ed8; }
.notify-role.customer { background: #dcfce7; color: #166534; }

/* Image overlay */
.img-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.75);
  display: flex; align-items: center; justify-content: center; z-index: 2000; cursor: zoom-out;
}
.img-full { max-width: 90vw; max-height: 90vh; border-radius: 8px; }
</style>
