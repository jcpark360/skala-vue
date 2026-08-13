<script setup>
import { computed } from 'vue'
import { ArrowRight, Location } from '@element-plus/icons-vue'
import { useConfigStore } from '../../stores/configStore'

// 1. 상위로부터 단방향 주입받을 객체 데이터 규격 검수 (매크로)
const props = defineProps({ // ⚠️ const props = 를 반드시 붙일 것
  cityItem: { type: Object, required: true },
})

defineEmits(['select-card', 'click-detail'])

const configStore = useConfigStore()

// [핵심 미션] 스토어의 상태값이 'fahrenheit'일 때만 화씨 공식 적용 연산
const displayTemp = computed(() => {
  const rawTemp = props.cityItem.temp // 기본 원본 데이터는 섭씨 숫자
  if (configStore.unit === 'fahrenheit') {
    return Math.round(((rawTemp * 9) / 5 + 32) * 10) / 10 // 화씨 변환 연산
  }
  return Math.round(rawTemp * 10) / 10 // 'celsius'일 때는 원본 그대로 반환
})

const statusType = computed(() => {
  const status = props.cityItem.status
  if (status.includes('비') || status.includes('뇌우')) return 'danger'
  if (status.includes('눈')) return 'info'
  if (status.includes('구름') || status.includes('흐림')) return 'warning'
  return 'success'
})

const weatherTheme = computed(() => {
  const status = props.cityItem.status
  if (status.includes('비') || status.includes('뇌우')) return 'rainy'
  if (status.includes('눈')) return 'snowy'
  if (status.includes('구름') || status.includes('흐림')) return 'cloudy'
  return 'sunny'
})

const weatherEmoji = computed(() => {
  const icons = { rainy: '🌧️', snowy: '❄️', cloudy: '☁️', sunny: '☀️' }
  return icons[weatherTheme.value]
})
</script>

<template>
  <el-card
    :class="['weather-card', `weather-card--${weatherTheme}`]"
    shadow="never"
    @click="$emit('select-card', `${cityItem.name} (${cityItem.status}) 선택됨`)"
  >
    <div class="weather-glow" aria-hidden="true"></div>
    <div class="card-content">
      <div class="weather-card-topline">
        <span class="city-name">
          <el-icon><Location /></el-icon>
          {{ cityItem.name }}
        </span>
        <el-tag :type="statusType" effect="light" round>{{ cityItem.status }}</el-tag>
      </div>

      <div class="weather-card-main">
        <div>
          <strong class="card-temperature">{{ displayTemp }}°</strong>
          <p class="temperature-unit">{{ configStore.unit === 'celsius' ? '섭씨' : '화씨' }}</p>
        </div>
        <span class="weather-emoji" aria-hidden="true">{{ weatherEmoji }}</span>
      </div>

      <div class="weather-card-footer">
        <span class="humidity-label">습도 {{ cityItem.humidity }}%</span>
        <el-button type="primary" text @click.stop="$emit('click-detail', cityItem.id)">
          자세히 보기
          <el-icon class="el-icon--right"><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.weather-card {
  border: 1px solid var(--weather-border);
  border-radius: 24px;
  color: var(--weather-text);
  cursor: pointer;
  min-height: 220px;
  overflow: hidden;
  position: relative;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.weather-card:hover {
  box-shadow: 0 18px 40px rgba(31, 65, 120, 0.16);
  transform: translateY(-5px);
}
.weather-card :deep(.el-card__body) {
  height: 100%;
  overflow: hidden;
  padding: 22px;
  position: relative;
  z-index: 1;
}
.card-content {
  display: flex;
  flex-direction: column;
  gap: 19px;
}
.weather-card-topline,
.weather-card-main,
.weather-card-footer,
.city-name {
  align-items: center;
  display: flex;
  justify-content: space-between;
}
.city-name {
  gap: 6px;
  font-size: 17px;
  font-weight: 700;
}
.weather-card-main {
  min-height: 82px;
}
.card-temperature {
  font-size: clamp(44px, 6vw, 62px);
  font-weight: 700;
  letter-spacing: -4px;
  line-height: 0.95;
}
.temperature-unit,
.humidity-label {
  color: var(--weather-text-muted);
  font-size: 13px;
  margin: 6px 0 0;
}
.weather-emoji {
  filter: drop-shadow(0 12px 14px rgba(40, 77, 120, 0.16));
  font-size: 64px;
  line-height: 1;
}
.weather-glow {
  border-radius: 50%;
  height: 160px;
  opacity: 0.32;
  position: absolute;
  right: -50px;
  top: -54px;
  width: 160px;
}
.weather-card--sunny {
  background: var(--weather-card-sunny);
}
.weather-card--sunny .weather-glow {
  background: #ffcc55;
}
.weather-card--cloudy {
  background: var(--weather-card-cloudy);
}
.weather-card--cloudy .weather-glow {
  background: #83aef0;
}
.weather-card--rainy {
  background: var(--weather-card-rainy);
}
.weather-card--rainy .weather-glow {
  background: #4b9eea;
}
.weather-card--snowy {
  background: var(--weather-card-snowy);
}
.weather-card--snowy .weather-glow {
  background: #8ad4ee;
}
</style>
