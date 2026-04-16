<template>
  <div class="detail-page">
    <div v-if="!qa" class="not-found">
      <p>Không tìm thấy câu hỏi.</p>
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

        <!-- Actions -->
        <div class="header-actions" v-if="isAnswerable">
          <button class="btn-outline" @click="saveDraft" :disabled="saving">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <path d="M2 10.5V14h3.5l7-7-3.5-3.5-7 7z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
            </svg>
            {{ saving === 'draft' ? 'Đang lưu...' : 'Lưu nháp' }}
          </button>
          <button class="btn-primary" @click="submitAnswer" :disabled="saving">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <path d="M2 8h10M8 4l4 4-4 4" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ saving === 'submit' ? 'Đang gửi...' : 'Gửi trả lời' }}
          </button>
        </div>
      </div>

      <!-- ── Hint banners ── -->
      <div v-if="qa.status === 'new-brse'" class="hint-bar hint-blue">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#378add" stroke-width="1.3"/>
          <path d="M8 7v4M8 5h.01" stroke="#378add" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        Câu hỏi đã được BRSE dịch sang tiếng Nhật — hãy xem và trả lời bên dưới.
      </div>
      <div v-if="qa.status === 'draft-customer'" class="hint-bar hint-yellow">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 10.5V14h3.5l7-7-3.5-3.5-7 7z" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        Đang soạn nháp — hoàn thiện câu trả lời và nhấn "Gửi trả lời" để gửi cho BRSE.
      </div>
      <div v-if="qa.status === 'again-brse'" class="hint-bar hint-orange">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 8a6 6 0 1 1 1.5 4" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M2 12V8h4" stroke="#d97706" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        BRSE đang chỉnh lại bản dịch — bạn có thể xem nhưng chưa thể trả lời.
      </div>
      <div v-if="qa.status === 'customer-answered'" class="hint-bar hint-green">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#16a34a" stroke-width="1.3"/>
          <path d="M5 8l2 2 4-4" stroke="#16a34a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Đã gửi câu trả lời cho BRSE thành công.
      </div>

      <!-- ── Body ── -->
      <div class="detail-body">

        <!-- Left col: Question + Answer form -->
        <div class="main-col">

          <!-- Meta info -->
          <div class="card">
            <div class="card-title">Thông tin câu hỏi</div>
            <div class="info-grid">
              <div class="info-row"><span class="info-lbl">Dự án</span><span class="info-val">{{ qa.project_name }}</span></div>
              <div class="info-row"><span class="info-lbl">Sheet</span><span class="info-val">{{ qa.sheet }}</span></div>
              <div class="info-row"><span class="info-lbl">Chức năng</span><span class="info-val">{{ qa.function_name }}</span></div>
              <div class="info-row"><span class="info-lbl">Loại QA</span><span class="info-val">{{ qa.qa_type_name || '—' }}</span></div>
              <div class="info-row"><span class="info-lbl">Ngày nhận</span><span class="info-val">{{ formatDate(qa.datetime_translated) }}</span></div>
              <div class="info-row" v-if="qa.request_url">
                <span class="info-lbl">Request URL</span>
                <span class="info-val url-val">{{ qa.request_url }}</span>
              </div>
            </div>
          </div>

          <!-- Question JA (primary for customer) -->
          <div class="card">
            <div class="card-title">Câu hỏi (日本語)</div>
            <div class="question-block ja-block">
              <span class="lang-dot ja">JA</span>
              <p class="question-text">{{ qa.question_ja || '—' }}</p>
            </div>
            <!-- Question VI (reference, collapsed by default) -->
            <div class="vi-toggle">
              <button class="toggle-btn" @click="showVI = !showVI">
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none"
                  :style="{ transform: showVI ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }">
                  <path d="M4 2l4 4-4 4" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
                {{ showVI ? 'Ẩn' : 'Xem' }} bản tiếng Việt (tham khảo)
              </button>
              <div v-if="showVI" class="question-block vi-block">
                <span class="lang-dot vi">VI</span>
                <p class="question-text vi-text">{{ qa.question_vi || '—' }}</p>
              </div>
            </div>
          </div>

          <!-- Answer form (editable when answerable) -->
          <div class="card" :class="{ 'card-editing': isAnswerable }">
            <div class="card-title-row">
              <span class="card-title">Câu trả lời của bạn (日本語)</span>
              <span v-if="isAnswerable" class="edit-tag">Đang nhập</span>
              <span v-if="qa.status === 'customer-answered'" class="sent-tag">Đã gửi</span>
            </div>

            <div v-if="isAnswerable">
              <textarea
                class="answer-textarea"
                v-model="form.answer_ja"
                rows="7"
                placeholder="回答をここに日本語で入力してください...&#10;(Nhập câu trả lời bằng tiếng Nhật tại đây...)"
              ></textarea>
              <p v-if="formErrors.answer_ja" class="field-error">{{ formErrors.answer_ja }}</p>
              <div class="answer-tips">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="6" stroke="#aaa" stroke-width="1.3"/>
                  <path d="M8 7v4M8 5h.01" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
                Vui lòng trả lời bằng tiếng Nhật. BRSE sẽ dịch câu trả lời sang tiếng Việt.
              </div>
            </div>
            <div v-else>
              <div class="question-block ja-block">
                <span class="lang-dot ja">JA</span>
                <p class="question-text" :class="{ 'text-muted': !qa.answer_ja }">
                  {{ qa.answer_ja || 'Chưa có câu trả lời' }}
                </p>
              </div>
            </div>
          </div>

          <!-- Action bar (bottom) -->
          <div v-if="isAnswerable" class="action-bar">
            <button class="btn-ghost" @click="$router.back()">Hủy</button>
            <div class="action-right">
              <button class="btn-outline" @click="saveDraft" :disabled="saving">
                {{ saving === 'draft' ? 'Đang lưu...' : 'Lưu nháp' }}
              </button>
              <button class="btn-primary" @click="submitAnswer" :disabled="saving">
                {{ saving === 'submit' ? 'Đang gửi...' : 'Gửi trả lời cho BRSE' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Right col: Evidence -->
        <div class="evidence-col">
          <div class="card">
            <div class="card-title-row">
              <span class="card-title">Evidence / Các bước</span>
              <span class="step-count">{{ qa.evidence?.length || 0 }} bước</span>
            </div>

            <div v-if="!qa.evidence?.length" class="steps-empty">Không có evidence</div>

            <div v-for="(ev, idx) in qa.evidence" :key="ev.id" class="step-block">
              <div class="step-header">
                <span class="step-num">Bước {{ idx + 1 }}</span>
              </div>

              <!-- Description JA (primary) -->
              <div class="step-desc-row" v-if="ev.description_ja">
                <span class="lang-tag-sm ja">JA</span>
                <p class="step-text">{{ ev.description_ja }}</p>
              </div>
              <!-- Description VI (reference) -->
              <div class="step-desc-row muted-row" v-if="ev.description_vi">
                <span class="lang-tag-sm vi">VI</span>
                <p class="step-text vi-ref">{{ ev.description_vi }}</p>
              </div>

              <!-- Customer note (editable if answerable) -->
              <div class="step-note-wrap">
                <label class="note-label">
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                    <path d="M2 10.5V14h3.5l7-7-3.5-3.5-7 7z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  </svg>
                  Ghi chú của bạn (tùy chọn)
                </label>
                <textarea
                  v-if="isAnswerable"
                  class="note-textarea"
                  v-model="form.evidenceNotes[ev.id]"
                  rows="2"
                  placeholder="コメントがあれば入力..."
                ></textarea>
                <p v-else-if="ev.customer_note" class="note-readonly">{{ ev.customer_note }}</p>
                <p v-else class="note-empty">Không có ghi chú</p>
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

    <!-- Image preview -->
    <div v-if="previewImg" class="img-overlay" @click="previewImg = null">
      <img :src="previewImg" class="img-full" />
    </div>

    <!-- Submit confirm modal -->
    <div v-if="showConfirm" class="modal-overlay" @click.self="showConfirm = false">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">Xác nhận gửi câu trả lời</span>
          <button class="modal-close" @click="showConfirm = false">✕</button>
        </div>
        <div class="modal-body">
          <p>Câu trả lời của bạn sẽ được gửi cho <strong>BRSE {{ qa?.brse_name }}</strong> để dịch sang tiếng Việt.</p>
          <p class="confirm-sub">Sau khi gửi, bạn không thể chỉnh sửa câu trả lời này.</p>
          <div class="confirm-preview">
            <div class="prev-label">Câu trả lời (JA):</div>
            <div class="prev-text">{{ form.answer_ja }}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-outline" @click="showConfirm = false">Kiểm tra lại</button>
          <button class="btn-primary" @click="confirmSubmit" :disabled="saving">
            {{ saving === 'submit' ? 'Đang gửi...' : 'Xác nhận gửi' }}
          </button>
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

// Statuses where customer can answer/edit
const isAnswerable = computed(() =>
  qa.value && ['new-brse', 'draft-customer'].includes(qa.value.status)
)

const showVI = ref(false)
const previewImg = ref(null)
const showConfirm = ref(false)
const saving = ref(null)

const form = reactive({ answer_ja: '', evidenceNotes: {} })
const formErrors = reactive({})

// Initialize form when QA loads
watch(qa, (val) => {
  if (!val) return
  form.answer_ja = val.answer_ja || ''
  form.evidenceNotes = {}
  val.evidence?.forEach(ev => {
    form.evidenceNotes[ev.id] = ev.customer_note || ''
  })
}, { immediate: true })

function saveDraft() {
  saving.value = 'draft'
  setTimeout(() => {
    qaStore.customerSaveDraft(route.params.id, {
      answer_ja: form.answer_ja,
      evidenceNotes: { ...form.evidenceNotes },
    })
    saving.value = null
  }, 200)
}

function submitAnswer() {
  Object.keys(formErrors).forEach(k => delete formErrors[k])
  if (!form.answer_ja.trim()) {
    formErrors.answer_ja = '回答を入力してください (Vui lòng nhập câu trả lời)'
    return
  }
  showConfirm.value = true
}

function confirmSubmit() {
  saving.value = 'submit'
  setTimeout(() => {
    qaStore.customerSubmitAnswer(route.params.id, {
      answer_ja: form.answer_ja,
      evidenceNotes: { ...form.evidenceNotes },
    })
    notifStore.push(`Khách hàng đã trả lời ${qa.value?.request_code}`, route.params.id)
    saving.value = null
    showConfirm.value = false
    router.push('/customer/queue?tab=answered')
  }, 300)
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
  flex: 1; overflow-y: auto; background: #f4f6f8;
}
.not-found {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 16px; flex: 1; color: #aaa; font-size: 15px; padding: 60px;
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
  background: none; border: none; cursor: pointer; font-size: 13px; color: #888;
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
.hint-blue   { background: #e6f1fb; border-color: #b5d4f4; color: #185fa5; }
.hint-yellow { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.hint-orange { background: #fff7ed; border-color: #fed7aa; color: #9a3412; }
.hint-green  { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }

/* Body */
.detail-body { display: flex; gap: 18px; padding: 20px 26px; flex: 1; min-height: 0; }
.main-col    { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
.evidence-col { width: 320px; flex-shrink: 0; display: flex; flex-direction: column; gap: 14px; }

/* Cards */
.card {
  background: #fff; border-radius: 10px; border: 1px solid #e8eaed; padding: 18px;
}
.card.card-editing { border-color: #378add; box-shadow: 0 0 0 3px rgba(55,138,221,0.08); }
.card-title {
  font-size: 12.5px; font-weight: 600; color: #666;
  text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 14px;
}
.card-title-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.edit-tag { font-size: 11px; color: #378add; background: #e6f1fb; padding: 2px 8px; border-radius: 4px; font-weight: 500; }
.sent-tag { font-size: 11px; color: #16a34a; background: #dcfce7; padding: 2px 8px; border-radius: 4px; font-weight: 500; }
.step-count { font-size: 12px; color: #aaa; }

/* Info */
.info-grid { display: flex; flex-direction: column; gap: 8px; }
.info-row { display: flex; align-items: flex-start; gap: 12px; }
.info-lbl { font-size: 12.5px; color: #888; min-width: 100px; flex-shrink: 0; }
.info-val { font-size: 13px; color: #333; flex: 1; word-break: break-word; }
.url-val { color: #378add; word-break: break-all; }

/* Question */
.question-block { display: flex; gap: 12px; align-items: flex-start; }
.ja-block { background: #f8feff; border: 1px solid #e0f0ff; border-radius: 8px; padding: 14px; }
.vi-block { margin-top: 10px; background: #fafafa; border: 1px solid #f0f0f0; border-radius: 8px; padding: 12px; }
.lang-dot {
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 20px; border-radius: 4px; font-size: 11px; font-weight: 700; flex-shrink: 0;
}
.lang-dot.ja { background: #dcfce7; color: #15803d; }
.lang-dot.vi { background: #eff6ff; color: #2563eb; }
.question-text { font-size: 14px; color: #222; line-height: 1.7; margin: 0; flex: 1; }
.vi-text { font-size: 13px; color: #666; }
.text-muted { color: #bbb; font-style: italic; }

.vi-toggle { margin-top: 10px; }
.toggle-btn {
  display: flex; align-items: center; gap: 5px;
  background: none; border: none; cursor: pointer; font-size: 12px;
  color: #aaa; padding: 4px 0; transition: color 0.12s;
}
.toggle-btn:hover { color: #555; }

/* Answer form */
.answer-textarea {
  width: 100%; box-sizing: border-box;
  border: 1px solid #d0d0d0; border-radius: 8px;
  padding: 12px 14px; font-size: 14px; color: #222;
  outline: none; resize: vertical; font-family: inherit; line-height: 1.7;
}
.answer-textarea:focus { border-color: #378add; }
.answer-tips {
  display: flex; align-items: center; gap: 6px;
  margin-top: 8px; font-size: 12px; color: #aaa;
}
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
.step-block { border: 1px solid #e8eaed; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #fafafa; }
.step-header { margin-bottom: 8px; }
.step-num { font-size: 12px; font-weight: 600; color: #378add; }
.step-desc-row { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 6px; }
.muted-row { opacity: 0.7; }
.lang-tag-sm {
  display: inline-block; padding: 1px 6px; border-radius: 3px; font-size: 10px; font-weight: 700; flex-shrink: 0; margin-top: 1px;
}
.lang-tag-sm.ja { background: #dcfce7; color: #15803d; }
.lang-tag-sm.vi { background: #eff6ff; color: #2563eb; }
.step-text { font-size: 12.5px; color: #444; line-height: 1.5; flex: 1; margin: 0; }
.vi-ref { font-size: 12px; color: #888; }
.step-note-wrap { margin-top: 8px; padding-top: 8px; border-top: 1px dashed #e5e7eb; }
.note-label {
  display: flex; align-items: center; gap: 5px;
  font-size: 11.5px; color: #aaa; margin-bottom: 5px;
}
.note-textarea {
  width: 100%; box-sizing: border-box;
  border: 1px solid #e0e0e0; border-radius: 6px;
  padding: 7px 10px; font-size: 12.5px; color: #333;
  outline: none; resize: vertical; font-family: inherit;
  background: #fff;
}
.note-textarea:focus { border-color: #378add; }
.note-readonly { font-size: 12.5px; color: #444; line-height: 1.5; margin: 0; }
.note-empty { font-size: 12px; color: #ccc; font-style: italic; margin: 0; }
.step-img-wrap { margin-top: 8px; }
.step-img { width: 100%; max-height: 160px; object-fit: contain; border-radius: 6px; cursor: pointer; border: 1px solid #e5e7eb; }

/* Buttons */
.btn-primary {
  display: flex; align-items: center; gap: 6px;
  height: 34px; padding: 0 18px; border-radius: 7px;
  background: #378add; color: #fff; border: none;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-primary:hover:not(:disabled) { background: #2272c3; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-outline {
  display: flex; align-items: center; gap: 6px;
  height: 34px; padding: 0 16px; border-radius: 7px;
  background: #fff; color: #555; border: 1px solid #d0d0d0;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-outline:hover:not(:disabled) { border-color: #378add; color: #185fa5; }
.btn-outline:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-ghost {
  height: 34px; padding: 0 16px; border-radius: 7px;
  background: none; color: #888; border: none; font-size: 13px; cursor: pointer;
}
.btn-ghost:hover { color: #333; }

/* Action bar */
.action-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 0; background: transparent;
}
.action-right { display: flex; gap: 10px; }

/* Modal */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.35);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.modal { background: #fff; border-radius: 12px; width: 460px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); overflow: hidden; }
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px; border-bottom: 1px solid #f0f0f0;
}
.modal-title { font-size: 15px; font-weight: 600; color: #1a1a1a; }
.modal-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #bbb; }
.modal-close:hover { color: #333; }
.modal-body { padding: 18px 20px; font-size: 13.5px; color: #444; line-height: 1.6; display: flex; flex-direction: column; gap: 10px; }
.confirm-sub { font-size: 12.5px; color: #888; }
.confirm-preview { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; }
.prev-label { font-size: 11.5px; font-weight: 600; color: #888; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
.prev-text { font-size: 13.5px; color: #333; line-height: 1.6; white-space: pre-wrap; }
.modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px; border-top: 1px solid #f0f0f0; }

/* Image overlay */
.img-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.75);
  display: flex; align-items: center; justify-content: center; z-index: 2000; cursor: zoom-out;
}
.img-full { max-width: 90vw; max-height: 90vh; border-radius: 8px; }
</style>
