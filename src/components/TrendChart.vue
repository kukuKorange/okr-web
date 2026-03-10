<template>
  <div ref="chartRef" class="w-full" :style="{ height: height + 'px' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, MarkLineComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([LineChart, GridComponent, TooltipComponent, MarkLineComponent, CanvasRenderer])

const props = withDefaults(defineProps<{
  logs: any[]
  target?: number
  height?: number
}>(), {
  height: 200,
})

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

onMounted(() => {
  if (chartRef.value) {
    chart = echarts.init(chartRef.value)
    renderChart()
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  chart?.dispose()
  window.removeEventListener('resize', handleResize)
})

watch(() => props.logs, renderChart, { deep: true })

function handleResize() {
  chart?.resize()
}

function renderChart() {
  if (!chart || !props.logs.length) return

  const dates = props.logs.map((l: any) => l.log_date?.slice(5, 10) || '')
  const values = props.logs.map((l: any) => l.value)

  const option: any = {
    grid: { left: 40, right: 16, top: 20, bottom: 24 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: { fontSize: 10, color: '#9ca3af' },
      axisLine: { lineStyle: { color: '#e5e7eb' } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { fontSize: 10, color: '#9ca3af' },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
    },
    series: [{
      type: 'line',
      data: values,
      smooth: true,
      lineStyle: { color: '#4f46e5', width: 2 },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: 'rgba(79,70,229,0.2)' },
        { offset: 1, color: 'rgba(79,70,229,0.02)' },
      ]) },
      itemStyle: { color: '#4f46e5' },
      markLine: props.target ? {
        silent: true,
        data: [{ yAxis: props.target, label: { formatter: '目标', fontSize: 10 }, lineStyle: { color: '#ef4444', type: 'dashed' } }],
      } : undefined,
    }],
  }

  chart.setOption(option)
}
</script>
