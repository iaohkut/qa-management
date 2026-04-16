<template>
  <div class="cu-qa-page">
    <!-- Sheet tabs bar -->
    <div class="tabs-bar">
      <div
        v-for="sheet in sheets" :key="sheet"
        class="tab" :class="{ active: activeSheet === sheet }"
        @click="switchSheet(sheet)"
      >{{ sheet }}</div>
      <button class="new-sheet-btn">+ New Sheet</button>
    </div>

    <!-- Body -->
    <div class="body">
      <!-- Main content -->
      <div class="center">
        <div class="content-area" v-if="activeQA">
          <!-- QA Detail Card -->
          <div class="card">
            <div class="card-header">
              <span class="card-title">Request Details: <strong>#{{ activeQA.request_code }}</strong></span>
              <span class="status-pill pill-waiting">{{ qaStore.getStatusInfo(activeQA.status).label }}</span>
            </div>

            <!-- Info banner -->
            <div class="info-banner">
              Bạn đang xem với quyền Customer. Các trường có nhãn <strong>"read only"</strong> không thể chỉnh sửa.
            </div>

            <div class="form-row form-row-2">
              <div class="form-group">
                <span class="label">Request Code <span class="ro-tag">read only</span></span>
                <input class="finput ro" :value="activeQA.request_code" readonly/>
              </div>
              <div class="form-group">
                <span class="label">Function / Screen Name</span>
                <input class="finput" v-model="form.function_name"/>
              </div>
            </div>

            <div class="form-row form-row-4">
              <div class="form-group">
                <span class="label">Owner <span class="ro-tag">read only</span></span>
                <input class="finput ro" :value="activeQA.user_name" readonly/>
              </div>
              <div class="form-group">
                <span class="label">BrSE <span class="ro-tag">read only</span></span>
                <input class="finput ro" :value="activeQA.brse_name" readonly/>
              </div>
              <div class="form-group">
                <span class="label">Priority</span>
                <select class="fselect" v-model="form.priority">
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
              <div class="form-group">
                <span class="label">Date</span>
                <input class="finput" type="date" v-model="form.date"/>
              </div>
            </div>

            <div class="form-group">
              <span class="label">Issue Description (Mô tả vấn đề)</span>
              <textarea class="ftextarea" v-model="form.question_vi" placeholder="Describe the issue or discrepancy found in detail..."></textarea>
            </div>
          </div>

          <!-- Evidence Card -->
          <div class="card">
            <div class="evidence-hdr">
              <span class="evidence-title">Evidence</span>
              <button class="add-btn" @click="qaStore.addEvidence(activeQA.id)">
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                Add Step
              </button>
            </div>
            <EvidenceStep
              v-for="step in activeQA.evidence" :key="step.id"
              :step="step"
              placeholder="Action description (e.g., Logged in as Customer)"
              @remove="qaStore.removeEvidence(activeQA.id, $event)"
              @update:description="updateStepDesc(step.id, $event)"
              @update:image="updateStepImage"
            />
            <div v-if="activeQA.evidence.length === 0" class="no-ev">
              Không có evidence. Nhấn "Add Step" để thêm.
            </div>
          </div>

          <!-- Answer card -->
          <div class="card answer-card">
            <div class="answer-header">
              <span class="answer-dot"></span>
              <span class="answer-title">Answer</span>
              <span class="answer-hint">BrSE response will appear here after review</span>
            </div>
            <textarea
              class="answer-textarea"
              v-model="form.answer_ja"
              placeholder="Nhập câu trả lời hoặc ghi chú phản hồi tại đây...&#10;&#10;Ví dụ: Đã xác nhận lỗi — logic kiểm tra token không đồng bộ giữa frontend và backend. Sẽ fix trong sprint tiếp theo."
            ></textarea>
            <div class="answer-hints">
              <span>Shift + Enter để xuống dòng</span>
              <span>·</span>
              <span>Ctrl + Enter để Submit</span>
            </div>
          </div>
        </div>

        <div v-else class="empty-qa">Chọn một QA từ danh sách bên phải</div>
      </div>

      <!-- Right panel -->
      <div class="panel-right">
        <div class="pr-header">
          <div class="pr-title">Requests in this Sheet</div>
        </div>
        <div class="pr-list">
          <div
            v-for="qa in sheetQAs" :key="qa.id"
            class="qa-item" :class="{ active: activeQA?.id === qa.id }"
            @click="selectQA(qa)"
          >
            <div class="qi-top">
              <span class="qi-id">{{ qa.request_code }}</span>
              <span class="qi-time">{{ qa.created_at }}</span>
            </div>
            <div class="qi-desc">{{ qa.question_vi || qa.function_name }}</div>
            <StatusBadge :status="qa.status" />
          </div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <button class="btn-draft">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 10.5V14h3.5l7-7-3.5-3.5-7 7z" stroke="currentColor" stroke-width="1.2"/>
        </svg>
        Save Draft
      </button>
      <button class="btn-submit" @click="submitAnswer">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M2 8h10M8 4l4 4-4 4" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Submit Request
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQAStore } from '@/stores/qa.js'
import EvidenceStep from '@/components/qa/EvidenceStep.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'

const qaStore = useQAStore()

const sheets = ref(['Sheet 1', 'Sheet 2', 'Sheet 3', 'Sheet 4'])
const activeSheet = ref('Sheet 1')

const sheetQAs = computed(() => qaStore.getBySheet('p1', activeSheet.value))
const activeQA  = computed(() => qaStore.activeQA || sheetQAs.value[0])

const form = ref({ function_name: '', priority: 'High', date: '', question_vi: '', answer_ja: '' })

watch(activeQA, qa => {
  if (qa) form.value = {
    function_name: qa.function_name,
    priority: qa.priority,
    date: qa.time || '',
    question_vi: qa.question_vi || '',
    answer_ja: qa.answer_ja || ''
  }
}, { immediate: true })

function switchSheet(sheet) {
  activeSheet.value = sheet
  const first = sheetQAs.value[0]
  if (first) qaStore.setActive(first.id)
}
function selectQA(qa) { qaStore.setActive(qa.id) }

function updateStepDesc(stepId, desc) {
  const item = qaStore.items.find(q => q.id === activeQA.value.id)
  if (!item) return
  const step = item.evidence.find(e => e.id === stepId)
  if (step) step.description_vi = desc
}
function updateStepImage({ stepId, url }) {
  const item = qaStore.items.find(q => q.id === activeQA.value.id)
  if (!item) return
  const step = item.evidence.find(e => e.id === stepId)
  if (step) step.image_url = url
}
function submitAnswer() {
  if (!activeQA.value) return
  qaStore.updateQA(activeQA.value.id, {
    answer_ja: form.value.answer_ja,
    status: 'customer-answered'
  })
}
</script>

<style scoped>
.cu-qa-page { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-height: 0; }
.tabs-bar {
  height: 46px; background: #fff;
  border-bottom: 0.5px solid #e8e8e8;
  display: flex; align-items: flex-end;
  padding: 0 28px; gap: 0; flex-shrink: 0;
}
.tab {
  padding: 10px 18px; font-size: 13.5px;
  color: #888; cursor: pointer;
  border-bottom: 2.5px solid transparent;
  margin-bottom: -0.5px;
}
.tab:hover { color: #333; }
.tab.active { color: #1a1a1a; border-bottom-color: #378add; font-weight: 500; }
.new-sheet-btn {
  margin-left: auto; margin-bottom: 10px;
  height: 30px; padding: 0 14px; font-size: 12.5px;
  background: #fff; border: 0.5px solid #d0d0d0;
  border-radius: 7px; cursor: pointer; color: #555;
  display: flex; align-items: center; gap: 6px;
}

.body { flex: 1; display: flex; overflow: hidden; min-height: 0; }
.center { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.content-area { flex: 1; overflow-y: auto; padding: 28px; }
.empty-qa {
  flex: 1; display: flex; align-items: center; justify-content: center;
  color: #aaa; font-size: 13.5px;
}

.card {
  background: #fff; border: 0.5px solid #e8e8e8;
  border-radius: 12px; padding: 24px 28px; margin-bottom: 20px;
}
.card-header {
  display: flex; align-items: center;
  justify-content: space-between; margin-bottom: 20px;
}
.card-title { font-size: 16px; font-weight: 500; color: #1a1a1a; }
.status-pill { padding: 5px 14px; border-radius: 6px; font-size: 12px; font-weight: 500; }
.pill-waiting { background: #faeeda; color: #854f0b; }
.info-banner {
  background: #e6f1fb; border-left: 3px solid #378add;
  border-radius: 0 7px 7px 0;
  padding: 9px 14px; font-size: 13px; color: #185fa5; margin-bottom: 20px;
}
.form-row { display: grid; gap: 16px; margin-bottom: 16px; }
.form-row-2 { grid-template-columns: 1fr 1fr; }
.form-row-4 { grid-template-columns: 1fr 1fr 1fr 1fr; }
.form-group { display: flex; flex-direction: column; gap: 5px; }
.label { font-size: 12px; color: #888; font-weight: 500; display: flex; align-items: center; gap: 6px; }
.ro-tag { font-size: 10px; background: #f1efe8; color: #5f5e5a; padding: 1px 6px; border-radius: 3px; }
.finput {
  height: 38px; border: 0.5px solid #e0e0e0; border-radius: 7px;
  padding: 0 12px; font-size: 13.5px; color: #333; background: #fff; outline: none;
}
.finput.ro { background: #f8f8f8; color: #888; }
.finput:focus:not(.ro) { border-color: #378add; }
.fselect {
  height: 38px; border: 0.5px solid #e2a86b;
  border-radius: 7px; padding: 0 12px;
  font-size: 13.5px; color: #854f0b;
  background: #faeeda; font-weight: 500; outline: none;
}
.ftextarea {
  width: 100%; height: 100px;
  border: 0.5px solid #e0e0e0; border-radius: 7px;
  padding: 10px 12px; font-size: 13.5px; color: #333;
  background: #fff; resize: none; line-height: 1.5; outline: none;
}
.ftextarea:focus { border-color: #378add; }
.evidence-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.evidence-title { font-size: 14px; font-weight: 500; color: #1a1a1a; }
.add-btn {
  height: 32px; padding: 0 14px; font-size: 12.5px;
  background: #fff; border: 0.5px solid #d0d0d0;
  border-radius: 7px; cursor: pointer; color: #555;
  display: flex; align-items: center; gap: 6px;
}
.add-btn:hover { background: #f5f5f5; }
.no-ev { text-align: center; font-size: 13px; color: #aaa; padding: 12px 0; }

.answer-card { }
.answer-header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.answer-dot { width: 8px; height: 8px; border-radius: 50%; background: #378add; }
.answer-title { font-size: 14px; font-weight: 500; color: #1a1a1a; }
.answer-hint { font-size: 12px; color: #aaa; margin-left: auto; }
.answer-textarea {
  width: 100%; min-height: 160px;
  border: 0.5px solid #e0e0e0; border-radius: 7px;
  padding: 12px 14px; font-size: 13.5px; color: #333;
  background: #fff; resize: vertical; line-height: 1.6; outline: none;
}
.answer-textarea:focus { border-color: #378add; }
.answer-hints {
  display: flex; gap: 6px;
  font-size: 11.5px; color: #aaa;
  margin-top: 8px;
}

/* Right panel */
.panel-right {
  width: 320px; background: #fff;
  border-left: 0.5px solid #e8e8e8;
  display: flex; flex-direction: column; flex-shrink: 0;
}
.pr-header { padding: 18px 18px 12px; border-bottom: 0.5px solid #e8e8e8; }
.pr-title { font-size: 14px; font-weight: 500; color: #1a1a1a; }
.pr-list { flex: 1; overflow-y: auto; padding: 10px 12px; }
.qa-item {
  padding: 12px; border-radius: 8px; cursor: pointer;
  margin-bottom: 4px; border: 0.5px solid transparent;
}
.qa-item:hover { background: #f8f8f8; }
.qa-item.active { background: #f0f6fd; border-color: #b5d4f4; }
.qi-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
.qi-id { font-size: 13px; font-weight: 500; color: #1a1a1a; }
.qi-time { font-size: 11.5px; color: #aaa; }
.qi-desc { font-size: 12.5px; color: #666; margin-bottom: 7px; line-height: 1.4; }

/* Footer */
.footer {
  height: 56px; background: #fff;
  border-top: 0.5px solid #e8e8e8;
  display: flex; align-items: center;
  justify-content: flex-end;
  padding: 0 28px; gap: 10px; flex-shrink: 0;
}
.btn-draft {
  height: 38px; padding: 0 20px;
  background: #fff; border: 0.5px solid #d0d0d0;
  border-radius: 8px; cursor: pointer; color: #555;
  font-size: 13.5px;
  display: flex; align-items: center; gap: 8px;
}
.btn-draft:hover { background: #f5f5f5; }
.btn-submit {
  height: 38px; padding: 0 22px;
  background: #378add; border: none;
  border-radius: 8px; cursor: pointer; color: #fff;
  font-size: 13.5px; font-weight: 500;
  display: flex; align-items: center; gap: 8px;
}
.btn-submit:hover { background: #2272c3; }
</style>
