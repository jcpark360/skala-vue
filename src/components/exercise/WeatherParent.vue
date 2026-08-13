<script setup>
import { computed, ref, watch, watchEffect } from 'vue'
import BaseDashboardCard from './BaseDashboardCard.vue'
import SearchBar from './SearchBar.vue'
import WeatherCard from './WeatherCard.vue'

const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음', humidity: 55 },
  { id: 'city_02', name: '수원', temp: 24, status: '비', humidity: 78 },
  { id: 'city_03', name: '부산', temp: 26, status: '구름', humidity: 70 },
  { id: 'city_04', name: '울산', temp: 25, status: '맑음', humidity: 62 },
  { id: 'city_05', name: '용인', temp: 23, status: '구름', humidity: 65 },
])

const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')
const supportedCityNames = computed(() => weatherList.value.map((item) => item.name))

const filteredWeatherList = computed(() => {
  const query = searchQuery.value.trim()
  if (!query) return weatherList.value
  return weatherList.value.filter((item) => item.name.includes(query))
})

watch(selectedCityInfo, (newInfo) => {
  console.log(`[watch 감지] 상태 바 문구가 업데이트되었습니다 -> "${newInfo}"`)
})

watchEffect(() => {
  console.log(`[watchEffect 자동 호출] 현재 검색어: '${searchQuery.value}'`)
})

const showDetail = (cityId) => {
  const city = weatherList.value.find((item) => item.id === cityId)
  if (city) window.alert(`${city.name}은 현재 ${city.temp}°C이고 [${city.status}] 상태입니다.`)
}
</script>

<template>
  <div class="component-dashboard">
    <BaseDashboardCard>
      <SearchBar
        :current-query="searchQuery"
        :supported-cities="supportedCityNames"
        @update-query="searchQuery = $event"
      />
    </BaseDashboardCard>

    <BaseDashboardCard>
      <div class="component-list-heading">
        <div>
          <span>COMPONENT WEATHER</span>
          <h3>지역별 날씨 현황</h3>
        </div>
        <small>{{ filteredWeatherList.length }}개 도시</small>
      </div>

      <div v-if="filteredWeatherList.length" class="component-weather-grid">
        <WeatherCard
          v-for="item in filteredWeatherList"
          :key="item.id"
          :city-item="item"
          @select-card="selectedCityInfo = $event"
          @click-detail="showDetail"
        />
      </div>
      <p v-else class="component-empty">검색 결과와 일치하는 도시가 없습니다.</p>
    </BaseDashboardCard>

    <div class="status-bar">{{ selectedCityInfo }}</div>
  </div>
</template>

<style scoped>
.component-dashboard {
  display: grid;
  gap: 18px;
}
.component-dashboard :deep(.el-card__body) {
  padding: 22px;
}
.component-list-heading {
  align-items: end;
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
.component-list-heading span {
  color: var(--weather-primary);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.15em;
}
.component-list-heading h3 {
  color: var(--weather-text);
  margin: 4px 0 0;
}
.component-list-heading small,
.component-empty {
  color: var(--weather-text-muted);
}
.component-weather-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.component-empty {
  margin: 0;
  padding: 30px;
  text-align: center;
}
@media (max-width: 800px) {
  .component-weather-grid {
    grid-template-columns: 1fr;
  }
}
</style>
