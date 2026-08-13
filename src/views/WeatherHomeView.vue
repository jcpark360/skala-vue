<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'

import BaseDashboardCard from '../components/exercise/BaseDashboardCard.vue'
import SearchBar from '../components/exercise/SearchBar.vue'
import WeatherCard from '../components/exercise/WeatherCard.vue'
import { CITY_MAPPING, fetchCurrentWeatherList, getWeatherErrorMessage } from '@/services/weatherApi'

const router = useRouter()
const route = useRoute()

// 실제 API 응답으로 채워질 날씨 목록과 로딩 상태
const weatherList = ref([])
const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')
const isLoading = ref(false)
const errorMessage = ref('')
const lastUpdated = ref('')
const supportedCityNames = Object.values(CITY_MAPPING).map((city) => city.korean)

const todayLabel = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
}).format(new Date())

const heroTheme = computed(() => {
  const status = weatherList.value[0]?.status ?? ''
  if (status.includes('비') || status.includes('뇌우')) return 'rainy'
  if (status.includes('눈')) return 'snowy'
  if (status.includes('구름') || status.includes('흐림')) return 'cloudy'
  return 'sunny'
})

const heroEmoji = computed(() => ({
  rainy: '🌧️',
  snowy: '❄️',
  cloudy: '☁️',
  sunny: '☀️',
})[heroTheme.value])

// 지원 도시의 실시간 날씨를 동시에 요청한 뒤 카드 규격으로 매핑
const fetchRealTimeWeather = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    weatherList.value = await fetchCurrentWeatherList()
    lastUpdated.value = new Intl.DateTimeFormat('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date())
    console.log('[API 통신 완료] 실시간 기상 장부 동기화:', weatherList.value)
    ElMessage.success({ message: '실시간 날씨를 불러왔습니다.', duration: 1500 })
  } catch (error) {
    weatherList.value = []
    errorMessage.value = getWeatherErrorMessage(error)
    console.error('날씨 API 연동 실패:', errorMessage.value)
    ElMessage.error(errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

// 초기 마운트 시 주소창의 쿼리(?search=) 스트링 읽어서 상태 복원
onMounted(() => {
  if (route.query.search) {
    searchQuery.value = route.query.search
  }

  fetchRealTimeWeather()
})
// 타이핑될 때마다 주소창의 쿼리 스트링 값을 실시간 푸시 개편
watch(searchQuery, (newQuery) => {
  router.push({
    path: route.path,
    query: { search: newQuery || undefined }
  })
})

// 어제와 동일한 연산기
const filteredWeatherList = computed(() => { 
  const query = searchQuery.value.trim()
  if (!query) return weatherList.value
  return weatherList.value.filter((item) => item.name.includes(query))
})

// 자식 카드 컴포넌트의 상세보기 신호를 받으면 해당 ID 주소로 라우터 점프 실행
const handleDetailJump = (id) => {
  router.push(`/weather/${id}`)
}
</script>

<template>
  <div class="weather-home">
    <section :class="['weather-hero', `weather-hero--${heroTheme}`]">
      <div class="hero-orb hero-orb--one" aria-hidden="true"></div>
      <div class="hero-orb hero-orb--two" aria-hidden="true"></div>
      <div class="hero-copy">
        <span class="hero-kicker">LIVE WEATHER</span>
        <h2>오늘의 하늘을<br />한눈에 만나보세요.</h2>
        <p>{{ todayLabel }}</p>
        <div class="hero-metrics">
          <span><strong>{{ weatherList.length || supportedCityNames.length }}</strong>개 도시</span>
          <span><strong>실시간</strong> 관측</span>
          <span v-if="lastUpdated"><strong>{{ lastUpdated }}</strong> 갱신</span>
        </div>
      </div>
      <div class="hero-weather-art" aria-hidden="true">
        <span>{{ heroEmoji }}</span>
        <i></i><i></i><i></i>
      </div>
    </section>

    <BaseDashboardCard class="search-panel">
      <SearchBar
        :current-query="searchQuery"
        :supported-cities="supportedCityNames"
        @update-query="(val) => searchQuery = val"
      />
    </BaseDashboardCard>

    <section class="city-section">
      <div class="section-heading">
        <div>
          <span class="section-kicker">CURRENT CONDITIONS</span>
          <h3>지역별 날씨</h3>
          <p>OpenWeatherMap에서 방금 도착한 관측 데이터입니다.</p>
        </div>
        <el-button
          :icon="Refresh"
          :loading="isLoading"
          class="refresh-button"
          round
          @click="fetchRealTimeWeather"
        >
          새로고침
        </el-button>
      </div>

      <div v-if="isLoading" class="weather-card-grid" aria-label="날씨 정보를 불러오는 중">
        <el-card
          v-for="index in supportedCityNames.length"
          :key="index"
          class="weather-skeleton"
          shadow="never"
        >
          <el-skeleton animated :rows="3" />
        </el-card>
      </div>

      <div v-else-if="errorMessage" class="error-state">
        <el-alert :title="errorMessage" type="error" show-icon :closable="false" />
        <el-button type="danger" plain @click="fetchRealTimeWeather">다시 시도</el-button>
      </div>

      <el-empty
        v-else-if="filteredWeatherList.length === 0"
        :image-size="100"
        description="검색 결과와 일치하는 도시가 없습니다."
      />

      <template v-else>
        <div class="weather-card-grid">
          <WeatherCard
            v-for="item in filteredWeatherList"
            :key="item.id"
            :city-item="item"
            @select-card="(msg) => selectedCityInfo = msg"
            @click-detail="handleDetailJump(item.id)"
          />
        </div>
      </template>
    </section>

    <div class="selection-hint">
      <span aria-hidden="true">↗</span>
      {{ selectedCityInfo }}
    </div>
  </div>
</template>

<style scoped>
.weather-home {
  display: grid;
  gap: 30px;
}
.weather-hero {
  background: linear-gradient(135deg, #5b8def, #8b6fe8);
  border-radius: 30px;
  color: #fff;
  min-height: 330px;
  overflow: hidden;
  padding: clamp(30px, 6vw, 54px);
  position: relative;
}
.weather-hero--sunny {
  background: linear-gradient(135deg, #ff9a56, #ffca65 54%, #6aaef6);
}
.weather-hero--cloudy {
  background: linear-gradient(135deg, #486caa, #729dd9 52%, #a2b9e0);
}
.weather-hero--rainy {
  background: linear-gradient(135deg, #284c78, #477ca9 55%, #65a3c7);
}
.weather-hero--snowy {
  background: linear-gradient(135deg, #6495b5, #9ecce0 55%, #d9eff7);
}
.hero-copy {
  position: relative;
  z-index: 2;
}
.hero-kicker,
.section-kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.18em;
}
.hero-kicker {
  color: rgba(255, 255, 255, 0.82);
}
.hero-copy h2 {
  color: #fff;
  font-size: clamp(38px, 7vw, 60px);
  font-weight: 750;
  letter-spacing: -0.045em;
  line-height: 1.06;
  margin: 12px 0 18px;
}
.hero-copy > p {
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}
.hero-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
}
.hero-metrics span {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  padding: 7px 13px;
}
.hero-weather-art {
  align-items: center;
  display: flex;
  height: 260px;
  justify-content: center;
  position: absolute;
  right: 4%;
  top: 34px;
  width: 280px;
  z-index: 1;
}
.hero-weather-art span {
  filter: drop-shadow(0 24px 28px rgba(18, 42, 79, 0.28));
  font-size: 150px;
}
.hero-weather-art i {
  animation: weather-float 4s ease-in-out infinite;
  background: rgba(255, 255, 255, 0.65);
  border-radius: 50%;
  height: 8px;
  position: absolute;
  width: 8px;
}
.hero-weather-art i:nth-child(2) { right: 34px; top: 30px; }
.hero-weather-art i:nth-child(3) { animation-delay: -1s; left: 26px; top: 70px; }
.hero-weather-art i:nth-child(4) { animation-delay: -2s; bottom: 40px; right: 10px; }
.hero-orb {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 50%;
  position: absolute;
}
.hero-orb--one { height: 270px; right: -60px; top: -110px; width: 270px; }
.hero-orb--two { bottom: -130px; height: 240px; left: 38%; width: 240px; }
@keyframes weather-float {
  50% { transform: translateY(-12px); }
}
.search-panel {
  border: 0;
  border-radius: 22px;
  box-shadow: var(--weather-shadow);
  margin: -54px 28px 0;
  position: relative;
  z-index: 3;
}
.city-section {
  padding: 0 2px;
}
.section-heading {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}
.section-heading h3 {
  color: var(--weather-text);
  font-size: 28px;
  margin: 3px 0 4px;
}
.section-heading p {
  color: var(--weather-text-muted);
  margin: 0;
}
.section-kicker {
  color: var(--weather-primary);
}
.refresh-button {
  background: var(--weather-surface);
  border-color: var(--weather-border);
  color: var(--weather-text);
}
.weather-card-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.weather-skeleton {
  border-radius: 24px;
  min-height: 220px;
}
.error-state {
  display: grid;
  gap: 14px;
  justify-items: center;
  padding: 10px 0;
}
.selection-hint {
  align-items: center;
  background: var(--weather-surface-soft);
  border: 1px solid var(--weather-border);
  border-radius: 16px;
  color: var(--weather-text-muted);
  display: flex;
  font-size: 13px;
  gap: 10px;
  padding: 13px 16px;
}
.selection-hint span {
  color: var(--weather-primary);
  font-size: 18px;
}
@media (max-width: 760px) {
  .weather-hero {
    min-height: 390px;
  }
  .hero-copy h2 {
    max-width: 270px;
  }
  .hero-weather-art {
    bottom: 2px;
    height: 155px;
    right: 12px;
    top: auto;
    width: 165px;
  }
  .hero-weather-art span {
    font-size: 92px;
  }
  .search-panel {
    margin: -48px 14px 0;
  }
  .section-heading {
    align-items: flex-start;
    gap: 14px;
  }
  .section-heading p {
    display: none;
  }
  .weather-card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
