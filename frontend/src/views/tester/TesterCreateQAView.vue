<template>
  <div class="create-qa-page">

    <!-- ── Step 1: Project lookup ──────────────────── -->
    <template v-if="step === 'lookup'">
      <div class="page-header">
        <h2 class="page-title">Tạo QA mới</h2>
        <p class="page-sub">Nhập tên dự án để bắt đầu tạo Q&A</p>
      </div>

      <div class="lookup-card">
        <div class="form-row">
          <label class="form-label">Tên dự án <span class="req">*</span></label>
          <div class="input-row">
            <input
              v-model="lookupName"
              class="form-input"
              placeholder="VD: QA-Pentest"
              @keyup.enter="doLookup"
            />
            <button class="btn-primary" @click="doLookup">Kiểm tra</button>
          </div>
          <p v-if="lookupError" class="field-error">{{ lookupError }}</p>
        </div>

        <div v-if="existingProjects.length" class="suggestions">
          <p class="sug-label">Dự án gợi ý:</p>
          <button
            v-for="p in existingProjects" :key="p.id"
            class="sug-chip"
            @click="selectProject(p)"
          >{{ p.project_name }}</button>
        </div>
      </div>
    </template>

    <!-- ── Step 2: New project redirect notice ──────── -->
    <template v-else-if="step === 'new-project'">
      <div class="page-header">
        <h2 class="page-title">Dự án chưa tồn tại</h2>
        <p class="page-sub">Dự án "{{ lookupName }}" không tìm thấy trong hệ thống</p>
      </div>

      <div class="notice-card">
        <div class="notice-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#f59e0b" stroke-width="1.5"/>
            <path d="M12 8v5M12 15.5h.01" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="notice-body">
          <p class="notice-title">Cần tạo dự án mới trước</p>
          <p class="notice-desc">Dự án <strong>"{{ lookupName }}"</strong> chưa tồn tại. Bạn cần tạo dự án này trước khi tạo QA.</p>
          <div class="notice-actions">
            <button class="btn-primary" @click="goCreateProject">Tạo dự án mới</button>
            <button class="btn-outline" @click="step = 'lookup'">Nhập lại tên khác</button>
          </div>
        </div>
      </div>
    </template>

    <!-- ── Step 3: QA Form ──────────────────────────── -->
    <template v-else-if="step === 'form'">
      <div class="page-header-row">
        <div>
          <h2 class="page-title">Tạo QA mới</h2>
          <p class="page-sub">Dự án: <strong>{{ selectedProject?.project_name }}</strong></p>
        </div>
        <div class="header-actions">
          <button class="btn-outline" @click="saveDraft" :disabled="saving">
            {{ saving === 'draft' ? 'Đang lưu...' : 'Lưu nháp' }}
          </button>
          <button class="btn-primary" @click="submitQA" :disabled="saving">
            {{ saving === 'submit' ? 'Đang gửi...' : 'Gửi lên BRSE' }}
          </button>
        </div>
      </div>

      <div class="form-body">
        <!-- Left column -->
        <div class="form-col">

          <!-- Project info (readonly) -->
          <div class="form-section">
            <div class="section-title">Thông tin dự án</div>
            <div class="form-grid-2">
              <div class="form-row">
                <label class="form-label">Tên dự án</label>
                <input class="form-input readonly" :value="selectedProject?.project_name" readonly />
              </div>
              <div class="form-row">
                <label class="form-label">Sheet Name <span class="req">*</span></label>
                <select class="form-select" v-model="form.sheet">
                  <option value="">Chọn sheet...</option>
                  <option v-for="s in selectedProject?.sheets" :key="s" :value="s">{{ s }}</option>
                </select>
                <p v-if="errors.sheet" class="field-error">{{ errors.sheet }}</p>
              </div>
            </div>
          </div>

          <!-- QA info -->
          <div class="form-section">
            <div class="section-title">Thông tin QA</div>

            <div class="form-grid-2">
              <div class="form-row">
                <label class="form-label">Loại QA <span class="req">*</span></label>
                <select class="form-select" v-model="form.qa_type" @change="onTypeChange">
                  <option value="">Chọn loại...</option>
                  <option v-for="t in QA_TEMPLATES" :key="t.id" :value="t.id">{{ t.name }}</option>
                </select>
                <p v-if="errors.qa_type" class="field-error">{{ errors.qa_type }}</p>
              </div>
              <div class="form-row">
                <label class="form-label">Priority <span class="req">*</span></label>
                <select class="form-select" v-model="form.priority">
                  <option value="">Chọn mức độ...</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <p v-if="errors.priority" class="field-error">{{ errors.priority }}</p>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-row">
                <label class="form-label">Người hỏi</label>
                <input class="form-input readonly" :value="auth.user?.account" readonly />
              </div>
              <div class="form-row">
                <label class="form-label">Ngày tạo</label>
                <input class="form-input readonly" :value="formattedNow" readonly />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-row">
                <label class="form-label">Tên chức năng <span class="req">*</span></label>
                <input class="form-input" v-model="form.function_name" placeholder="VD: Login Page" />
                <p v-if="errors.function_name" class="field-error">{{ errors.function_name }}</p>
              </div>
              <div class="form-row">
                <label class="form-label">BRSE phụ trách <span class="req">*</span></label>
                <div class="input-with-icon">
                  <input
                    class="form-input" :class="{ 'input-ok': brseValid === true, 'input-err': brseValid === false }"
                    v-model="form.brse_input"
                    placeholder="Nhập tên hoặc account BRSE..."
                    @blur="validateBrse"
                  />
                  <svg v-if="brseValid === true" class="check-ok" width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" fill="#22c55e"/>
                    <path d="M5 8l2 2 4-4" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <svg v-if="brseValid === false" class="check-err" width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" fill="#ef4444"/>
                    <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </div>
                <p v-if="brseValid === false" class="field-error">Không tìm thấy BRSE với tên hoặc account này</p>
                <p v-if="brseValid === true" class="field-ok">✓ {{ resolvedBrse?.name }}</p>
                <p v-if="errors.brse" class="field-error">{{ errors.brse }}</p>
              </div>
            </div>

            <div class="form-row">
              <label class="form-label">Tên request</label>
              <input class="form-input" v-model="form.request_name" placeholder="Tên màn hình / tính năng liên quan" />
            </div>
            <div class="form-row">
              <label class="form-label">Request URL</label>
              <input class="form-input" v-model="form.request_url" placeholder="https://..." />
            </div>
            <div class="form-row">
              <label class="form-label">Account sử dụng</label>
              <input class="form-input" v-model="form.account_used" placeholder="VD: https://sharepoint.com/..." />
            </div>
          </div>

          <!-- Question VI -->
          <div class="form-section">
            <div class="section-title">Nội dung câu hỏi</div>
            <div class="form-row">
              <label class="form-label">Câu hỏi (Tiếng Việt) <span class="req">*</span></label>
              <textarea
                class="form-textarea"
                v-model="form.question_vi"
                rows="5"
                placeholder="Mô tả vấn đề chi tiết..."
              ></textarea>
              <p v-if="errors.question_vi" class="field-error">{{ errors.question_vi }}</p>
            </div>
            <div class="form-row">
              <label class="form-label muted">Câu hỏi (Tiếng Nhật)</label>
              <textarea class="form-textarea readonly" rows="3" readonly placeholder="Sẽ được BRSE điền sau khi dịch"></textarea>
            </div>
          </div>
        </div>

        <!-- Right column: Evidence -->
        <div class="evidence-col">
          <div class="form-section">
            <div class="section-title-row">
              <span class="section-title">Evidence (Các bước)</span>
              <button class="btn-add-step" @click="addStep">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                  <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                Thêm bước
              </button>
            </div>

            <div v-if="steps.length === 0" class="steps-empty">
              Chưa có bước nào. Nhấn "Thêm bước" để bắt đầu.
            </div>

            <div v-for="(step, idx) in steps" :key="step.id" class="step-block">
              <div class="step-header">
                <span class="step-num">Bước {{ idx + 1 }}</span>
                <button class="step-del" @click="removeStep(step.id)" title="Xóa bước">
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                    <path d="M3 3l10 10M13 3L3 13" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
              <div class="form-row">
                <label class="form-label-sm">Mô tả (VI)</label>
                <textarea
                  class="form-textarea-sm"
                  v-model="step.description_vi"
                  rows="2"
                  placeholder="Mô tả bước này..."
                ></textarea>
              </div>
              <div class="form-row">
                <label class="form-label-sm muted">Mô tả (JA) — BRSE điền</label>
                <textarea class="form-textarea-sm readonly" rows="2" readonly placeholder="Sẽ được BRSE điền"></textarea>
              </div>
              <div class="form-row">
                <label class="form-label-sm">Hình ảnh</label>
                <div
                  class="image-drop"
                  :class="{ 'has-img': step.image_url }"
                  @click="triggerUpload(step.id)"
                  @dragover.prevent
                  @drop.prevent="onDrop($event, step.id)"
                >
                  <img v-if="step.image_url" :src="step.image_url" class="preview-img" />
                  <template v-else>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <rect x="3" y="3" width="18" height="18" rx="3" stroke="#ccc" stroke-width="1.3"/>
                      <circle cx="8.5" cy="8.5" r="1.5" stroke="#ccc" stroke-width="1.3"/>
                      <path d="M3 15l5-5 4 4 3-3 6 6" stroke="#ccc" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span class="drop-hint">Click hoặc kéo thả ảnh</span>
                  </template>
                  <input type="file" accept="image/*" style="display:none" :ref="el => fileInputs[step.id] = el" @change="onFileChange($event, step.id)" />
                </div>
                <button v-if="step.image_url" class="btn-clear-img" @click.stop="step.image_url = null">Xóa ảnh</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom action bar -->
      <div class="action-bar">
        <button class="btn-ghost" @click="$router.back()">Hủy</button>
        <div class="action-right">
          <button class="btn-outline" @click="saveDraft" :disabled="saving">
            {{ saving === 'draft' ? 'Đang lưu...' : 'Lưu nháp' }}
          </button>
          <button class="btn-primary" @click="submitQA" :disabled="saving">
            {{ saving === 'submit' ? 'Đang gửi...' : 'Gửi lên BRSE' }}
          </button>
        </div>
      </div>
    </template>

  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useQAStore } from '@/stores/qa.js'
import { QA_TEMPLATES, PROJECTS } from '@/mock/data.js'

const router = useRouter()
const auth = useAuthStore()
const qaStore = useQAStore()

// ── Step state ────────────────────────────────────────────────
const step = ref('lookup')
const lookupName = ref('')
const lookupError = ref('')
const selectedProject = ref(null)

// ── Project lookup ────────────────────────────────────────────
const existingProjects = computed(() =>
  PROJECTS.filter(p => p.members.includes(auth.user?.id || ''))
)

function doLookup() {
  lookupError.value = ''
  const name = lookupName.value.trim()
  if (!name) { lookupError.value = 'Vui lòng nhập tên dự án'; return }

  const found = qaStore.findProject(name)
  if (found) {
    selectProject(found)
  } else {
    step.value = 'new-project'
  }
}

function selectProject(project) {
  selectedProject.value = project
  step.value = 'form'
  lookupName.value = project.project_name
  form.project_id = project.id
  form.project_name = project.project_name
  form.brse_input = project.brse || ''
  if (form.brse_input) validateBrse()
}

function goCreateProject() {
  router.push({ path: '/tester/projects', query: { create: '1', name: lookupName.value } })
}

// ── QA Form ───────────────────────────────────────────────────
const form = reactive({
  project_id: '',
  project_name: '',
  sheet: '',
  qa_type: '',
  qa_type_name: '',
  priority: '',
  function_name: '',
  brse_input: '',
  brse_id: '',
  brse_name: '',
  request_name: '',
  request_url: '',
  account_used: '',
  question_vi: '',
})

const steps = ref([])
const errors = reactive({})
const saving = ref(null)
const brseValid = ref(null)
const resolvedBrse = ref(null)
const fileInputs = reactive({})

const formattedNow = computed(() => {
  return new Date().toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
})

function onTypeChange() {
  const tpl = QA_TEMPLATES.find(t => t.id === form.qa_type)
  if (tpl) {
    form.qa_type_name = tpl.name
    if (!form.question_vi && tpl.content) form.question_vi = tpl.content
  }
}

function validateBrse() {
  if (!form.brse_input.trim()) { brseValid.value = null; resolvedBrse.value = null; return }
  const found = qaStore.validateBrse(form.brse_input.trim())
  if (found) {
    brseValid.value = true
    resolvedBrse.value = found
    form.brse_id = found.id
    form.brse_name = found.name
  } else {
    brseValid.value = false
    resolvedBrse.value = null
    form.brse_id = ''
    form.brse_name = ''
  }
}

// ── Evidence steps ────────────────────────────────────────────
function addStep() {
  steps.value.push({
    id: `s-${Date.now()}-${steps.value.length}`,
    step_order: steps.value.length + 1,
    description_vi: '',
    description_ja: '',
    image_url: null,
  })
}

function removeStep(id) {
  steps.value = steps.value.filter(s => s.id !== id)
  steps.value.forEach((s, i) => { s.step_order = i + 1 })
}

function triggerUpload(stepId) {
  fileInputs[stepId]?.click()
}

function onFileChange(evt, stepId) {
  const file = evt.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = e => {
    const s = steps.value.find(x => x.id === stepId)
    if (s) s.image_url = e.target.result
  }
  reader.readAsDataURL(file)
}

function onDrop(evt, stepId) {
  const file = evt.dataTransfer.files[0]
  if (!file || !file.type.startsWith('image/')) return
  const reader = new FileReader()
  reader.onload = e => {
    const s = steps.value.find(x => x.id === stepId)
    if (s) s.image_url = e.target.result
  }
  reader.readAsDataURL(file)
}

// ── Validation ────────────────────────────────────────────────
function validate() {
  Object.keys(errors).forEach(k => delete errors[k])
  let ok = true
  if (!form.sheet)         { errors.sheet = 'Vui lòng chọn sheet'; ok = false }
  if (!form.qa_type)       { errors.qa_type = 'Vui lòng chọn loại QA'; ok = false }
  if (!form.priority)      { errors.priority = 'Vui lòng chọn priority'; ok = false }
  if (!form.function_name.trim()) { errors.function_name = 'Vui lòng nhập tên chức năng'; ok = false }
  if (!form.brse_input.trim())    { errors.brse = 'Vui lòng nhập BRSE phụ trách'; ok = false }
  if (brseValid.value === false)  { errors.brse = 'BRSE không hợp lệ'; ok = false }
  if (!form.question_vi.trim())   { errors.question_vi = 'Vui lòng nhập câu hỏi'; ok = false }
  return ok
}

// ── Actions ───────────────────────────────────────────────────
function buildPayload(status) {
  return {
    project_id: form.project_id,
    project_name: form.project_name,
    sheet: form.sheet,
    qa_type: form.qa_type,
    qa_type_name: form.qa_type_name,
    priority: form.priority,
    function_name: form.function_name,
    user_question: auth.user?.account || '',
    brse_id: form.brse_id,
    brse_name: form.brse_name,
    request_name: form.request_name,
    request_url: form.request_url,
    account_used: form.account_used,
    question_vi: form.question_vi,
    question_ja: '',
    answer_vi: '',
    answer_ja: '',
    evidence: steps.value.map(s => ({ ...s })),
    status,
  }
}

function saveDraft() {
  saving.value = 'draft'
  setTimeout(() => {
    const qa = qaStore.createQA(buildPayload('draft-tester'))
    saving.value = null
    router.push(`/tester/qa/${qa.id}`)
  }, 300)
}

function submitQA() {
  if (!validate()) return
  if (form.brse_input && brseValid.value === null) validateBrse()
  if (brseValid.value === false) return
  saving.value = 'submit'
  setTimeout(() => {
    const qa = qaStore.createQA(buildPayload('new-tester'))
    saving.value = null
    router.push(`/tester/qa/${qa.id}`)
  }, 300)
}
</script>

<style scoped>
.create-qa-page {
  display: flex; flex-direction: column;
  flex: 1; overflow-y: auto; background: #f4f6f8;
}

/* Header */
.page-header { padding: 28px 32px 0; }
.page-header-row {
  display: flex; align-items: center; justify-content: space-between;
  padding: 22px 32px 0;
}
.page-title { font-size: 18px; font-weight: 600; color: #1a1a1a; margin-bottom: 4px; }
.page-sub { font-size: 13px; color: #888; }
.header-actions { display: flex; gap: 10px; }

/* Lookup card */
.lookup-card {
  margin: 24px 32px;
  background: #fff; border-radius: 10px;
  border: 1px solid #eaecef; padding: 32px;
  max-width: 520px;
}
.input-row { display: flex; gap: 10px; }
.input-row .form-input { flex: 1; }

/* Suggestions */
.suggestions { margin-top: 18px; }
.sug-label { font-size: 12px; color: #aaa; margin-bottom: 8px; }
.sug-chip {
  display: inline-block; margin: 0 6px 6px 0;
  padding: 5px 14px; border-radius: 20px;
  background: #eff6ff; color: #2563eb;
  border: 1px solid #bfdbfe; font-size: 12.5px;
  cursor: pointer; transition: background 0.12s;
}
.sug-chip:hover { background: #dbeafe; }

/* Notice */
.notice-card {
  margin: 24px 32px;
  background: #fff; border-radius: 10px;
  border: 1px solid #eaecef; padding: 32px;
  display: flex; gap: 20px; align-items: flex-start;
  max-width: 560px;
}
.notice-icon { flex-shrink: 0; padding-top: 2px; }
.notice-title { font-size: 15px; font-weight: 600; color: #1a1a1a; margin-bottom: 6px; }
.notice-desc { font-size: 13.5px; color: #555; margin-bottom: 18px; line-height: 1.6; }
.notice-actions { display: flex; gap: 10px; }

/* Form layout */
.form-body {
  display: flex; gap: 20px;
  padding: 20px 32px 0; flex: 1;
  min-height: 0;
}
.form-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 16px; }
.evidence-col { width: 340px; flex-shrink: 0; display: flex; flex-direction: column; gap: 16px; }

/* Sections */
.form-section {
  background: #fff; border-radius: 10px;
  border: 1px solid #eaecef; padding: 20px;
}
.section-title {
  font-size: 12.5px; font-weight: 600; color: #666;
  text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 16px;
}
.section-title-row {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 16px;
}

/* Form elements */
.form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
.form-row { margin-bottom: 14px; }
.form-row:last-child { margin-bottom: 0; }
.form-label {
  display: block; font-size: 12.5px; font-weight: 500; color: #555; margin-bottom: 6px;
}
.form-label.muted { color: #aaa; }
.form-label-sm { display: block; font-size: 12px; font-weight: 500; color: #555; margin-bottom: 5px; }
.form-label-sm.muted { color: #aaa; }
.req { color: #ef4444; margin-left: 2px; }
.form-input {
  width: 100%; height: 36px; box-sizing: border-box;
  border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 0 12px; font-size: 13px; color: #333;
  outline: none; transition: border-color 0.15s;
}
.form-input:focus { border-color: #3b82f6; }
.form-input.readonly { background: #f9f9f9; color: #888; cursor: default; }
.form-input.input-ok { border-color: #22c55e; }
.form-input.input-err { border-color: #ef4444; }
.form-select {
  width: 100%; height: 36px; box-sizing: border-box;
  border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 0 12px; font-size: 13px; color: #333;
  background: #fff; outline: none; cursor: pointer;
}
.form-select:focus { border-color: #3b82f6; }
.form-textarea {
  width: 100%; box-sizing: border-box;
  border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 10px 12px; font-size: 13px; color: #333;
  outline: none; resize: vertical; transition: border-color 0.15s;
  font-family: inherit;
}
.form-textarea:focus { border-color: #3b82f6; }
.form-textarea.readonly { background: #f9f9f9; color: #aaa; cursor: default; }
.form-textarea-sm {
  width: 100%; box-sizing: border-box;
  border: 1px solid #e0e0e0; border-radius: 7px;
  padding: 8px 10px; font-size: 12.5px; color: #333;
  outline: none; resize: vertical; font-family: inherit;
}
.form-textarea-sm:focus { border-color: #3b82f6; }
.form-textarea-sm.readonly { background: #f9f9f9; color: #aaa; cursor: default; }

.input-with-icon { position: relative; }
.check-ok { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.check-err { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.input-with-icon .form-input { padding-right: 34px; }

.field-error { font-size: 11.5px; color: #ef4444; margin-top: 4px; }
.field-ok    { font-size: 11.5px; color: #22c55e; margin-top: 4px; }

/* Evidence steps */
.steps-empty {
  text-align: center; padding: 28px 0; color: #bbb;
  font-size: 13px; border: 1.5px dashed #e5e7eb; border-radius: 8px;
}
.step-block {
  border: 1px solid #e8eaed; border-radius: 8px;
  padding: 14px; margin-bottom: 12px; background: #fafafa;
}
.step-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.step-num { font-size: 12px; font-weight: 600; color: #3b82f6; }
.step-del { background: none; border: none; cursor: pointer; padding: 3px; display: flex; align-items: center; }
.step-del:hover { background: #fee2e2; border-radius: 4px; }

.btn-add-step {
  display: flex; align-items: center; gap: 5px;
  padding: 5px 12px; border-radius: 6px;
  border: 1px solid #3b82f6; background: none;
  color: #3b82f6; font-size: 12px; font-weight: 500;
  cursor: pointer; transition: all 0.12s;
}
.btn-add-step:hover { background: #eff6ff; }

/* Image upload */
.image-drop {
  border: 1.5px dashed #d0d0d0; border-radius: 7px;
  padding: 14px; min-height: 70px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  cursor: pointer; gap: 6px; transition: border-color 0.15s;
}
.image-drop:hover { border-color: #3b82f6; }
.image-drop.has-img { padding: 4px; }
.drop-hint { font-size: 11.5px; color: #bbb; }
.preview-img { max-width: 100%; max-height: 140px; border-radius: 5px; object-fit: contain; }
.btn-clear-img {
  display: block; margin-top: 5px; font-size: 11.5px;
  color: #ef4444; background: none; border: none;
  cursor: pointer; text-decoration: underline;
}

/* Buttons */
.btn-primary {
  height: 36px; padding: 0 20px; border-radius: 7px;
  background: #3b82f6; color: #fff; border: none;
  font-size: 13.5px; font-weight: 500; cursor: pointer;
  transition: background 0.12s;
}
.btn-primary:hover:not(:disabled) { background: #2563eb; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-outline {
  height: 36px; padding: 0 18px; border-radius: 7px;
  background: #fff; color: #555; border: 1px solid #d0d0d0;
  font-size: 13.5px; font-weight: 500; cursor: pointer;
}
.btn-outline:hover:not(:disabled) { border-color: #3b82f6; color: #3b82f6; }
.btn-outline:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-ghost {
  height: 36px; padding: 0 16px; border-radius: 7px;
  background: none; color: #888; border: none;
  font-size: 13.5px; cursor: pointer;
}
.btn-ghost:hover { color: #333; }

/* Bottom bar */
.action-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 32px; background: #fff;
  border-top: 1px solid #eaecef; margin-top: 20px; flex-shrink: 0;
}
.action-right { display: flex; gap: 10px; }
</style>
