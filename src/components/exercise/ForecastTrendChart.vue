<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore'

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
})

const configStore = useConfigStore()
const chartWidth = 720
const chartHeight = 230
const horizontalPadding = 52
const topPadding = 34
const bottomPadding = 50

const chartItems = computed(() =>
  props.items.map((item) => ({
    ...item,
    displayTemp:
      configStore.unit === 'fahrenheit'
        ? Math.round(((item.temp * 9) / 5 + 32) * 10) / 10
        : Math.round(item.temp * 10) / 10,
    shortTime: item.dateTime.match(/\d{2}:\d{2}/)?.[0] ?? item.dateTime,
  })),
)

const chartPoints = computed(() => {
  if (!chartItems.value.length) return []

  const temperatures = chartItems.value.map((item) => item.displayTemp)
  const min = Math.min(...temperatures)
  const max = Math.max(...temperatures)
  const range = Math.max(max - min, 1)
  const usableWidth = chartWidth - horizontalPadding * 2
  const usableHeight = chartHeight - topPadding - bottomPadding

  return chartItems.value.map((item, index) => ({
    ...item,
    x: horizontalPadding + (usableWidth * index) / Math.max(chartItems.value.length - 1, 1),
    y: topPadding + ((max - item.displayTemp) / range) * usableHeight,
  }))
})

const linePoints = computed(() => chartPoints.value.map((point) => `${point.x},${point.y}`).join(' '))
const areaPoints = computed(() => {
  if (!chartPoints.value.length) return ''
  const first = chartPoints.value[0]
  const last = chartPoints.value.at(-1)
  const baseline = chartHeight - bottomPadding
  return `${first.x},${baseline} ${linePoints.value} ${last.x},${baseline}`
})
</script>

<template>
  <div class="forecast-chart" aria-label="24시간 기온 변화 그래프">
    <svg :viewBox="`0 0 ${chartWidth} ${chartHeight}`" role="img">
      <title>앞으로 24시간 기온 변화</title>
      <defs>
        <linearGradient id="forecastArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5b8def" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#5b8def" stop-opacity="0" />
        </linearGradient>
      </defs>

      <line
        v-for="index in 3"
        :key="index"
        class="chart-grid-line"
        :x1="horizontalPadding"
        :x2="chartWidth - horizontalPadding"
        :y1="topPadding + ((chartHeight - topPadding - bottomPadding) * (index - 1)) / 2"
        :y2="topPadding + ((chartHeight - topPadding - bottomPadding) * (index - 1)) / 2"
      />

      <polygon :points="areaPoints" fill="url(#forecastArea)" />
      <polyline class="temperature-line" :points="linePoints" />

      <g v-for="point in chartPoints" :key="point.id">
        <circle class="temperature-dot-halo" :cx="point.x" :cy="point.y" r="8" />
        <circle class="temperature-dot" :cx="point.x" :cy="point.y" r="4" />
        <text class="temperature-label" :x="point.x" :y="point.y - 14" text-anchor="middle">
          {{ point.displayTemp }}°
        </text>
        <text class="time-label" :x="point.x" :y="chartHeight - 17" text-anchor="middle">
          {{ point.shortTime }}
        </text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.forecast-chart {
  background: var(--weather-surface-soft);
  border: 1px solid var(--weather-border);
  border-radius: 20px;
  overflow-x: auto;
  padding: 10px 4px 0;
}
.forecast-chart svg {
  display: block;
  min-width: 620px;
  width: 100%;
}
.chart-grid-line {
  stroke: var(--weather-border);
  stroke-dasharray: 4 7;
  stroke-width: 1;
}
.temperature-line {
  fill: none;
  stroke: var(--weather-primary);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 4;
}
.temperature-dot-halo {
  fill: var(--weather-primary-soft);
}
.temperature-dot {
  fill: var(--weather-primary);
  stroke: var(--weather-surface);
  stroke-width: 2;
}
.temperature-label {
  fill: var(--weather-text);
  font-size: 13px;
  font-weight: 700;
}
.time-label {
  fill: var(--weather-text-muted);
  font-size: 11px;
}
</style>
