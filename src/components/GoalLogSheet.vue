<template>
  <van-action-sheet v-model:show="visible" title="记录今天" @closed="$emit('update:show', false)">
    <div class="p-4">
      <div class="text-center mb-4">
        <span class="text-gray-400 text-sm">{{ goal?.title }}</span>
      </div>
      <van-field
        v-model="form.value"
        type="number"
        :label="`今日${goal?.direction === 'decrease' ? '数值' : '进展'}`"
        :placeholder="`输入数值 (${goal?.unit || ''})`"
        input-align="center"
        class="text-2xl"
      />
      <van-field
        v-model="form.note"
        type="textarea"
        label="备注"
        placeholder="今天的感受... (可选)"
        rows="2"
        autosize
      />
      <van-field
        v-model="form.plan_tomorrow"
        type="textarea"
        label="明日计划"
        placeholder="明天打算... (可选)"
        rows="2"
        autosize
      />
      <van-button
        type="primary"
        block
        round
        color="#4f46e5"
        class="mt-4"
        :loading="submitting"
        @click="submit"
      >
        保存
      </van-button>
    </div>
  </van-action-sheet>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { showToast } from 'vant'
import { addGoalLog } from '@/api/goal'

const props = defineProps<{
  show: boolean
  goal: any
}>()

const emit = defineEmits<{
  'update:show': [val: boolean]
  submitted: []
}>()

const visible = ref(false)
const submitting = ref(false)
const form = ref({ value: '', note: '', plan_tomorrow: '' })

watch(() => props.show, (v) => { visible.value = v })

async function submit() {
  const val = parseFloat(form.value.value)
  if (isNaN(val)) { showToast('请输入有效数值'); return }
  submitting.value = true
  try {
    await addGoalLog(props.goal.id, {
      value: val,
      note: form.value.note,
      plan_tomorrow: form.value.plan_tomorrow,
    })
    showToast('记录成功')
    form.value = { value: '', note: '', plan_tomorrow: '' }
    emit('update:show', false)
    emit('submitted')
  } finally {
    submitting.value = false
  }
}
</script>
