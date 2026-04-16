<template>
  <div class="panel-right">
    <div class="pr-header">
      <div class="pr-title">{{ title }}</div>
      <span class="pr-count">{{ items.length }} items</span>
    </div>
    <div class="pr-list">
      <div
        v-for="qa in items" :key="qa.id"
        class="qa-item" :class="{ active: qa.id === activeId }"
        @click="$emit('select', qa)"
      >
        <div class="qi-top">
          <span class="qi-id">{{ qa.request_code }}</span>
          <span class="qi-time">{{ qa.created_at }}</span>
        </div>
        <div class="qi-desc">{{ qa.question_vi || qa.function_name }}</div>
        <StatusBadge :status="qa.status" />
      </div>
      <div v-if="items.length === 0" class="empty-msg">Không có QA nào</div>
    </div>
  </div>
</template>

<script setup>
import StatusBadge from '@/components/common/StatusBadge.vue'

defineProps({
  items:    { type: Array,  required: true },
  activeId: { type: String, default: '' },
  title:    { type: String, default: 'Q&As in this Sheet' }
})
defineEmits(['select'])
</script>

<style scoped>
.panel-right {
  width: 300px;
  background: #fff;
  border-left: 0.5px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.pr-header {
  padding: 16px 16px 12px;
  border-bottom: 0.5px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pr-title { font-size: 13.5px; font-weight: 500; color: #1a1a1a; }
.pr-count  { font-size: 12px; color: #aaa; }
.pr-list   { flex: 1; overflow-y: auto; padding: 8px 10px; }
.qa-item {
  padding: 11px 12px;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 4px;
  border: 0.5px solid transparent;
}
.qa-item:hover { background: #f8f8f8; }
.qa-item.active { background: #f0f6fd; border-color: #b5d4f4; }
.qi-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
.qi-id   { font-size: 12.5px; font-weight: 500; color: #1a1a1a; }
.qi-time { font-size: 11px; color: #aaa; }
.qi-desc {
  font-size: 12px;
  color: #666;
  margin-bottom: 7px;
  line-height: 1.4;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.empty-msg { font-size: 13px; color: #aaa; text-align: center; padding: 24px 0; }
</style>
