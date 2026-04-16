<template>
  <div class="brse-projects">
    <div class="top-row">
      <button class="collapse-btn" @click="collapseAll">Collapse all</button>
    </div>

    <div class="table-card">
      <table class="proj-table">
        <thead>
          <tr>
            <th class="col-project">Project</th>
            <th class="col-pic">PIC</th>
            <th class="col-brse">BRSE</th>
            <th class="col-total">QA Total</th>
            <th class="col-remain">QA Remain</th>
            <th class="col-action"></th>
          </tr>
        </thead>
        <tbody>
          <template v-for="proj in projects" :key="proj.id">
            <!-- Parent row -->
            <tr class="parent-row" @click="toggleExpand(proj.id)">
              <td class="proj-name-cell">
                <button class="expand-btn">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none"
                    :style="{ transform: expanded[proj.id] ? 'rotate(90deg)' : 'rotate(0)' }"
                  >
                    <path d="M4 2l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
                  </svg>
                </button>
                <span class="pname">{{ proj.name }}</span>
              </td>
              <td></td><td></td><td></td><td></td><td></td>
            </tr>
            <!-- Sub rows -->
            <template v-if="expanded[proj.id]">
              <tr v-for="sub in proj.subs" :key="sub.id" class="sub-row">
                <td class="sub-name-cell">
                  <span class="indent"></span>
                  <span class="sname">{{ sub.name }}</span>
                </td>
                <td class="center">{{ sub.pic || '—' }}</td>
                <td class="center">{{ sub.brse || '—' }}</td>
                <td class="center num">{{ sub.qa_total }}</td>
                <td class="center num">{{ sub.qa_remain }}</td>
                <td class="action-cell">
                  <button class="view-btn" @click="openQA(sub)">View QA</button>
                </td>
              </tr>
            </template>
          </template>
        </tbody>
      </table>
    </div>

    <!-- QA Form Modal -->
    <div v-if="showForm" class="modal-overlay" @click.self="showForm = false">
      <div class="modal-card">
        <div class="modal-header">
          <h3>New QA — {{ selectedSub?.name }}</h3>
          <button class="close-btn" @click="showForm = false">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Name</label>
            <input class="finput" v-model="qaForm.name" placeholder="Value"/>
          </div>
          <div class="form-group">
            <label>Surname</label>
            <input class="finput" v-model="qaForm.surname" placeholder="Value"/>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input class="finput" v-model="qaForm.email" placeholder="Value"/>
          </div>
          <div class="form-group">
            <label>Message</label>
            <textarea class="ftextarea" v-model="qaForm.message" placeholder="Value"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-draft" @click="submitDraft">Draft</button>
          <button class="btn-submit" @click="submitQA">Submit</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { BRSE_PROJECTS } from '@/mock/data.js'

const projects = ref(BRSE_PROJECTS)
const expanded = reactive({})
BRSE_PROJECTS.forEach(p => { expanded[p.id] = true })

const showForm = ref(false)
const selectedSub = ref(null)
const qaForm = reactive({ name: '', surname: '', email: '', message: '' })

function toggleExpand(id) { expanded[id] = !expanded[id] }
function collapseAll() { Object.keys(expanded).forEach(k => { expanded[k] = false }) }

function openQA(sub) {
  selectedSub.value = sub
  Object.assign(qaForm, { name: '', surname: '', email: '', message: '' })
  showForm.value = true
}
function submitDraft() { showForm.value = false }
function submitQA() { showForm.value = false }
</script>

<style scoped>
.brse-projects {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.top-row { display: flex; justify-content: flex-end; }
.collapse-btn {
  background: none; border: none; font-size: 13.5px; color: #555; cursor: pointer;
  text-decoration: underline;
}
.table-card {
  background: #fff;
  border-radius: 14px;
  border: 0.5px solid #e0e0e0;
  overflow: hidden;
}
.proj-table {
  width: 100%;
  border-collapse: collapse;
}
.proj-table thead tr {
  border-bottom: 0.5px solid #e8e8e8;
  background: #fafafa;
}
.proj-table th {
  padding: 12px 18px;
  text-align: left;
  font-size: 12.5px;
  font-weight: 600;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}
.col-project { width: 40%; }
.col-pic, .col-brse, .col-total, .col-remain { width: 12%; text-align: center; }
.col-action { width: 10%; }

.parent-row {
  cursor: pointer;
  border-bottom: 0.5px solid #f5f5f5;
}
.parent-row:hover { background: #fafafa; }
.proj-name-cell {
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.expand-btn {
  background: none; border: none; cursor: pointer; color: #888;
  display: flex; align-items: center;
  transition: transform 0.15s;
  padding: 2px;
}
.pname { font-size: 14px; font-weight: 500; color: #1a1a1a; }

.sub-row { border-bottom: 0.5px solid #f8f8f8; }
.sub-row:hover { background: #fafcff; }
.sub-row td { padding: 12px 18px; font-size: 13.5px; color: #444; }
.sub-name-cell { display: flex; align-items: center; }
.indent { display: inline-block; width: 36px; }
.sname { font-size: 13.5px; color: #555; }
.center { text-align: center; }
.num { font-weight: 500; color: #1a1a1a; }
.action-cell { text-align: right; }
.view-btn {
  height: 28px; padding: 0 14px;
  background: #f0f6fd;
  color: #185fa5;
  border: 0.5px solid #b5d4f4;
  border-radius: 6px;
  font-size: 12.5px;
  cursor: pointer;
}
.view-btn:hover { background: #e0eefa; }

/* Modal */
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.3);
  display: flex; align-items: center; justify-content: center;
  z-index: 900;
}
.modal-card {
  background: #fff;
  border-radius: 12px;
  width: 480px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.18);
  overflow: hidden;
}
.modal-header {
  padding: 18px 22px 14px;
  border-bottom: 0.5px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.modal-header h3 { font-size: 15px; font-weight: 600; color: #1a1a1a; }
.close-btn { background: none; border: none; font-size: 16px; cursor: pointer; color: #888; }
.modal-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; }
.form-group { display: flex; flex-direction: column; gap: 5px; }
.form-group label { font-size: 12px; color: #888; font-weight: 500; }
.finput {
  height: 40px;
  border: 0.5px solid #e0e0e0; border-radius: 8px;
  padding: 0 12px; font-size: 14px; color: #333;
  outline: none;
}
.finput:focus { border-color: #378add; }
.ftextarea {
  height: 90px; border: 0.5px solid #e0e0e0; border-radius: 8px;
  padding: 10px 12px; font-size: 14px; color: #333;
  resize: none; outline: none;
}
.ftextarea:focus { border-color: #378add; }
.modal-footer {
  padding: 14px 22px 18px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
.btn-draft {
  height: 38px; padding: 0 22px;
  background: #fff;
  border: 1px solid #1a1a1a;
  border-radius: 8px;
  font-size: 14px; cursor: pointer; color: #1a1a1a;
}
.btn-submit {
  height: 38px; padding: 0 24px;
  background: #1a1a1a;
  border: none; border-radius: 8px;
  color: #fff; font-size: 14px; font-weight: 500; cursor: pointer;
}
</style>
