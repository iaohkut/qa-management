<template>
  <span class="status-pill" :class="`sp-${cls}`">{{ label }}</span>
</template>

<script setup>
import { computed } from 'vue'
import { STATUS_MAP } from '@/mock/data.js'

const props = defineProps({
  status: { type: String, required: true }
})

const info = computed(() => STATUS_MAP[props.status] || { label: props.status, cls: 'pending' })
const label = computed(() => info.value.label)
const cls   = computed(() => info.value.cls)
</script>

<style scoped>
.status-pill {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 5px;
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
}
.sp-pending  { background: #f1efe8; color: #5f5e5a; }
.sp-waiting  { background: #faeeda; color: #854f0b; }
.sp-review   { background: #e6f1fb; color: #185fa5; }
.sp-matched  { background: #eaf3de; color: #3b6d11; }
.sp-closed   { background: #f0f0f0; color: #888; }
</style>
