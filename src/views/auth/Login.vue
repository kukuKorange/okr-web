<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 px-4">
    <div class="w-full max-w-sm">
      <div class="text-center mb-8">
        <div class="text-5xl mb-3">🎯</div>
        <h1 class="text-2xl font-bold text-white">GoalTrack</h1>
        <p class="text-primary-200 text-sm mt-1">记录目标，见证成长</p>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
        <van-tabs v-model:active="tabActive" shrink>
          <van-tab title="登录" name="login" />
          <van-tab title="注册" name="register" />
        </van-tabs>

        <div class="mt-6">
          <template v-if="tabActive === 'login'">
            <van-field
              v-model="loginForm.account"
              label="账号"
              placeholder="邮箱或手机号"
              :rules="[{ required: true }]"
            />
            <van-field
              v-model="loginForm.password"
              type="password"
              label="密码"
              placeholder="请输入密码"
              :rules="[{ required: true }]"
            />
            <van-button
              type="primary"
              block
              round
              :loading="loading"
              class="mt-6"
              color="#4f46e5"
              @click="handleLogin"
            >
              登录
            </van-button>
          </template>

          <template v-else>
            <van-field
              v-model="registerForm.nickname"
              label="昵称"
              placeholder="你的名字"
              :rules="[{ required: true }]"
            />
            <van-field
              v-model="registerForm.email"
              label="邮箱"
              placeholder="example@email.com"
              :rules="[{ required: true }]"
            />
            <van-field
              v-model="registerForm.phone"
              label="手机号"
              placeholder="选填"
            />
            <van-field
              v-model="registerForm.password"
              type="password"
              label="密码"
              placeholder="至少6位"
              :rules="[{ required: true }]"
            />
            <van-button
              type="primary"
              block
              round
              :loading="loading"
              class="mt-6"
              color="#4f46e5"
              @click="handleRegister"
            >
              注册
            </van-button>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { showToast } from 'vant'
import { useAuth } from '@/composables/useAuth'

const { login, register } = useAuth()
const tabActive = ref('login')
const loading = ref(false)

const loginForm = ref({ account: '', password: '' })
const registerForm = ref({ nickname: '', email: '', phone: '', password: '' })

async function handleLogin() {
  if (!loginForm.value.account || !loginForm.value.password) {
    showToast('请填写完整')
    return
  }
  loading.value = true
  try {
    await login(loginForm.value.account, loginForm.value.password)
  } catch {
    // error handled by interceptor
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  const f = registerForm.value
  if (!f.nickname || !f.email || !f.password) {
    showToast('请填写必填项')
    return
  }
  if (f.password.length < 6) {
    showToast('密码至少6位')
    return
  }
  loading.value = true
  try {
    await register(f.nickname, f.email, f.password, f.phone || undefined)
  } catch {
    // error handled by interceptor
  } finally {
    loading.value = false
  }
}
</script>
