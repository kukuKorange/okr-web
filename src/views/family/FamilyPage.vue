<template>
  <div class="page-container">
    <div class="px-4 pt-4">
      <h1 class="text-lg font-bold text-gray-800 dark:text-white mb-4">我的家庭</h1>

      <!-- Has Family -->
      <template v-if="familyStore.hasFamily">
        <div class="card mb-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="font-semibold text-gray-800 dark:text-white text-lg">{{ familyStore.family?.name }}</h2>
              <p class="text-xs text-gray-400 mt-1">邀请码：<span class="font-mono text-primary-500">{{ familyStore.family?.invite_code }}</span></p>
            </div>
            <van-button size="mini" plain @click="copyInviteCode">复制邀请码</van-button>
          </div>
        </div>

        <!-- Members -->
        <div class="card mb-4">
          <div class="section-title">家庭成员 ({{ familyStore.members.length }})</div>
          <div class="space-y-3">
            <div v-for="m in familyStore.members" :key="m.id" class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-600">
                {{ (m.user?.nickname || m.display_name || '?')[0] }}
              </div>
              <div class="flex-1">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-200">
                  {{ m.user?.nickname || m.display_name }}
                </span>
                <span v-if="m.role === 'admin'" class="text-xs text-primary-400 ml-1">管理员</span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- No Family -->
      <template v-else>
        <EmptyState
          icon="👨‍👩‍👧‍👦"
          title="还没有家庭"
          description="创建一个家庭或输入邀请码加入"
        >
          <div class="flex gap-3 mt-4">
            <van-button size="small" type="primary" round color="#4f46e5" @click="showCreateFamily = true">
              创建家庭
            </van-button>
            <van-button size="small" plain round @click="showJoinFamily = true">
              加入家庭
            </van-button>
          </div>
        </EmptyState>
      </template>
    </div>

    <!-- Create Family -->
    <van-dialog v-model:show="showCreateFamily" title="创建家庭" show-cancel-button @confirm="handleCreateFamily">
      <van-field v-model="familyName" label="家庭名称" placeholder="如：小李的家" class="mt-4" />
    </van-dialog>

    <!-- Join Family -->
    <van-dialog v-model:show="showJoinFamily" title="加入家庭" show-cancel-button @confirm="handleJoinFamily">
      <van-field v-model="joinCode" label="邀请码" placeholder="6位邀请码" maxlength="6" class="mt-4" />
    </van-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { useFamilyStore } from '@/stores/family'
import EmptyState from '@/components/EmptyState.vue'

const familyStore = useFamilyStore()
const showCreateFamily = ref(false)
const showJoinFamily = ref(false)
const familyName = ref('')
const joinCode = ref('')

onMounted(() => familyStore.fetchFamily())

async function handleCreateFamily() {
  if (!familyName.value) { showToast('请输入家庭名称'); return }
  try {
    await familyStore.createFamily(familyName.value)
    showToast('创建成功')
    familyName.value = ''
  } catch { /* handled */ }
}

async function handleJoinFamily() {
  if (!joinCode.value || joinCode.value.length !== 6) { showToast('请输入6位邀请码'); return }
  try {
    await familyStore.joinFamily(joinCode.value.toUpperCase())
    showToast('加入成功')
    joinCode.value = ''
  } catch { /* handled */ }
}

function copyInviteCode() {
  navigator.clipboard.writeText(familyStore.family?.invite_code || '')
  showToast('已复制')
}
</script>
