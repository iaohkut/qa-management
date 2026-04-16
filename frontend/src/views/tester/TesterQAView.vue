<template>
  <div class="qa-page">
    <!-- Sheet tabs -->
    <div class="tabs-bar">
      <div
        v-for="sheet in sheets" :key="sheet"
        class="tab" :class="{ active: activeSheet === sheet }"
        @click="switchSheet(sheet)"
      >{{ sheet }}</div>
      <button class="new-sheet-btn" @click="addSheet">
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        New Sheet
      </button>
    </div>

    <!-- Body -->
    <div class="qa-body">
      <!-- Main form -->
      <div class="form-area">
        <div v-if="activeQA" class="form-scroll">
          <div class="card">
            <div class="card-header">
              <span class="card-title">Q&A Details: <strong>#{{ activeQA.request_code }}</strong></span>
              <span class="status-badge" :class="`badge-${qaStore.getStatusInfo(activeQA.status).cls}`">
                {{ qaStore.getStatusInfo(activeQA.status).label }}
              </span>
            </div>

            <!-- Row 1: Request Code + Function Name + Priority -->
            <div class="form-row r3">
              <div class="form-group">
                <label>Request Code</label>
                <input class="finput" v-model="form.request_code" placeholder="Sheet 1-1" />
              </div>
              <div class="form-group fg2">
                <label>Function/Screen Name</label>
                <input class="finput" v-model="form.function_name" placeholder="e.g. Login - User Authentication" />
              </div>
              <div class="form-group">
                <label>Priority</label>
                <select class="fselect" v-model="form.priority" :class="`prio-${form.priority?.toLowerCase()}`">
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>

            <!-- Row 2: User name, account, brse, time -->
            <div class="form-row r4">
              <div class="form-group">
                <label>User Q&A's Name</label>
                <input class="finput" v-model="form.user_name" placeholder="Nguyen Van A" />
              </div>
              <div class="form-group">
                <label>User Q&A Account</label>
                <input class="finput" v-model="form.user_account" placeholder="test_account_01" />
              </div>
              <div class="form-group">
                <label>BRSE's Name</label>
                <input class="finput" v-model="form.brse_name" placeholder="Tanaka Yuki" />
              </div>
              <div class="form-group">
                <label>Time</label>
                <input class="finput" type="datetime-local" v-model="form.time" />
              </div>
            </div>

            <!-- Vietnamese question -->
            <div class="form-group">
              <label>Vietnamese Question (Nội dung câu hỏi)</label>
              <textarea
                class="ftextarea"
                v-model="form.question_vi"
                placeholder="Describe the issue or discrepancy found..."
              ></textarea>
            </div>
          </div>

          <!-- Evidence -->
          <div class="card">
            <div class="evidence-header">
              <span class="ev-title">Evidence</span>
              <button class="add-step-btn" @click="qaStore.addEvidence(activeQA.id)">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                Add Step
              </button>
            </div>
            <EvidenceStep
              v-for="step in activeQA.evidence" :key="step.id"
              :step="step"
              placeholder="Action description (e.g., Logged in as Admin)"
              @remove="qaStore.removeEvidence(activeQA.id, $event)"
              @update:description="updateStepDesc(step.id, $event)"
              @update:image="updateStepImage"
            />
            <div v-if="activeQA.evidence.length === 0" class="no-evidence">
              Chưa có evidence. Nhấn "Add Step" để thêm.
            </div>
          </div>
        </div>

        <div v-else class="empty-qa">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="22" stroke="#e0e0e0" stroke-width="2"/>
            <path d="M16 24h16M24 16v16" stroke="#ccc" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <p>Chọn một QA từ danh sách bên phải</p>
        </div>
      </div>

      <!-- Right panel -->
      <QAListPanel
        :items="sheetQAs"
        :active-id="qaStore.activeId"
        title="Q&As in this Sheet"
        @select="onSelectQA"
      />
    </div>

    <!-- Footer action bar -->
    <div class="footer-bar" v-if="activeQA">
      <button class="btn-draft" @click="saveDraft">
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <path d="M2 9V12h3l6-6-3-3-6 6z" stroke="currentColor" stroke-width="1.2"/>
        </svg>
        Save Draft
      </button>
      <button class="btn-send" @click="sendToBrse">
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <path d="M1 7h10M7 3l4 4-4 4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Send to BRSE
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQAStore } from '@/stores/qa.js'
import EvidenceStep from '@/components/qa/EvidenceStep.vue'
import QAListPanel from '@/components/qa/QAListPanel.vue'

const qaStore = useQAStore()

const sheets = ref(['Sheet 1', 'Sheet 2', 'Sheet 3', 'Sheet 4'])
const activeSheet = ref('Sheet 1')

const sheetQAs = computed(() => qaStore.getBySheet('p1', activeSheet.value))
const activeQA  = computed(() => qaStore.activeQA)

// Local form state
const form = ref({})
watch(activeQA, qa => {
  if (qa) form.value = { ...qa }
}, { immediate: true })

function switchSheet(sheet) {
  activeSheet.value = sheet
  const first = sheetQAs.value[0]
  if (first) qaStore.setActive(first.id)
}

function onSelectQA(qa) {
  qaStore.setActive(qa.id)
}

function addSheet() {
  const n = sheets.value.length + 1
  sheets.value.push(`Sheet ${n}`)
}

function updateStepDesc(stepId, desc) {
  const qa = qaStore.items.find(q => q.id === qaStore.activeId)
  if (!qa) return
  const step = qa.evidence.find(e => e.id === stepId)
  if (step) step.description_vi = desc
}

function updateStepImage({ stepId, url }) {
  const qa = qaStore.items.find(q => q.id === qaStore.activeId)
  if (!qa) return
  const step = qa.evidence.find(e => e.id === stepId)
  if (step) step.image_url = url
}

function saveDraft() {
  qaStore.updateQA(activeQA.value.id, { ...form.value })
  qaStore.saveDraft(activeQA.value.id)
}

function sendToBrse() {
  qaStore.updateQA(activeQA.value.id, { ...form.value })
  qaStore.sendToBrse(activeQA.value.id)
}
</script>

<style scoped>
.qa-page {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
/* Tabs */
.tabs-bar {
  height: 46px;
  background: #fff;
  border-bottom: 0.5px solid #e8e8e8;
  display: flex;
  align-items: flex-end;
  padding: 0 24px;
  gap: 0;
  flex-shrink: 0;
}
.tab {
  padding: 10px 18px;
  font-size: 13.5px;
  color: #888;
  cursor: pointer;
  border-bottom: 2.5px solid transparent;
  margin-bottom: -0.5px;
  white-space: nowrap;
}
.tab:hover { color: #333; }
.tab.active { color: #1a1a1a; border-bottom-color: #378add; font-weight: 500; }
.new-sheet-btn {
  margin-left: auto;
  margin-bottom: 10px;
  height: 28px;
  padding: 0 12px;
  font-size: 12px;
  background: #fff;
  border: 0.5px solid #d0d0d0;
  border-radius: 6px;
  cursor: pointer;
  color: #666;
  display: flex; align-items: center; gap: 5px;
}
.new-sheet-btn:hover { background: #f5f5f5; }

/* Body */
.qa-body {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
}
.form-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}
.form-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
}
.empty-qa {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #aaa;
  gap: 12px;
  font-size: 13.5px;
}

/* Cards */
.card {
  background: #fff;
  border: 0.5px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px 22px;
  margin-bottom: 16px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.card-title { font-size: 15px; color: #1a1a1a; }
.status-badge {
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}
.badge-waiting  { background: #faeeda; color: #854f0b; }
.badge-pending  { background: #f1efe8; color: #5f5e5a; }
.badge-review   { background: #e6f1fb; color: #185fa5; }
.badge-matched  { background: #eaf3de; color: #3b6d11; }
.badge-closed   { background: #f0f0f0; color: #888; }

/* Forms */
.form-row {
  display: grid;
  gap: 14px;
  margin-bottom: 14px;
}
.r3 { grid-template-columns: 1fr 2fr 1fr; }
.r4 { grid-template-columns: repeat(4, 1fr); }
.fg2 { grid-column: span 1; }
.form-group { display: flex; flex-direction: column; gap: 5px; }
.form-group label { font-size: 12px; color: #888; font-weight: 500; }
.finput {
  height: 38px;
  border: 0.5px solid #e0e0e0;
  border-radius: 7px;
  padding: 0 12px;
  font-size: 13.5px;
  color: #333;
  background: #fff;
  outline: none;
}
.finput:focus { border-color: #378add; }
.fselect {
  height: 38px;
  border: 0.5px solid #e8a44f;
  border-radius: 7px;
  padding: 0 12px;
  font-size: 13.5px;
  font-weight: 500;
  background: #faeeda;
  color: #854f0b;
  outline: none;
}
.prio-medium { background: #e6f1fb; color: #185fa5; border-color: #8db8e8; }
.prio-low    { background: #eaf3de; color: #3b6d11; border-color: #8fc46a; }
.ftextarea {
  width: 100%;
  height: 100px;
  border: 0.5px solid #e0e0e0;
  border-radius: 7px;
  padding: 10px 12px;
  font-size: 13.5px;
  color: #333;
  background: #fff;
  resize: vertical;
  line-height: 1.5;
  outline: none;
}
.ftextarea:focus { border-color: #378add; }

/* Evidence */
.evidence-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.ev-title { font-size: 14px; font-weight: 500; color: #1a1a1a; }
.add-step-btn {
  height: 30px;
  padding: 0 12px;
  font-size: 12.5px;
  background: #fff;
  border: 0.5px solid #d0d0d0;
  border-radius: 6px;
  cursor: pointer;
  color: #555;
  display: flex; align-items: center; gap: 5px;
}
.add-step-btn:hover { background: #f5f5f5; }
.no-evidence {
  text-align: center;
  font-size: 13px;
  color: #aaa;
  padding: 16px 0;
}

/* Footer */
.footer-bar {
  height: 54px;
  background: #fff;
  border-top: 0.5px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 24px;
  gap: 10px;
  flex-shrink: 0;
}
.btn-draft {
  height: 38px;
  padding: 0 20px;
  font-size: 13.5px;
  background: #fff;
  border: 0.5px solid #d0d0d0;
  border-radius: 8px;
  cursor: pointer;
  color: #555;
  display: flex; align-items: center; gap: 7px;
}
.btn-draft:hover { background: #f5f5f5; }
.btn-send {
  height: 38px;
  padding: 0 22px;
  font-size: 13.5px;
  background: #378add;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  color: #fff;
  font-weight: 500;
  display: flex; align-items: center; gap: 7px;
}
.btn-send:hover { background: #2272c3; }
</style>
