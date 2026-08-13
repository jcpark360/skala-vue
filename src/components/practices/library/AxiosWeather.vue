<script setup>
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { fetchCurrentWeather, getWeatherErrorMessage } from '@/services/weatherApi'

const cityName = ref('Seoul')
const weather = ref(null)
const isLoading = ref(false)
const errorMessage = ref('')

const fetchWeather = async () => {
  const query = cityName.value.trim()
  if (!query) {
    errorMessage.value = '조회할 도시 이름을 입력해 주세요.'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const data = await fetchCurrentWeather(query)
    weather.value = {
      name: data.name,
      temperature: Math.round(data.main.temp * 10) / 10,
      feelsLike: Math.round(data.main.feels_like * 10) / 10,
      humidity: data.main.humidity,
      status: data.weather[0].description,
      iconUrl: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
    }
  } catch (error) {
    weather.value = null
    errorMessage.value = getWeatherErrorMessage(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <section class="challenge-panel">
    <div class="challenge-heading">
      <div>
        <span class="challenge-kicker">PAGE 211 · AXIOS WEATHER</span>
        <h3>OpenWeatherMap 현재 날씨 조회</h3>
      </div>
      <el-tag type="primary" effect="light">GET</el-tag>
    </div>

    <div class="weather-search-row">
      <el-input
        v-model="cityName"
        placeholder="영문 도시명 입력 (예: Seoul)"
        clearable
        @keyup.enter="fetchWeather"
      >
        <template #prefix
          ><el-icon><Search /></el-icon
        ></template>
      </el-input>
      <el-button type="primary" :loading="isLoading" @click="fetchWeather">날씨 조회</el-button>
    </div>

    <el-alert v-if="errorMessage" :title="errorMessage" type="error" :closable="false" show-icon />

    <div v-else-if="weather" class="weather-result">
      <img :src="weather.iconUrl" :alt="`${weather.status} 아이콘`" />
      <div>
        <small>{{ weather.name }}</small>
        <strong>{{ weather.temperature }}°C</strong>
        <p>{{ weather.status }} · 체감 {{ weather.feelsLike }}°C · 습도 {{ weather.humidity }}%</p>
      </div>
    </div>

    <el-empty v-else description="도시를 입력하고 실제 날씨를 조회해 보세요." :image-size="72" />
  </section>
</template>
