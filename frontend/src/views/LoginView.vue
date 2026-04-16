<template>
  <div class="login-page">
    <div class="login-card">
      <div class="logo-area">
        <div class="logo-icon">
          <svg width="22" height="22" viewBox="0 0 18 18" fill="none">
            <rect x="1" y="1" width="7" height="7" rx="1.5" fill="#fff"/>
            <rect x="10" y="1" width="7" height="7" rx="1.5" fill="rgba(255,255,255,0.5)"/>
            <rect x="1" y="10" width="7" height="7" rx="1.5" fill="rgba(255,255,255,0.5)"/>
            <rect x="10" y="10" width="7" height="7" rx="1.5" fill="#fff"/>
          </svg>
        </div>
        <span class="logo-text">QA Management</span>
      </div>
      <h2 class="login-title">Đăng nhập hệ thống</h2>
      <p class="login-sub">Nhập thông tin tài khoản của bạn</p>

      <div v-if="error" class="error-msg">{{ error }}</div>

      <div class="form-group">
        <label>Tài khoản</label>
        <input v-model="account" type="text" placeholder="Nhập tài khoản..." @keyup.enter="doLogin" />
      </div>
      <div class="form-group">
        <label>Mật khẩu</label>
        <input v-model="password" type="password" placeholder="Nhập mật khẩu..." @keyup.enter="doLogin" />
      </div>

      <button class="login-btn" @click="doLogin" :disabled="loading">
        {{ loading ? 'Đang đăng nhập...' : 'Đăng nhập' }}
      </button>

      <div class="demo-accounts">
        <p class="demo-title">Tài khoản demo:</p>
        <div class="demo-list">
          <button v-for="u in demoUsers" :key="u.account"
            class="demo-chip" :class="u.role"
            @click="fillDemo(u)">
            <span class="chip-role">{{ u.roleLabel }}</span>
            <span class="chip-acc">{{ u.account }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'

const router = useRouter()
const auth = useAuthStore()

const account = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const demoUsers = [
  { account: 'tester01',   password: '123456', role: 'tester',   roleLabel: 'Tester' },
  { account: 'brse01',     password: '123456', role: 'brse',     roleLabel: 'BrSE' },
  { account: 'pm01',       password: '123456', role: 'pm',       roleLabel: 'PM' },
  { account: 'customer01', password: '123456', role: 'customer', roleLabel: 'Customer' },
]

function fillDemo(u) {
  account.value = u.account
  password.value = u.password
}

function doLogin() {
  error.value = ''
  if (!account.value || !password.value) {
    error.value = 'Vui lòng nhập đầy đủ thông tin'
    return
  }
  loading.value = true
  setTimeout(() => {
    const result = auth.login(account.value, password.value)
    loading.value = false
    if (!result.success) {
      error.value = result.message
      return
    }
    const role = result.role
    if (role === 'tester') router.push('/tester/dashboard')
    else if (role === 'brse' || role === 'pm') router.push('/brse/dashboard')
    else if (role === 'customer') router.push('/customer/dashboard')
    else router.push('/login')
  }, 400)
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #16213e 0%, #0f3460 60%, #1a1a2e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 40px 44px;
  width: 420px;
  box-shadow: 0 24px 64px rgba(0,0,0,0.28);
}
.logo-area {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}
.logo-icon {
  width: 40px; height: 40px;
  background: #378add;
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
}
.logo-text {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}
.login-title {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 6px;
}
.login-sub {
  font-size: 13.5px;
  color: #888;
  margin-bottom: 24px;
}
.error-msg {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #dc2626;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 16px;
}
.form-group {
  margin-bottom: 16px;
}
.form-group label {
  display: block;
  font-size: 12.5px;
  font-weight: 500;
  color: #555;
  margin-bottom: 6px;
}
.form-group input {
  width: 100%;
  height: 42px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 0 14px;
  font-size: 14px;
  color: #333;
  outline: none;
  transition: border-color 0.15s;
}
.form-group input:focus {
  border-color: #378add;
  box-shadow: 0 0 0 3px rgba(55,138,221,0.12);
}
.login-btn {
  width: 100%;
  height: 44px;
  background: #378add;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
  transition: background 0.15s;
}
.login-btn:hover { background: #2272c3; }
.login-btn:disabled { opacity: 0.7; cursor: not-allowed; }

.demo-accounts {
  margin-top: 24px;
  border-top: 1px solid #f0f0f0;
  padding-top: 18px;
}
.demo-title {
  font-size: 12px;
  color: #aaa;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.demo-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.demo-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  background: #f8f8f8;
  cursor: pointer;
  font-size: 12.5px;
  transition: all 0.12s;
}
.demo-chip:hover { background: #e6f1fb; border-color: #b5d4f4; }
.chip-role {
  font-weight: 600;
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  background: #378add;
  color: #fff;
}
.demo-chip.pm .chip-role { background: #6366f1; }
.demo-chip.brse .chip-role { background: #059669; }
.demo-chip.customer .chip-role { background: #dc7427; }
.chip-acc { color: #555; }
</style>
