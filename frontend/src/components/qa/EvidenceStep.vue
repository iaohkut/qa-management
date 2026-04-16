<template>
  <div class="step-block">
    <div class="step-hdr">
      <span class="step-tag">Step {{ step.step_order }}</span>
      <button v-if="!readonly" class="del-btn" @click="$emit('remove', step.id)" title="Xóa step">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
          <path d="M3 3l10 10M13 3L3 13" stroke="#e24b4a" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
    <div class="step-body">
      <input
        class="step-input"
        v-model="localDesc"
        :placeholder="placeholder"
        :readonly="readonly"
        @input="$emit('update:description', localDesc)"
      />
      <div class="upload-zone" @click="!readonly && triggerUpload()" :class="{ clickable: !readonly }">
        <template v-if="step.image_url">
          <img :src="step.image_url" class="preview-img" alt="screenshot" />
        </template>
        <template v-else>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="2" y="2" width="18" height="18" rx="3" stroke="#ccc" stroke-width="1.2"/>
            <circle cx="8" cy="8" r="2" fill="#ddd"/>
            <path d="M2 16l5-5 4 4 3-3 6 6" stroke="#ccc" stroke-width="1.2" stroke-linejoin="round"/>
          </svg>
          <span>{{ readonly ? 'No image' : 'Click or drag image to upload screenshot' }}</span>
        </template>
      </div>
      <input type="file" ref="fileInput" accept="image/*" style="display:none" @change="onFile" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  step: { type: Object, required: true },
  readonly: { type: Boolean, default: false },
  placeholder: { type: String, default: 'Action description...' }
})
const emit = defineEmits(['remove', 'update:description', 'update:image'])

const localDesc = ref(props.step.description_vi || '')
const fileInput = ref(null)

watch(() => props.step.description_vi, v => { localDesc.value = v || '' })

function triggerUpload() { fileInput.value?.click() }

function onFile(e) {
  const file = e.target.files[0]
  if (!file) return
  const url = URL.createObjectURL(file)
  emit('update:image', { stepId: props.step.id, url })
}
</script>

<style scoped>
.step-block {
  border: 0.5px solid #e8e8e8;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 10px;
}
.step-hdr {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background: #f8f8f8;
}
.step-tag {
  background: #378add;
  color: #fff;
  font-size: 11.5px;
  padding: 3px 10px;
  border-radius: 4px;
  font-weight: 500;
}
.del-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 2px;
}
.step-body { padding: 12px 14px; }
.step-input {
  width: 100%;
  height: 34px;
  border: 0.5px solid #e0e0e0;
  border-radius: 7px;
  padding: 0 10px;
  font-size: 13px;
  color: #333;
  margin-bottom: 10px;
  background: #fff;
  outline: none;
}
.step-input:focus { border-color: #378add; }
.step-input[readonly] { background: #f8f8f8; color: #888; }
.upload-zone {
  border: 0.5px dashed #ccc;
  border-radius: 7px;
  min-height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #bbb;
  font-size: 12.5px;
}
.upload-zone.clickable { cursor: pointer; }
.upload-zone.clickable:hover { border-color: #378add; background: #f5f9ff; }
.preview-img {
  max-height: 160px;
  max-width: 100%;
  border-radius: 4px;
}
</style>
