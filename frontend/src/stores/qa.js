import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { QA_LIST, STATUS_MAP, PROJECTS, USERS } from '@/mock/data.js'

export const useQAStore = defineStore('qa', () => {
  const items = ref([...QA_LIST])
  const activeId = ref(null)

  const activeQA = computed(() => items.value.find(q => q.id === activeId.value) || null)

  // ── Queries ──────────────────────────────────────────────
  function getByProject(projectId) {
    return items.value.filter(q => q.project_id === projectId)
  }

  function getBySheet(projectId, sheet) {
    return items.value.filter(q => q.project_id === projectId && q.sheet === sheet)
  }

  /** QA đang cần phản hồi: brse-answered, user là tester hiện tại */
  function getNeedReview(userAccount) {
    return items.value.filter(q =>
      q.status === 'brse-answered' && q.user_question === userAccount
    )
  }

  /** QA đã gửi: tất cả QA của user (trừ draft) */
  function getMySent(userAccount) {
    return items.value.filter(q =>
      q.user_question === userAccount && q.status !== 'draft-tester'
    )
  }

  /** QA chưa dịch: new-tester, BRSE của user đó */
  function getNotTranslated(userAccount) {
    return items.value.filter(q =>
      q.status === 'new-tester' && q.user_question === userAccount
    )
  }

  /** Tất cả QA của tester (bao gồm cả draft) */
  function getMyAll(userAccount) {
    return items.value.filter(q => q.user_question === userAccount)
  }

  // ── BRSE Queries ──────────────────────────────────────────────

  /** QA cần dịch từ Tester: new-tester + draft-brse + again-tester */
  function getBrseFromTester(brseId) {
    return items.value.filter(q =>
      ['new-tester', 'draft-brse', 'again-tester'].includes(q.status) && q.brse_id === brseId
    )
  }

  /** QA cần dịch câu trả lời từ Customer: customer-answered */
  function getBrseFromCustomer(brseId) {
    return items.value.filter(q =>
      q.status === 'customer-answered' && q.brse_id === brseId
    )
  }

  /** QA đã gửi tester, đang chờ xác nhận: brse-answered */
  function getBrseAwaitingConfirm(brseId) {
    return items.value.filter(q =>
      q.status === 'brse-answered' && q.brse_id === brseId
    )
  }

  /** QA tester đang kiểm tra: tester-checking */
  function getBrseChecking(brseId) {
    return items.value.filter(q =>
      q.status === 'tester-checking' && q.brse_id === brseId
    )
  }

  /** Tất cả QA của BRSE (không kể draft-tester) */
  function getBrseAll(brseId) {
    return items.value.filter(q => q.brse_id === brseId && q.status !== 'draft-tester')
  }

  // ── Customer Queries ──────────────────────────────────────────

  /** Lấy project IDs mà customer tham gia */
  function _customerProjectIds(customerId) {
    return PROJECTS.filter(p => p.customer_id === customerId).map(p => p.id)
  }

  /** QA customer cần trả lời: new-brse + again-brse + draft-customer */
  function getCustomerQueue(customerId) {
    const pids = _customerProjectIds(customerId)
    return items.value.filter(q =>
      ['new-brse', 'again-brse', 'draft-customer'].includes(q.status) &&
      pids.includes(q.project_id)
    )
  }

  /** QA customer đã trả lời: customer-answered */
  function getCustomerAnswered(customerId) {
    const pids = _customerProjectIds(customerId)
    return items.value.filter(q =>
      q.status === 'customer-answered' && pids.includes(q.project_id)
    )
  }

  /** Tất cả QA customer có thể thấy (new-brse trở đi) */
  function getCustomerAll(customerId) {
    const pids = _customerProjectIds(customerId)
    const visible = ['new-brse', 'again-brse', 'draft-customer', 'customer-answered', 'brse-answered', 'tester-checking', 'closed']
    return items.value.filter(q => visible.includes(q.status) && pids.includes(q.project_id))
  }

  // ── Mutations ─────────────────────────────────────────────
  function setActive(id) { activeId.value = id }

  function updateQA(id, payload) {
    const idx = items.value.findIndex(q => q.id === id)
    if (idx !== -1) {
      items.value[idx] = { ...items.value[idx], ...payload }
    }
  }

  function createQA(payload) {
    const newQA = {
      id: `qa-${Date.now()}`,
      sheet_index: getBySheet(payload.project_id, payload.sheet).length + 1,
      request_code: `${payload.sheet}-${getBySheet(payload.project_id, payload.sheet).length + 1}`,
      datetime_created: new Date().toISOString(),
      datetime_translated: null,
      datetime_answered: null,
      question_ja: '',
      answer_ja: '',
      answer_vi: '',
      created_at: 'Vừa xong',
      status: 'draft-tester',
      evidence: [],
      ...payload,
    }
    items.value.unshift(newQA)
    activeId.value = newQA.id
    return newQA
  }

  function deleteQA(id) {
    const qa = items.value.find(q => q.id === id)
    if (!qa) return { success: false, message: 'Không tìm thấy QA' }
    if (qa.status !== 'draft-tester') {
      return { success: false, message: 'Chỉ có thể xóa QA đang ở trạng thái Draft' }
    }
    items.value = items.value.filter(q => q.id !== id)
    if (activeId.value === id) activeId.value = null
    return { success: true }
  }

  function saveDraft(id, formData = {}) {
    updateQA(id, { ...formData, status: 'draft-tester' })
  }

  function sendToBrse(id, formData = {}) {
    updateQA(id, { ...formData, status: 'new-tester' })
  }

  function startChecking(id) {
    updateQA(id, { status: 'tester-checking' })
  }

  function closeQA(id) {
    updateQA(id, { status: 'closed' })
  }

  function sendAgainToBrse(id, reason = '') {
    updateQA(id, { status: 'again-tester', again_reason: reason })
    // In real app: trigger notification to BRSE here
  }

  // ── BRSE Mutations ────────────────────────────────────────────

  /** BRSE lưu nháp bản dịch câu hỏi VI→JA → draft-brse */
  function brseSaveDraft(id, { question_ja = '', evidenceJa = {} } = {}) {
    const qa = items.value.find(q => q.id === id)
    if (!qa) return
    qa.question_ja = question_ja
    qa.evidence.forEach(ev => {
      if (evidenceJa[ev.id] !== undefined) ev.description_ja = evidenceJa[ev.id]
    })
    qa.status = 'draft-brse'
  }

  /** BRSE gửi bản dịch câu hỏi cho Customer → new-brse */
  function brseSendToCustomer(id, { question_ja = '', evidenceJa = {} } = {}) {
    const qa = items.value.find(q => q.id === id)
    if (!qa) return
    qa.question_ja = question_ja
    qa.evidence.forEach(ev => {
      if (evidenceJa[ev.id] !== undefined) ev.description_ja = evidenceJa[ev.id]
    })
    qa.status = 'new-brse'
    qa.datetime_translated = new Date().toISOString()
    // In real app: notify customer
  }

  /** BRSE dịch câu trả lời JA→VI và gửi cho Tester → brse-answered */
  function brseUpdateAnswer(id, { answer_vi = '' } = {}) {
    const qa = items.value.find(q => q.id === id)
    if (!qa) return
    qa.answer_vi = answer_vi
    qa.status = 'brse-answered'
    qa.datetime_answered = new Date().toISOString()
    // In real app: notify tester
  }

  /** BRSE chỉnh sửa QA sau khi đã gửi (giữ nguyên status, tạo notification) */
  function brseEditQA(id, payload) {
    updateQA(id, payload)
    // In real app: notify tester + customer about the change
  }

  // ── Customer Mutations ────────────────────────────────────────

  /** Customer lưu nháp câu trả lời → draft-customer */
  function customerSaveDraft(id, { answer_ja = '', evidenceNotes = {} } = {}) {
    const qa = items.value.find(q => q.id === id)
    if (!qa) return
    qa.answer_ja = answer_ja
    qa.evidence?.forEach(ev => {
      if (evidenceNotes[ev.id] !== undefined) ev.customer_note = evidenceNotes[ev.id]
    })
    qa.status = 'draft-customer'
  }

  /** Customer submit câu trả lời → customer-answered, thông báo BRSE */
  function customerSubmitAnswer(id, { answer_ja = '', evidenceNotes = {} } = {}) {
    const qa = items.value.find(q => q.id === id)
    if (!qa) return
    qa.answer_ja = answer_ja
    qa.evidence?.forEach(ev => {
      if (evidenceNotes[ev.id] !== undefined) ev.customer_note = evidenceNotes[ev.id]
    })
    qa.status = 'customer-answered'
    qa.datetime_answered = new Date().toISOString()
    // In real app: notify BRSE
  }

  // ── Evidence ─────────────────────────────────────────────
  function addEvidence(qaId) {
    const qa = items.value.find(q => q.id === qaId)
    if (!qa) return
    qa.evidence.push({
      id: `e-${Date.now()}`,
      step_order: qa.evidence.length + 1,
      description_vi: '',
      description_ja: '',
      image_url: null,
    })
  }

  function removeEvidence(qaId, evidenceId) {
    const qa = items.value.find(q => q.id === qaId)
    if (!qa) return
    qa.evidence = qa.evidence.filter(e => e.id !== evidenceId)
    qa.evidence.forEach((e, i) => { e.step_order = i + 1 })
  }

  function updateEvidenceDesc(qaId, stepId, desc) {
    const qa = items.value.find(q => q.id === qaId)
    if (!qa) return
    const step = qa.evidence.find(e => e.id === stepId)
    if (step) step.description_vi = desc
  }

  function updateEvidenceImage(qaId, stepId, url) {
    const qa = items.value.find(q => q.id === qaId)
    if (!qa) return
    const step = qa.evidence.find(e => e.id === stepId)
    if (step) step.image_url = url
  }

  // ── Helpers ───────────────────────────────────────────────
  function getStatusInfo(status) {
    return STATUS_MAP[status] || { label: status, cls: 'pending' }
  }

  function validateBrse(name) {
    return USERS.find(u => u.role === 'brse' && (u.name === name || u.account === name)) || null
  }

  function findProject(name) {
    return PROJECTS.find(p => p.project_name.toLowerCase() === name.toLowerCase()) || null
  }

  return {
    items, activeId, activeQA,
    getByProject, getBySheet,
    getNeedReview, getMySent, getNotTranslated, getMyAll,
    getBrseFromTester, getBrseFromCustomer, getBrseAwaitingConfirm, getBrseChecking, getBrseAll,
    getCustomerQueue, getCustomerAnswered, getCustomerAll,
    setActive, updateQA, createQA, deleteQA,
    saveDraft, sendToBrse, startChecking, closeQA, sendAgainToBrse,
    brseSaveDraft, brseSendToCustomer, brseUpdateAnswer, brseEditQA,
    customerSaveDraft, customerSubmitAnswer,
    addEvidence, removeEvidence, updateEvidenceDesc, updateEvidenceImage,
    getStatusInfo, validateBrse, findProject,
  }
})
