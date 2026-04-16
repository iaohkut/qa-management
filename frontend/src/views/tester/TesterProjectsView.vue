<template>
  <div class="projects-page">
    <div class="page-header">
      <h1 class="page-title">Danh sách Project</h1>
      <button class="new-btn">
        <svg width="13" height="13" viewBox="0 0 12 12" fill="none">
          <path d="M6 1v10M1 6h10" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        Tạo Project mới
      </button>
    </div>

    <div class="filter-row">
      <div class="search-wrap">
        <svg class="si" width="13" height="13" viewBox="0 0 16 16" fill="none">
          <circle cx="6.5" cy="6.5" r="5" stroke="#aaa" stroke-width="1.3"/>
          <path d="M10.5 10.5l3 3" stroke="#aaa" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
        <input v-model="search" class="search-input" placeholder="Tìm kiếm project..."/>
      </div>
      <select class="fsel" v-model="filterStatus">
        <option value="">Tất cả trạng thái</option>
        <option value="pending">Pending</option>
        <option value="in-review">In Review</option>
        <option value="matched">Matched</option>
        <option value="waiting">Waiting</option>
      </select>
    </div>

    <div class="list-area">
      <div
        v-for="proj in filtered" :key="proj.id"
        class="proj-card"
        @click="openProject(proj)"
      >
        <div class="proj-cat">
          <span class="cat-pill" :class="`cat-${proj.catKey}`">{{ proj.category }}</span>
        </div>
        <div class="proj-info">
          <div class="proj-name">{{ proj.project_name }}</div>
          <div class="proj-desc">{{ proj.description }}</div>
        </div>
        <div class="proj-meta">
          <div class="meta-item">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <path d="M7 1a6 6 0 100 12A6 6 0 007 1zm0 3v4l2 2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
            </svg>
            {{ proj.updated }}
          </div>
          <div class="meta-item">
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="3" width="12" height="9" rx="1.5" stroke="currentColor" stroke-width="1.2"/>
              <path d="M1 6h12" stroke="currentColor" stroke-width="1.2"/>
            </svg>
            {{ proj.qa_total }} QA
          </div>
        </div>
        <div class="proj-status">
          <span class="status-pill" :class="`sp-${proj.status}`">{{ STATUS_LABELS[proj.status] }}</span>
        </div>
        <div class="proj-actions">
          <button class="act-btn act-view">Xem</button>
          <button class="act-btn act-start" @click.stop="startProject(proj)">Bắt đầu</button>
        </div>
      </div>
      <div v-if="filtered.length === 0" class="empty">Không tìm thấy project nào</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { PROJECTS } from '@/mock/data.js'

const router = useRouter()
const search = ref('')
const filterStatus = ref('')

const STATUS_LABELS = {
  'pending': 'Pending',
  'in-review': 'In Review',
  'matched': 'Matched',
  'waiting': 'Waiting'
}

const filtered = computed(() => PROJECTS.filter(p => {
  const q = search.value.toLowerCase()
  const matchSearch = !q || p.project_name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
  const matchStatus = !filterStatus.value || p.status === filterStatus.value
  return matchSearch && matchStatus
}))

function openProject(proj) { router.push('/tester/qa') }
function startProject(proj) { router.push('/tester/qa') }
</script>

<style scoped>
.projects-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 24px;
  gap: 16px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.page-title { font-size: 18px; font-weight: 600; color: #1a1a1a; }
.new-btn {
  height: 36px; padding: 0 16px;
  background: #378add; border: none; border-radius: 8px;
  color: #fff; font-size: 13px; font-weight: 500; cursor: pointer;
  display: flex; align-items: center; gap: 6px;
}
.new-btn:hover { background: #2272c3; }
.filter-row { display: flex; gap: 10px; }
.search-wrap { position: relative; flex: 1; max-width: 320px; }
.si { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.search-input {
  width: 100%; height: 34px;
  border: 0.5px solid #e0e0e0; border-radius: 7px;
  padding: 0 10px 0 32px; font-size: 13px;
  background: #fff; outline: none;
}
.search-input:focus { border-color: #378add; }
.fsel {
  height: 34px; border: 0.5px solid #e0e0e0;
  border-radius: 7px; padding: 0 10px;
  font-size: 13px; background: #fff; color: #555; cursor: pointer;
}
.list-area { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
.proj-card {
  background: #fff;
  border: 0.5px solid #e8e8e8;
  border-radius: 10px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: 68px;
  cursor: pointer;
  transition: border-color 0.15s;
}
.proj-card:hover { border-color: #b5d4f4; background: #fafcff; }
.proj-cat { min-width: 100px; }
.cat-pill {
  display: inline-flex; align-items: center;
  height: 22px; padding: 0 9px;
  border-radius: 4px; font-size: 11px;
  font-weight: 500; letter-spacing: 0.3px;
}
.cat-ls   { background: #faeeda; color: #854f0b; }
.cat-kh   { background: #eaf3de; color: #3b6d11; }
.cat-vl   { background: #e6f1fb; color: #185fa5; }
.cat-toan { background: #eeedfe; color: #534ab7; }
.cat-nn   { background: #fbeaf0; color: #993556; }
.proj-info { flex: 1; padding: 0 16px; }
.proj-name { font-size: 14px; font-weight: 500; color: #1a1a1a; margin-bottom: 2px; }
.proj-desc { font-size: 12.5px; color: #888; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.proj-meta { display: flex; gap: 16px; min-width: 180px; }
.meta-item { display: flex; align-items: center; gap: 5px; font-size: 12.5px; color: #888; }
.proj-status { min-width: 100px; display: flex; justify-content: center; }
.status-pill { padding: 4px 12px; border-radius: 5px; font-size: 12px; font-weight: 500; }
.sp-pending  { background: #f1efe8; color: #5f5e5a; }
.sp-in-review { background: #e6f1fb; color: #185fa5; }
.sp-matched  { background: #eaf3de; color: #3b6d11; }
.sp-waiting  { background: #faeeda; color: #854f0b; }
.proj-actions { display: flex; gap: 8px; min-width: 120px; justify-content: flex-end; }
.act-btn {
  height: 30px; padding: 0 14px;
  font-size: 12.5px; border-radius: 6px;
  cursor: pointer; font-weight: 500; border: none;
}
.act-view { background: #f0f6fd; color: #185fa5; border: 0.5px solid #b5d4f4; }
.act-start { background: #378add; color: #fff; }
.empty { text-align: center; color: #aaa; font-size: 13.5px; padding: 32px; }
</style>
