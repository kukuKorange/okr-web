<template>
  <van-overlay :show="show" @click="$emit('update:show', false)">
    <div class="flex items-center justify-center h-full" @click.stop>
      <div class="bg-white dark:bg-gray-800 rounded-2xl p-8 mx-8 text-center shadow-2xl transform animate-bounce-in">
        <div class="text-6xl mb-4">🎉</div>
        <h2 class="text-xl font-bold text-gray-800 dark:text-white mb-2">恭喜你！</h2>
        <p class="text-gray-500 dark:text-gray-400 mb-6">目标已完成，太棒了！继续保持！</p>
        <van-button type="primary" round color="#4f46e5" @click="$emit('update:show', false)">
          好的
        </van-button>
      </div>
    </div>
  </van-overlay>
</template>

<script setup lang="ts">
defineProps<{ show: boolean }>()
defineEmits<{ 'update:show': [val: boolean] }>()
</script>

<style scoped>
@keyframes bounceIn {
  0% { transform: scale(0.5); opacity: 0; }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); opacity: 1; }
}
.animate-bounce-in {
  animation: bounceIn 0.5s ease-out;
}
</style>
