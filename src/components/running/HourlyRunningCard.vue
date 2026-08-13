<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: { type: Object, required: true },
})

const tagType = computed(() => ({
  최적: 'success',
  좋음: 'success',
  보통: 'warning',
  주의: 'warning',
  위험: 'danger',
})[props.item.riskLevel] ?? 'info')

const weatherEmoji = computed(() => {
  if (!props.item.isDay) return '🌙'
  if (props.item.cloudCover >= 75) return '☁️'
  if (props.item.cloudCover >= 35) return '⛅'
  return '☀️'
})
</script>

<template>
  <article :class="['running-hour-card', { 'running-hour-card--blocked': item.blocked }]">
    <div class="hour-card-top">
      <div>
        <span>{{ item.dateLabel }}</span>
        <strong>{{ item.time }}</strong>
      </div>
      <span class="weather-symbol" aria-hidden="true">{{ weatherEmoji }}</span>
    </div>

    <div class="score-row">
      <strong>{{ item.safetyScore }}</strong>
      <span>안전점수</span>
      <el-tag :type="tagType" effect="dark" round>{{ item.riskLevel }}</el-tag>
    </div>

    <dl>
      <div><dt>기온</dt><dd>{{ item.temperature }}℃</dd></div>
      <div><dt>체감</dt><dd>{{ item.apparentTemperature }}℃</dd></div>
      <div><dt>습도</dt><dd>{{ item.humidity }}%</dd></div>
      <div><dt>구름</dt><dd>{{ item.cloudCover }}%</dd></div>
      <div class="uv-row"><dt>UV</dt><dd>{{ item.uvIndex }}</dd></div>
    </dl>

    <p>{{ item.reasons[0] }}</p>
    <small>운동 구간 {{ item.coveredTimes.join(' → ') }}</small>
  </article>
</template>

<style scoped>
.running-hour-card {
  background: var(--weather-surface);
  border: 1px solid var(--weather-border);
  border-radius: 20px;
  display: grid;
  flex: 0 0 230px;
  gap: 15px;
  overflow: hidden;
  padding: 18px;
  position: relative;
}
.running-hour-card::before {
  background: var(--weather-primary-soft);
  border-radius: 50%;
  content: '';
  height: 120px;
  position: absolute;
  right: -50px;
  top: -58px;
  width: 120px;
}
.running-hour-card--blocked {
  border-color: rgba(245, 108, 108, 0.55);
}
.hour-card-top,
.score-row,
dl > div {
  align-items: center;
  display: flex;
  justify-content: space-between;
}
.hour-card-top > div {
  display: grid;
}
.hour-card-top span:first-child {
  color: var(--weather-text-muted);
  font-size: 11px;
}
.hour-card-top strong {
  color: var(--weather-text);
  font-size: 24px;
}
.weather-symbol {
  font-size: 34px;
  position: relative;
}
.score-row {
  justify-content: flex-start;
  gap: 7px;
}
.score-row > strong {
  color: var(--weather-primary);
  font-size: 35px;
  line-height: 1;
}
.score-row > span {
  color: var(--weather-text-muted);
  font-size: 11px;
  margin-right: auto;
}
dl {
  display: grid;
  gap: 6px;
  margin: 0;
}
dl > div {
  border-bottom: 1px dashed var(--weather-border);
  padding-bottom: 5px;
}
dt {
  color: var(--weather-text-muted);
  font-size: 12px;
}
dd {
  color: var(--weather-text);
  font-weight: 700;
  margin: 0;
}
.uv-row dd {
  color: #e6a23c;
}
.running-hour-card p {
  color: var(--weather-text);
  font-size: 12px;
  margin: 0;
}
.running-hour-card small {
  color: var(--weather-text-muted);
}
</style>

