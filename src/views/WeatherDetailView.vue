<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfigStore } from '@/stores/configStore'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Refresh } from '@element-plus/icons-vue'
import ForecastList from '@/components/exercise/ForecastList.vue'
import AirQualityPanel from '@/components/exercise/AirQualityPanel.vue'
import {
  fetchCurrentWeather,
  fetchForecast,
  getCityById,
  getWeatherErrorMessage,
} from '@/services/weatherApi'
import { fetchAirQuality } from '@/services/airQualityApi'

const route = useRoute()
const router = useRouter()
const configStore = useConfigStore()

const cityData = ref(null)
const forecastItems = ref([])
const airQuality = ref(null)
const isLoading = ref(false)
const errorMessage = ref('')
const extensionWarnings = ref([])

const formatCityTime = (unixTime, timezoneOffset) => {
  const date = new Date((unixTime + timezoneOffset) * 1000)
  return new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(date)
}

const loadDetailWeather = async () => {
  const id = route.params.cityId
  const targetCity = getCityById(id)

  cityData.value = null
  forecastItems.value = []
  airQuality.value = null
  errorMessage.value = ''
  extensionWarnings.value = []

  if (!targetCity) {
    errorMessage.value = '지원하지 않는 도시 주소입니다.'
    return
  }

  isLoading.value = true

  try {
    const raw = await fetchCurrentWeather(targetCity.english)

    cityData.value = {
      name: targetCity.detailName,
      temp: raw.main.temp,
      status: raw.weather[0].description,
      iconUrl: `https://openweathermap.org/img/wn/${raw.weather[0].icon}@4x.png`,
      humidity: raw.main.humidity,
      wind: raw.wind.speed,
      feelsLike: raw.main.feels_like,
      pressure: raw.main.pressure,
      visibility: Math.round((raw.visibility / 1000) * 10) / 10,
      sunrise: formatCityTime(raw.sys.sunrise, raw.timezone),
      sunset: formatCityTime(raw.sys.sunset, raw.timezone),
    }

    const { lat, lon } = raw.coord
    const [forecastResult, airQualityResult] = await Promise.allSettled([
      fetchForecast(lat, lon),
      fetchAirQuality(lat, lon),
    ])

    if (forecastResult.status === 'fulfilled') {
      forecastItems.value = forecastResult.value
    } else {
      extensionWarnings.value.push('24시간 예보를 불러오지 못했습니다.')
    }

    if (airQualityResult.status === 'fulfilled') {
      airQuality.value = airQualityResult.value
    } else {
      extensionWarnings.value.push('대기질 정보를 불러오지 못했습니다.')
    }

    ElMessage.success({ message: '상세 기상정보를 불러왔습니다.', duration: 1500 })
  } catch (error) {
    errorMessage.value = getWeatherErrorMessage(error)
    console.error('상세 정보 로딩 실패:', errorMessage.value)
    ElMessage.error(errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

onMounted(loadDetailWeather)

const displayTemp = computed(() => {
  if (!cityData.value) return 0 // 아직 못 불러왔을 때 대비
  const rawTemp = cityData.value.temp // 원본 섭씨 온도
  if (configStore.unit === 'fahrenheit') {
    return Math.round(((rawTemp * 9) / 5 + 32) * 10) / 10 // 화씨 공식 적용
  }
  return Math.round(rawTemp * 10) / 10 // celsius 상태일 땐 원본 반환
})

const displayFeelsLike = computed(() => {
  if (!cityData.value) return 0
  const temp = cityData.value.feelsLike
  return configStore.unit === 'fahrenheit'
    ? Math.round(((temp * 9) / 5 + 32) * 10) / 10
    : Math.round(temp * 10) / 10
})

const weatherTheme = computed(() => {
  const status = cityData.value?.status ?? ''
  if (status.includes('비') || status.includes('뇌우')) return 'rainy'
  if (status.includes('눈')) return 'snowy'
  if (status.includes('구름') || status.includes('흐림')) return 'cloudy'
  return 'sunny'
})
</script>

<template>
  <div class="detail-container">
    <el-page-header :icon="ArrowLeft" title="대시보드" @back="router.push('/')">
      <template #content>
        <span class="detail-page-title">상세 기상 정보</span>
      </template>
      <template #extra>
        <el-button :icon="Refresh" :loading="isLoading" round @click="loadDetailWeather">
          새로고침
        </el-button>
      </template>
    </el-page-header>

    <div v-if="isLoading" class="detail-loading" aria-label="상세 기상정보를 불러오는 중">
      <el-skeleton animated :rows="6" />
      <el-skeleton animated :rows="4" />
    </div>

    <el-result
      v-else-if="errorMessage"
      icon="error"
      title="상세 정보를 불러오지 못했습니다"
      :sub-title="errorMessage"
    >
      <template #extra>
        <el-space>
          <el-button type="primary" @click="loadDetailWeather">다시 시도</el-button>
          <el-button @click="router.push('/')">대시보드로 이동</el-button>
        </el-space>
      </template>
    </el-result>

    <template v-else-if="cityData">
      <el-alert
        v-for="warning in extensionWarnings"
        :key="warning"
        class="extension-warning"
        :title="warning"
        type="warning"
        show-icon
        :closable="false"
      />

      <section
        :class="['detail-weather-hero', `detail-weather-hero--${weatherTheme}`]"
        aria-labelledby="current-weather-title"
      >
        <div class="detail-hero-copy">
          <span class="detail-kicker">CURRENT WEATHER</span>
          <h2 id="current-weather-title">{{ cityData.name }}</h2>
          <el-tag class="status-tag" effect="dark" round>{{ cityData.status }}</el-tag>

          <div class="detail-temperature-row">
            <strong>{{ displayTemp }}°</strong>
            <div>
              <span>{{ configStore.unitSymbol }}</span>
              <small>체감 {{ displayFeelsLike }}{{ configStore.unitSymbol }}</small>
            </div>
          </div>

          <div class="detail-quick-stats">
            <span>💧 습도 <strong>{{ cityData.humidity }}%</strong></span>
            <span>💨 풍속 <strong>{{ cityData.wind }} m/s</strong></span>
            <span>👁️ 가시거리 <strong>{{ cityData.visibility }} km</strong></span>
          </div>
        </div>

        <div class="detail-weather-visual">
          <img :src="cityData.iconUrl" :alt="`${cityData.status} 날씨 아이콘`" />
        </div>
      </section>

      <section class="sun-cycle" aria-label="해 뜨고 지는 시간과 기압">
        <article>
          <span>🌅</span>
          <div><small>일출</small><strong>{{ cityData.sunrise }}</strong></div>
        </article>
        <article>
          <span>🌇</span>
          <div><small>일몰</small><strong>{{ cityData.sunset }}</strong></div>
        </article>
        <article>
          <span>🧭</span>
          <div><small>기압</small><strong>{{ cityData.pressure }} hPa</strong></div>
        </article>
      </section>

      <ForecastList v-if="forecastItems.length" :items="forecastItems" />
      <AirQualityPanel v-if="airQuality" :air-quality="airQuality" />

      <div class="detail-actions">
        <el-button :icon="ArrowLeft" round @click="router.push('/')">메인 대시보드로 돌아가기</el-button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.detail-container {
  display: grid;
  gap: 24px;
  padding-top: 6px;
}
.detail-container :deep(.el-page-header__header) {
  margin-bottom: 0;
}
.detail-page-title {
  font-weight: 700;
}
.detail-loading {
  display: grid;
  gap: 28px;
  padding: 28px 0 12px;
}
.detail-weather-hero {
  border-radius: 28px;
  color: #fff;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(220px, 0.75fr);
  min-height: 340px;
  overflow: hidden;
  padding: clamp(28px, 6vw, 52px);
  position: relative;
}
.detail-weather-hero--sunny {
  background: linear-gradient(135deg, #f38a55, #f8b95e 55%, #6ca7ed);
}
.detail-weather-hero--cloudy {
  background: linear-gradient(135deg, #415f93, #658fc9 55%, #93add2);
}
.detail-weather-hero--rainy {
  background: linear-gradient(135deg, #233e65, #3e6f9b 55%, #6197b7);
}
.detail-weather-hero--snowy {
  background: linear-gradient(135deg, #5786a6, #8dbcd1 55%, #d0e8f1);
}
.detail-hero-copy {
  position: relative;
  z-index: 2;
}
.detail-kicker {
  color: rgba(255, 255, 255, 0.72);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.17em;
}
.detail-hero-copy h2 {
  color: #fff;
  font-size: clamp(25px, 4vw, 38px);
  font-weight: 750;
  letter-spacing: -0.03em;
  margin: 7px 0 10px;
}
.status-tag {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.28);
}
.detail-temperature-row {
  align-items: flex-end;
  display: flex;
  gap: 14px;
  margin: 25px 0;
}
.detail-temperature-row > strong {
  font-size: clamp(68px, 11vw, 98px);
  font-weight: 700;
  letter-spacing: -7px;
  line-height: 0.82;
}
.detail-temperature-row > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.detail-temperature-row span {
  font-size: 22px;
  font-weight: 700;
}
.detail-temperature-row small,
.detail-quick-stats span {
  color: rgba(255, 255, 255, 0.78);
}
.detail-quick-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.detail-quick-stats span {
  background: rgba(255, 255, 255, 0.13);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  padding: 7px 11px;
}
.detail-weather-visual {
  align-items: center;
  display: flex;
  justify-content: center;
  position: relative;
  z-index: 1;
}
.detail-weather-visual::before {
  background: rgba(255, 255, 255, 0.14);
  border-radius: 50%;
  content: '';
  height: 250px;
  position: absolute;
  width: 250px;
}
.detail-weather-visual img {
  filter: drop-shadow(0 24px 24px rgba(18, 39, 67, 0.25));
  max-width: 230px;
  position: relative;
  width: 100%;
}
.sun-cycle {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.sun-cycle article {
  align-items: center;
  background: var(--weather-surface-soft);
  border: 1px solid var(--weather-border);
  border-radius: 18px;
  display: flex;
  gap: 13px;
  padding: 16px 18px;
}
.sun-cycle article > span {
  font-size: 27px;
}
.sun-cycle article div {
  display: flex;
  flex-direction: column;
}
.sun-cycle small {
  color: var(--weather-text-muted);
}
.section-heading {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 14px;
}
.section-heading h3 {
  margin: 0 0 4px;
}
.extension-warning {
  margin-top: 4px;
}
.detail-actions {
  margin-top: 24px;
  text-align: center;
}
@media (max-width: 700px) {
  .detail-container :deep(.el-page-header__content) {
    display: none;
  }
  .detail-weather-hero {
    grid-template-columns: 1fr;
    min-height: 520px;
  }
  .detail-weather-visual {
    bottom: -16px;
    height: 200px;
    position: absolute;
    right: 0;
    width: 210px;
  }
  .detail-weather-visual::before {
    height: 190px;
    width: 190px;
  }
  .detail-weather-visual img {
    max-width: 185px;
  }
  .detail-quick-stats {
    align-items: flex-start;
    flex-direction: column;
  }
  .sun-cycle {
    grid-template-columns: 1fr;
  }
}
</style>
