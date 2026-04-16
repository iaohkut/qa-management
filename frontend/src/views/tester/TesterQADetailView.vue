<template>
  <div class="detail-page">

    <!-- ── Not found ── -->
    <div v-if="!qa" class="not-found">
      <p>Không tìm thấy QA.</p>
      <button class="btn-outline" @click="$router.back()">Quay lại</button>
    </div>

    <template v-else>
      <!-- ── Page header ── -->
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
            <p class="qa-proj">{{ qa.project_name }} · {{ qa.sheet }}</p>
          </div>
        </div>

        <!-- Actions based on status -->
        <div class="header-actions">
          <!-- draft-tester: Save draft, Send to BRSE, Delete -->
          <template v-if="qa.status === 'draft-tester'">
            <button class="btn-danger" @click="confirmDelete = true">Xóa QA</button>
            <button class="btn-outline" @click="sendToBrse">Gửi lên BRSE</button>
          </template>
          <!-- new-tester: waiting for BRSE, read-only -->
          <!-- brse-answered: Start checking -->
          <template v-else-if="qa.status === 'brse-answered'">
            <button class="btn-primary" @click="doStartChecking">Bắt đầu kiểm tra</button>
          </template>
          <!-- tester-checking: Close or send back -->
          <template v-else-if="qa.status === 'tester-checking'">
            <button class="btn-outline" @click="showSendAgain = true">Gửi lại BRSE</button>
            <button class="btn-success" @click="doClose">Đóng QA</button>
          </template>
        </div>
      </div>

      <!-- ── Status hint banners ── -->
      <div v-if="qa.status === 'new-tester'" class="hint-bar hint-orange">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M8 1L15 14H1L8 1z" stroke="#d97706" stroke-width="1.3" stroke-linejoin="round"/>
          <path d="M8 6v4M8 11h.01" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        QA đang chờ BRSE dịch sang tiếng Nhật và trả lời.
      </div>
      <div v-if="qa.status === 'draft-tester'" class="hint-bar hint-gray">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#888" stroke-width="1.3"/>
          <path d="M8 7v4M8 5h.01" stroke="#888" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        QA đang ở trạng thái nháp. Hoàn thiện và gửi lên BRSE.
      </div>
      <div v-if="qa.status === 'brse-answered'" class="hint-bar hint-blue">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#3b82f6" stroke-width="1.3"/>
          <path d="M8 7v4M8 5h.01" stroke="#3b82f6" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        BRSE đã trả lời. Hãy kiểm tra câu trả lời bên dưới và bắt đầu kiểm tra.
      </div>
      <div v-if="qa.status === 'tester-checking'" class="hint-bar hint-purple">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="#7c3aed" stroke-width="1.3"/>
          <path d="M5 8l2 2 4-4" stroke="#7c3aed" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Đang trong quá trình kiểm tra. Xác nhận hoặc gửi lại BRSE nếu cần.
      </div>
      <div v-if="qa.status === 'again-tester'" class="hint-bar hint-orange">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 8a6 6 0 1 1 1.5 4" stroke="#d97706" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M2 12V8h4" stroke="#d97706" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Đã gửi lại BRSE. Đang chờ BRSE trả lời lại.
      </div>
      <div v-if="qa.status === 'closed'" class="hint-bar hint-green">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" fill="#dcfce7"/>
          <path d="M5 8l2 2 4-4" stroke="#16a34a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        QA đã được đóng. Không thể chỉnh sửa.
      </div>

      <!-- ── Body ── -->
      <div class="detail-body">

        <!-- Left: QA info -->
        <div class="info-col">

          <!-- Basic info -->
          <div class="card">
            <div class="card-title">Thông tin chung</div>
            <div class="info-grid">
              <div class="info-row"><span class="info-label">Dự án</span><span class="info-val">{{ qa.project_name }}</span></div>
              <div class="info-row"><span class="info-label">Sheet</span><span class="info-val">{{ qa.sheet }}</span></div>
              <div class="info-row"><span class="info-label">Chức năng</span><span class="info-val">{{ qa.function_name }}</span></div>
              <div class="info-row"><span class="info-label">Loại QA</span><span class="info-val">{{ qa.qa_type_name || '—' }}</span></div>
              <div class="info-row"><span class="info-label">BRSE</span><span class="info-val">{{ qa.brse_name || '—' }}</span></div>
              <div class="info-row"><span class="info-label">Người hỏi</span><span class="info-val">{{ qa.user_question }}</span></div>
              <div class="info-row"><span class="info-label">Ngày tạo</span><span class="info-val">{{ formatDate(qa.datetime_created) }}</span></div>
              <div class="info-row" v-if="qa.datetime_answered">
                <span class="info-label">Ngày trả lời</span><span class="info-val">{{ formatDate(qa.datetime_answered) }}</span>
              </div>
              <div class="info-row" v-if="qa.request_name">
                <span class="info-label">Request</span><span class="info-val">{{ qa.request_name }}</span>
              </div>
              <div class="info-row" v-if="qa.request_url">
                <span class="info-label">Request URL</span>
                <span class="info-val url-val">{{ qa.request_url }}</span>
              </div>
              <div class="info-row" v-if="qa.account_used">
                <span class="info-label">Account dùng</span><span class="info-val">{{ qa.account_used }}</span>
              </div>
            </div>
          </div>

          <!-- Question -->
          <div class="card">
            <div class="card-title">Câu hỏi</div>
            <div class="qa-block">
              <div class="qa-lang">
                <span class="lang-tag">VI</span>
                <p class="qa-text">{{ qa.question_vi || '—' }}</p>
              </div>
              <div class="qa-lang">
                <span class="lang-tag lang-ja">JA</span>
                <p class="qa-text muted">{{ qa.question_ja || 'BRSE chưa dịch' }}</p>
              </div>
            </div>
          </div>

          <!-- Answer (show when brse-answered+) -->
          <div v-if="hasAnswer" class="card">
            <div class="card-title">Câu trả lời</div>
            <div class="qa-block">
              <div class="qa-lang">
                <span class="lang-tag lang-ja">JA</span>
                <p class="qa-text">{{ qa.answer_ja || '—' }}</p>
              </div>
              <div class="qa-lang">
                <span class="lang-tag">VI</span>
                <p class="qa-text">{{ qa.answer_vi || '—' }}</p>
              </div>
            </div>
          </div>

          <!-- Again reason if sent back -->
          <div v-if="qa.again_reason" class="card">
            <div class="card-title">Lý do gửi lại</div>
            <p class="qa-text reason-text">{{ qa.again_reason }}</p>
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
              <div class="step-num">Bước {{ idx + 1 }}</div>
              <div v-if="ev.description_vi" class="step-desc">
                <span class="lang-tag-sm">VI</span>
                <span>{{ ev.description_vi }}</span>
              </div>
              <div v-if="ev.description_ja" class="step-desc">
                <span class="lang-tag-sm lang-ja">JA</span>
                <span>{{ ev.description_ja }}</span>
              </div>
              <div v-if="!ev.description_vi && !ev.description_ja" class="step-empty">Chưa có mô tả</div>
              <img v-if="ev.image_url" :src="ev.image_url" class="step-img" @click="previewImg = ev.image_url" />
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ── Delete confirm modal ── -->
    <div v-if="confirmDelete" class="modal-overlay" @click.self="confirmDelete = false">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">Xác nhận xóa</span>
          <button class="modal-close" @click="confirmDelete = false">✕</button>
        </div>
        <div class="modal-body">
          <p>Bạn có chắc chắn muốn xóa QA <strong>{{ qa?.request_code }}</strong> không?</p>
          <p class="del-warn">Thao tác này không thể hoàn tác.</p>
        </div>
        <div class="modal-footer">
          <button class="btn-outline" @click="confirmDelete = false">Hủy</button>
          <button class="btn-danger" @click="doDelete">Xóa</button>
        </div>
      </div>
    </div>

    <!-- ── Send again modal ── -->
    <div v-if="showSendAgain" class="modal-overlay" @click.self="showSendAgain = false">
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">Gửi lại BRSE</span>
          <button class="modal-close" @click="showSendAgain = false">✕</button>
        </div>
        <div class="modal-body">
          <label class="form-label">Lý do gửi lại <span class="req">*</span></label>
          <textarea
            v-model="againReason"
            class="form-textarea"
            rows="4"
            placeholder="Mô tả vấn đề cần BRSE kiểm tra lại..."
          ></textarea>
          <p v-if="againError" class="field-error">{{ againError }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn-outline" @click="showSendAgain = false">Hủy</button>
          <button class="btn-primary" @click="doSendAgain">Gửi lại</button>
        </div>
      </div>
    </div>

    <!-- ── Image preview ── -->
    <div v-if="previewImg" class="img-overlay" @click="previewImg = null">
      <img :src="previewImg" class="img-full" />
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQAStore } from '@/stores/qa.js'
import StatusBadge from '@/components/common/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const qaStore = useQAStore()

const qa = computed(() => qaStore.items.find(q => q.id === route.params.id) || null)

const hasAnswer = computed(() =>
  ['brse-answered', 'tester-checking', 'again-tester', 'closed'].includes(qa.value?.status)
)

const confirmDelete = ref(false)
const showSendAgain = ref(false)
const againReason = ref('')
const againError = ref('')
const previewImg = ref(null)

function formatDate(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

function doDelete() {
  const result = qaStore.deleteQA(route.params.id)
  if (result.success) {
    confirmDelete.value = false
    router.push('/tester/dashboard')
  } else {
    alert(result.message)
  }
}

function sendToBrse() {
  qaStore.sendToBrse(route.params.id)
}

function doStartChecking() {
  qaStore.startChecking(route.params.id)
}

function doClose() {
  qaStore.closeQA(route.params.id)
}

function doSendAgain() {
  againError.value = ''
  if (!againReason.value.trim()) {
    againError.value = 'Vui lòng nhập lý do gửi lại'
    return
  }
  qaStore.sendAgainToBrse(route.params.id, againReason.value.trim())
  showSendAgain.value = false
  againReason.value = ''
}
</script>

<style scoped>
.detail-page {
  display: flex; flex-direction: column;
  flex: 1; overflow-y: auto; background: #f4f6f8;
}
.not-found {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 16px; flex: 1;
  color: #aaa; font-size: 15px; padding: 60px;
}

/* Header */
.page-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 20px 28px; background: #fff;
  border-bottom: 1px solid #eaecef; flex-shrink: 0;
}
.header-left { display: flex; align-items: center; gap: 16px; }
.btn-back {
  display: flex; align-items: center; gap: 5px;
  background: none; border: none; cursor: pointer;
  font-size: 13px; color: #888; padding: 4px 0;
}
.btn-back:hover { color: #333; }
.header-row { display: flex; align-items: center; gap: 10px; margin-bottom: 3px; }
.qa-code { font-size: 16px; font-weight: 600; color: #1a1a1a; }
.qa-proj { font-size: 12.5px; color: #888; }
.header-actions { display: flex; gap: 10px; }

/* Status hints */
.hint-bar {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 28px; font-size: 13px;
  border-bottom: 1px solid; flex-shrink: 0;
}
.hint-blue   { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
.hint-orange { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.hint-gray   { background: #f9fafb; border-color: #e5e7eb; color: #6b7280; }
.hint-purple { background: #f5f3ff; border-color: #ddd6fe; color: #5b21b6; }
.hint-green  { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }

/* Body layout */
.detail-body {
  display: flex; gap: 18px; padding: 20px 28px;
  flex: 1; min-height: 0;
}
.info-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 14px; }
.evidence-col { width: 320px; flex-shrink: 0; display: flex; flex-direction: column; gap: 14px; }

/* Cards */
.card {
  background: #fff; border-radius: 10px;
  border: 1px solid #eaecef; padding: 18px;
}
.card-title {
  font-size: 12.5px; font-weight: 600; color: #666;
  text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 14px;
}
.card-title-row {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;
}
.step-count { font-size: 12px; color: #aaa; }

/* Info grid */
.info-grid { display: flex; flex-direction: column; gap: 8px; }
.info-row { display: flex; align-items: flex-start; gap: 12px; }
.info-label { font-size: 12.5px; color: #888; min-width: 110px; flex-shrink: 0; }
.info-val { font-size: 13px; color: #333; flex: 1; word-break: break-word; }
.url-val { color: #3b82f6; word-break: break-all; }

/* QA text blocks */
.qa-block { display: flex; flex-direction: column; gap: 12px; }
.qa-lang { display: flex; gap: 10px; align-items: flex-start; }
.lang-tag {
  display: inline-block; padding: 2px 8px; border-radius: 4px;
  font-size: 11px; font-weight: 600; background: #eff6ff; color: #2563eb;
  flex-shrink: 0; margin-top: 2px;
}
.lang-tag.lang-ja { background: #f0fdf4; color: #15803d; }
.lang-tag-sm {
  display: inline-block; padding: 1px 6px; border-radius: 3px;
  font-size: 10px; font-weight: 600; background: #eff6ff; color: #2563eb;
  flex-shrink: 0;
}
.lang-tag-sm.lang-ja { background: #f0fdf4; color: #15803d; }
.qa-text { font-size: 13.5px; color: #333; line-height: 1.6; margin: 0; flex: 1; }
.qa-text.muted { color: #aaa; }
.reason-text { font-size: 13.5px; color: #c2410c; line-height: 1.6; padding: 10px 14px; background: #fff7ed; border-radius: 6px; }

/* Priority */
.prio-badge {
  display: inline-block; padding: 2px 10px;
  border-radius: 4px; font-size: 11.5px; font-weight: 600;
}
.prio-high   { background: #fee2e2; color: #dc2626; }
.prio-medium { background: #fef3c7; color: #d97706; }
.prio-low    { background: #dcfce7; color: #16a34a; }

/* Evidence */
.steps-empty { text-align: center; padding: 24px; color: #bbb; font-size: 13px; }
.step-block { border: 1px solid #e8eaed; border-radius: 8px; padding: 12px; margin-bottom: 10px; background: #fafafa; }
.step-num { font-size: 12px; font-weight: 600; color: #3b82f6; margin-bottom: 8px; }
.step-desc { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; color: #444; margin-bottom: 5px; line-height: 1.5; }
.step-empty { font-size: 12px; color: #bbb; font-style: italic; }
.step-img {
  width: 100%; max-height: 160px; object-fit: contain;
  border-radius: 6px; margin-top: 8px; cursor: pointer;
  border: 1px solid #e5e7eb;
}

/* Buttons */
.btn-primary {
  height: 34px; padding: 0 18px; border-radius: 7px;
  background: #3b82f6; color: #fff; border: none;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-primary:hover { background: #2563eb; }
.btn-outline {
  height: 34px; padding: 0 16px; border-radius: 7px;
  background: #fff; color: #555; border: 1px solid #d0d0d0;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-outline:hover { border-color: #3b82f6; color: #3b82f6; }
.btn-success {
  height: 34px; padding: 0 18px; border-radius: 7px;
  background: #22c55e; color: #fff; border: none;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-success:hover { background: #16a34a; }
.btn-danger {
  height: 34px; padding: 0 16px; border-radius: 7px;
  background: #ef4444; color: #fff; border: none;
  font-size: 13px; font-weight: 500; cursor: pointer;
}
.btn-danger:hover { background: #dc2626; }

/* Modal */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.35);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}
.modal {
  background: #fff; border-radius: 12px; width: 440px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2); overflow: hidden;
}
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 22px; border-bottom: 1px solid #f0f0f0;
}
.modal-title { font-size: 15px; font-weight: 600; color: #1a1a1a; }
.modal-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #bbb; }
.modal-close:hover { color: #333; }
.modal-body { padding: 20px 22px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 22px; border-top: 1px solid #f0f0f0; }
.del-warn { font-size: 12.5px; color: #ef4444; margin-top: 8px; }
.form-label { display: block; font-size: 12.5px; font-weight: 500; color: #555; margin-bottom: 6px; }
.req { color: #ef4444; margin-left: 2px; }
.form-textarea {
  width: 100%; box-sizing: border-box;
  border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 10px 12px; font-size: 13px; color: #333;
  outline: none; resize: vertical; font-family: inherit;
}
.form-textarea:focus { border-color: #3b82f6; }
.field-error { font-size: 11.5px; color: #ef4444; margin-top: 5px; }

/* Image overlay */
.img-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.75);
  display: flex; align-items: center; justify-content: center;
  z-index: 2000; cursor: zoom-out;
}
.img-full { max-width: 90vw; max-height: 90vh; border-radius: 8px; }
</style>
