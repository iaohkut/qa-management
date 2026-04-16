<template>
  <div class="brse-qa">
    <div class="breadcrumb">
      <RouterLink to="/brse/projects">Projects</RouterLink>
      <span class="sep">/</span>
      <span>QA Detail</span>
    </div>

    <div class="qa-card">
      <div class="card-hdr">
        <h2 class="card-title">QA Details: #{{ qa.request_code }}</h2>
        <span class="status-pill" :class="`sp-${qaStore.getStatusInfo(qa.status).cls}`">
          {{ qaStore.getStatusInfo(qa.status).label }}
        </span>
      </div>

      <div class="form-row r3">
        <div class="fg">
          <label>Request Code</label>
          <input class="finput ro" :value="qa.request_code" readonly/>
        </div>
        <div class="fg fg2">
          <label>Function/Screen Name</label>
          <input class="finput" v-model="form.function_name"/>
        </div>
        <div class="fg">
          <label>Priority</label>
          <select class="fselect prio-high" v-model="form.priority">
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
        </div>
      </div>

      <div class="form-row r4">
        <div class="fg">
          <label>User Q&A's Name <span class="ro-tag">read only</span></label>
          <input class="finput ro" :value="qa.user_name" readonly/>
        </div>
        <div class="fg">
          <label>User Q&A Account <span class="ro-tag">read only</span></label>
          <input class="finput ro" :value="qa.user_account" readonly/>
        </div>
        <div class="fg">
          <label>BRSE's Name</label>
          <input class="finput" v-model="form.brse_name"/>
        </div>
        <div class="fg">
          <label>Time</label>
          <input class="finput" type="datetime-local" v-model="form.time"/>
        </div>
      </div>

      <div class="fg" style="margin-bottom:14px">
        <label>Vietnamese Question</label>
        <textarea class="ftextarea" :value="qa.question_vi" readonly></textarea>
      </div>

      <div class="fg">
        <label>Japanese Translation (Câu hỏi tiếng Nhật)</label>
        <textarea class="ftextarea" v-model="form.question_ja" placeholder="Nhập bản dịch tiếng Nhật..."></textarea>
      </div>
    </div>

    <!-- Evidence -->
    <div class="qa-card">
      <div class="ev-hdr">
        <span class="ev-title">Evidence (Tester)</span>
      </div>
      <EvidenceStep
        v-for="step in qa.evidence" :key="step.id"
        :step="step"
        placeholder="Description (BRSE fill Japanese)"
        :readonly="false"
        @update:description="updateStepDesc(step.id, $event)"
        @update:image="updateStepImage"
      />
      <div v-if="qa.evidence.length === 0" class="no-ev">Không có evidence</div>
    </div>

    <!-- Footer -->
    <div class="footer-bar">
      <button class="btn-draft" @click="saveDraft">Save Draft</button>
      <button class="btn-send" @click="sendToCustomer">Send to Customer</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useQAStore } from '@/stores/qa.js'
import EvidenceStep from '@/components/qa/EvidenceStep.vue'

const qaStore = useQAStore()
const qa = computed(() => qaStore.activeQA || qaStore.items[0])
const form = ref({})

watch(qa, q => {
  if (q) form.value = { ...q }
}, { immediate: true })

function updateStepDesc(stepId, desc) {
  const item = qaStore.items.find(q => q.id === qa.value.id)
  if (!item) return
  const step = item.evidence.find(e => e.id === stepId)
  if (step) step.description_vi = desc
}
function updateStepImage({ stepId, url }) {
  const item = qaStore.items.find(q => q.id === qa.value.id)
  if (!item) return
  const step = item.evidence.find(e => e.id === stepId)
  if (step) step.image_url = url
}
function saveDraft() {
  qaStore.updateQA(qa.value.id, { ...form.value, status: 'draft-brse' })
}
function sendToCustomer() {
  qaStore.updateQA(qa.value.id, { ...form.value, status: 'new-brse' })
}
</script>

<style scoped>
.brse-qa { display: flex; flex-direction: column; gap: 16px; }
.breadcrumb { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #888; }
.breadcrumb a { color: #378add; text-decoration: none; }
.sep { color: #ccc; }
.qa-card {
  background: #fff; border: 0.5px solid #e8e8e8;
  border-radius: 12px; padding: 22px;
}
.card-hdr {
  display: flex; align-items: center;
  justify-content: space-between; margin-bottom: 18px;
}
.card-title { font-size: 15px; font-weight: 500; color: #1a1a1a; }
.status-pill { padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; }
.sp-pending  { background: #f1efe8; color: #5f5e5a; }
.sp-waiting  { background: #faeeda; color: #854f0b; }
.sp-review   { background: #e6f1fb; color: #185fa5; }
.sp-matched  { background: #eaf3de; color: #3b6d11; }
.form-row { display: grid; gap: 14px; margin-bottom: 14px; }
.r3 { grid-template-columns: 1fr 2fr 1fr; }
.r4 { grid-template-columns: repeat(4, 1fr); }
.fg { display: flex; flex-direction: column; gap: 5px; }
.fg2 { }
label { font-size: 12px; color: #888; font-weight: 500; display: flex; align-items: center; gap: 6px; }
.ro-tag { font-size: 10px; background: #f1efe8; color: #5f5e5a; padding: 1px 6px; border-radius: 3px; }
.finput {
  height: 38px; border: 0.5px solid #e0e0e0; border-radius: 7px;
  padding: 0 12px; font-size: 13.5px; color: #333; background: #fff; outline: none;
}
.finput.ro { background: #f8f8f8; color: #888; }
.finput:focus:not(.ro) { border-color: #378add; }
.fselect {
  height: 38px; border: 0.5px solid #e8a44f;
  border-radius: 7px; padding: 0 12px;
  font-size: 13.5px; font-weight: 500;
  background: #faeeda; color: #854f0b; outline: none;
}
.ftextarea {
  height: 90px; border: 0.5px solid #e0e0e0; border-radius: 7px;
  padding: 10px 12px; font-size: 13.5px; color: #333;
  resize: vertical; outline: none; line-height: 1.5;
}
.ftextarea:focus { border-color: #378add; }
.ev-hdr { margin-bottom: 12px; }
.ev-title { font-size: 14px; font-weight: 500; color: #1a1a1a; }
.no-ev { text-align: center; font-size: 13px; color: #aaa; padding: 12px 0; }
.footer-bar {
  background: #fff; border: 0.5px solid #e8e8e8;
  border-radius: 12px; padding: 14px 22px;
  display: flex; gap: 10px; justify-content: flex-end;
}
.btn-draft {
  height: 38px; padding: 0 20px;
  background: #fff; border: 0.5px solid #d0d0d0;
  border-radius: 8px; font-size: 13.5px; cursor: pointer; color: #555;
}
.btn-draft:hover { background: #f5f5f5; }
.btn-send {
  height: 38px; padding: 0 22px;
  background: #378add; border: none; border-radius: 8px;
  color: #fff; font-size: 13.5px; font-weight: 500; cursor: pointer;
}
.btn-send:hover { background: #2272c3; }
</style>
