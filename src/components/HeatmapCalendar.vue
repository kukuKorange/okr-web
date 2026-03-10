<template>
  <div ref="chartRef" class="w-full" :style="{ height: height + 'px' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts/core'
import { HeatmapChart } from 'echarts/charts'
import { CalendarComponent, TooltipComponent, VisualMapComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([HeatmapChart, CalendarComponent, TooltipComponent, VisualMapComponent, CanvasRenderer])

const props = withDefaults(defineProps<{
  data: Array<{ date: string; note?: string }>
  height?: number
}>(), {
  height: 180,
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

watch(() => props.data, renderChart, { deep: true })

function handleResize() {
  chart?.resize()
}

function renderChart() {
  if (!chart) return

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const startDate = new Date(year, month, 1)
  const endDate = new Date(year, month + 1, 0)

  const heatData = props.data.map((d) => [d.date, 1])

  const option: any = {
    tooltip: {
      formatter: (params: any) => params.data ? `${params.data[0]}: 已打卡` : '',
    },
    visualMap: {
      show: false,
      min: 0,
      max: 1,
      inRange: { color: ['#ebedf0', '#4f46e5'] },
    },
    calendar: {
      range: [startDate.toISOString().slice(0, 10), endDate.toISOString().slice(0, 10)],
      cellSize: ['auto', 20],
      top: 30,
      left: 30,
      right: 10,
      orient: 'horizontal',
      dayLabel: { nameMap: 'ZH', fontSize: 10 },
      monthLabel: { nameMap: 'ZH', fontSize: 12 },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      itemStyle: { borderWidth: 2, borderColor: '#fff' },
    },
    series: [{
      type: 'heatmap',
      coordinateSystem: 'calendar',
      data: heatData,
    }],
  }

  chart.setOption(option)
}
</script>
