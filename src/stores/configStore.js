import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useConfigStore = defineStore('config', () => {
  // 1. state: 단위를 저장하는 변수 (초기값은 'celsius')
  // 값은 오직 'celsius' 또는 'fahrenheit' 두 가지만 가집니다.
  const unit = ref('celsius')
  const savedTheme = localStorage.getItem('weather-theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = ref(savedTheme ? savedTheme === 'dark' : prefersDark)

  document.documentElement.classList.toggle('dark', isDark.value)

  // 2. getters: 현재 단위 상태에 맞춰 화면에 뿌릴 기호(°C / °F)를 실시간 리턴
  const unitSymbol = computed(() => {
    return unit.value === 'celsius' ? '°C' : '°F'
  })

  // 3. actions: 버튼 클릭 시 'celsius'와 'fahrenheit'를 토글(스위칭)하는 함수
  function toggleUnit() {
    unit.value = unit.value === 'celsius' ? 'fahrenheit' : 'celsius'
  }

  function toggleTheme() {
    isDark.value = !isDark.value
    document.documentElement.classList.toggle('dark', isDark.value)
    localStorage.setItem('weather-theme', isDark.value ? 'dark' : 'light')
  }

  return {
    unit,
    unitSymbol,
    isDark,
    toggleUnit,
    toggleTheme,
  }
})
