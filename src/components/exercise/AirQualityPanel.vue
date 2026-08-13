<script setup>
import { computed } from 'vue'

const props = defineProps({
  airQuality: {
    type: Object,
    required: true,
  },
})

const aqiStatus = computed(() => {
  const aqi = props.airQuality.aqi
  if (aqi <= 50) return { label: '좋음', type: 'success' }
  if (aqi <= 100) return { label: '보통', type: 'primary' }
  if (aqi <= 150) return { label: '민감군 주의', type: 'warning' }
  return { label: '나쁨', type: 'danger' }
})

const uvStatus = computed(() => {
  const uv = props.airQuality.uvIndex
  if (uv < 3) return { label: '낮음', type: 'success' }
  if (uv < 6) return { label: '보통', type: 'primary' }
  if (uv < 8) return { label: '높음', type: 'warning' }
  return { label: '매우 높음', type: 'danger' }
})

const aqiProgress = computed(() => Math.min(Math.round((props.airQuality.aqi / 200) * 100), 100))
</script>

<template>
  <section class="air-quality-section" aria-labelledby="air-quality-title">
    <div class="section-heading">
      <div>
        <h4 id="air-quality-title">대기질 정보</h4>
        <el-text type="info">Open-Meteo Air Quality API</el-text>
      </div>
      <el-tag :type="aqiStatus.type" effect="dark">{{ aqiStatus.label }}</el-tag>
    </div>

    <div class="air-quality-grid">
      <article class="air-metric air-metric--wide">
        <div>
          <span>통합 대기질 지수</span>
          <strong>{{ airQuality.aqi }}</strong>
        </div>
        <el-progress
          :percentage="aqiProgress"
          :show-text="false"
          :stroke-width="10"
          :status="aqiStatus.type === 'danger' ? 'exception' : undefined"
        />
        <small>US AQI 기준 · {{ aqiStatus.label }}</small>
      </article>

      <article class="air-metric">
        <span>미세먼지 PM10</span>
        <strong>{{ airQuality.pm10 }}</strong>
        <small>{{ airQuality.pm10Unit }}</small>
      </article>

      <article class="air-metric">
        <span>초미세먼지 PM2.5</span>
        <strong>{{ airQuality.pm25 }}</strong>
        <small>{{ airQuality.pm25Unit }}</small>
      </article>

      <article class="air-metric">
        <span>자외선 지수</span>
        <strong>{{ airQuality.uvIndex }}</strong>
        <el-tag :type="uvStatus.type" size="small" effect="light">{{ uvStatus.label }}</el-tag>
      </article>
    </div>
  </section>
</template>

<style scoped>
.air-quality-section {
  margin-top: 22px;
}
.section-heading {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}
.section-heading h4 {
  margin: 0 0 4px;
}
.air-quality-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.air-metric {
  background: var(--weather-surface-soft);
  border: 1px solid var(--weather-border);
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: 134px;
  padding: 18px;
}
.air-metric--wide {
  gap: 10px;
  grid-column: span 3;
  min-height: auto;
}
.air-metric--wide > div {
  align-items: center;
  display: flex;
  justify-content: space-between;
}
.air-metric span,
.air-metric small {
  color: var(--weather-text-muted);
}
.air-metric strong {
  color: var(--weather-text);
  font-size: 30px;
  font-weight: 750;
}
@media (max-width: 620px) {
  .air-quality-grid {
    grid-template-columns: 1fr;
  }
  .air-metric--wide {
    grid-column: span 1;
  }
}
</style>
