<template>
  <div class="page-container">
    <div class="px-4 pt-4">
      <h1 class="text-lg font-bold text-gray-800 dark:text-white mb-4">设置</h1>

      <!-- Profile Card -->
      <div class="card mb-4 flex items-center gap-4">
        <div class="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-2xl font-bold text-primary-600">
          {{ userStore.user?.nickname?.[0] || '?' }}
        </div>
        <div>
          <h2 class="font-semibold text-gray-800 dark:text-white">{{ userStore.user?.nickname }}</h2>
          <p class="text-sm text-gray-400">{{ userStore.user?.email }}</p>
        </div>
      </div>

      <!-- Settings Groups -->
      <van-cell-group inset class="mb-4">
        <van-cell title="编辑资料" is-link @click="showEditProfile = true" />
        <van-cell title="家庭管理" is-link to="/family" />
        <van-cell title="待办清单" is-link to="/todos" />
      </van-cell-group>

      <van-cell-group inset class="mb-4">
        <van-cell title="深色模式" center>
          <template #right-icon>
            <van-switch :model-value="appStore.darkMode" size="20" @update:model-value="appStore.toggleDark" />
          </template>
        </van-cell>
      </van-cell-group>

      <van-cell-group inset class="mb-4">
        <van-cell title="关于 GoalTrack" value="v0.1.0" />
      </van-cell-group>

      <van-button type="danger" plain block round class="mt-6" @click="handleLogout">
        退出登录
      </van-button>
    </div>

    <!-- Edit Profile -->
    <van-popup v-model:show="showEditProfile" position="bottom" round :style="{ maxHeight: '60vh' }">
      <div class="p-4">
        <h3 class="text-lg font-bold mb-4 text-center">编辑资料</h3>
        <van-field v-model="profileForm.nickname" label="昵称" placeholder="你的名字" />
        <van-field v-model="profileForm.phone" label="手机号" placeholder="选填" />
        <van-button type="primary" block round color="#4f46e5" class="mt-4" :loading="saving" @click="saveProfile">
          保存
        </van-button>
      </div>
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { useUserStore } from '@/stores/user'
import { useAppStore } from '@/stores/app'
import { useAuth } from '@/composables/useAuth'
import { updateProfile } from '@/api/auth'

const userStore = useUserStore()
const appStore = useAppStore()
const { logout } = useAuth()

const showEditProfile = ref(false)
const saving = ref(false)
const profileForm = ref({ nickname: '', phone: '' })

onMounted(async () => {
  if (!userStore.user) await userStore.fetchProfile()
  profileForm.value.nickname = userStore.user?.nickname || ''
  profileForm.value.phone = userStore.user?.phone || ''
})

async function saveProfile() {
  saving.value = true
  try {
    await updateProfile(profileForm.value)
    showToast('保存成功')
    showEditProfile.value = false
    userStore.fetchProfile()
  } finally {
    saving.value = false
  }
}

function handleLogout() {
  logout()
}
</script>
