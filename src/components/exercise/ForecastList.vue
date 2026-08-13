<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore'
import ForecastTrendChart from './ForecastTrendChart.vue'

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
})

const configStore = useConfigStore()

const displayItems = computed(() =>
  props.items.map((item) => ({
    ...item,
    displayTemp:
      configStore.unit === 'fahrenheit'
        ? Math.round(((item.temp * 9) / 5 + 32) * 10) / 10
        : Math.round(item.temp * 10) / 10,
  })),
)
</script>

<template>
  <section class="forecast-section" aria-labelledby="forecast-title">
    <div class="section-heading">
      <div>
        <h4 id="forecast-title">앞으로 24시간 예보</h4>
        <el-text type="info">OpenWeatherMap 5일/3시간 예보</el-text>
      </div>
      <el-tag type="primary" effect="plain">3시간 간격</el-tag>
    </div>

    <ForecastTrendChart :items="items" />

    <el-scrollbar>
      <div class="forecast-list">
        <el-card v-for="item in displayItems" :key="item.id" class="forecast-card" shadow="hover">
          <el-text class="forecast-time" tag="strong">{{ item.dateTime }}</el-text>
          <img :src="item.iconUrl" :alt="`${item.status} 날씨 아이콘`" width="64" height="64" />
          <strong class="forecast-temp">{{ item.displayTemp }}{{ configStore.unitSymbol }}</strong>
          <el-text class="forecast-status" truncated>{{ item.status }}</el-text>
          <el-tag size="small" type="info" effect="plain">강수 {{ item.precipitation }}%</el-tag>
        </el-card>
      </div>
    </el-scrollbar>
  </section>
</template>

<style scoped>
.forecast-section {
  margin-top: 22px;
  min-width: 0;
  width: 100%;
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
.forecast-list {
  display: flex;
  gap: 12px;
  min-width: 100%;
  padding: 16px 0 12px;
  width: max-content;
}
.forecast-card {
  background: var(--weather-surface-soft);
  border-color: var(--weather-border);
  border-radius: 18px;
  flex: 0 0 142px;
  text-align: center;
}
.forecast-card :deep(.el-card__body) {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 14px 10px;
}
.forecast-time {
  font-size: 12px;
  white-space: nowrap;
}
.forecast-temp {
  color: var(--weather-primary);
  font-size: 18px;
}
.forecast-status {
  max-width: 120px;
}
</style>
