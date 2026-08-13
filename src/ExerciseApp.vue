<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WeatherMockup from './components/exercise/WeatherMockup.vue'
import WeatherComposition from './components/exercise/WeatherComposition.vue'
import WeatherParent from './components/exercise/WeatherParent.vue'
import UnitToggler from './components/exercise/UnitToggler.vue'
import ThemeToggler from './components/exercise/ThemeToggler.vue'

const route = useRoute()
const router = useRouter()

const exerciseOptions = [
  { value: 'exercise1', label: '과제 1' },
  { value: 'exercise2', label: '과제 2' },
  { value: 'exercise3', label: '과제 3' },
  { value: 'handsOn', label: 'Weather Hands-on' },
]

const exerciseTitles = {
  exercise1: '과제 1: 날씨 (Mockup)',
  exercise2: '과제 2: 날씨 (컴포지션)',
  exercise3: '과제 3: 날씨 (컴포넌트)',
  handsOn: 'Hands-on: Weather UI Library · API 확장',
}

const selectedExercise = ref(
  route.path === '/' && !route.query.exercise ? 'handsOn' : route.query.exercise || 'handsOn',
)

const selectedTitle = computed(
  () => exerciseTitles[selectedExercise.value],
)

watch(selectedExercise, async (nextExercise) => {
  if (nextExercise === 'handsOn') {
    if (route.path !== '/' || route.query.exercise) await router.push('/')
    return
  }

  if (route.path !== '/' || route.query.exercise !== nextExercise) {
    await router.push({ path: '/', query: { exercise: nextExercise } })
  }
})

watch(
  () => [route.path, route.query.exercise],
  ([path, exercise]) => {
    if (path !== '/' || !exercise) {
      selectedExercise.value = 'handsOn'
      return
    }

    const isValidExercise = exerciseOptions.some((item) => item.value === exercise)
    selectedExercise.value = isValidExercise ? exercise : 'handsOn'
  },
)
</script>

<template>
  <div class="exercise-page">
    <header class="exercise-selector">
      <div class="selector-copy">
        <div class="brand-line">
          <span class="brand-mark" aria-hidden="true">W</span>
          <el-text class="selector-label">Vue Weather Lab</el-text>
        </div>
        <h1>{{ selectedTitle }}</h1>
        <p>단계별 실습부터 실시간 날씨 서비스까지 한곳에서 확인하세요.</p>
      </div>

      <div class="selector-actions">
        <ThemeToggler />
      </div>

      <el-segmented
        v-model="selectedExercise"
        :options="exerciseOptions"
        class="exercise-segmented"
        aria-label="표시할 과제 선택"
      />

      <el-select
        v-model="selectedExercise"
        aria-label="표시할 과제 선택"
        class="exercise-select-mobile"
        size="large"
      >
        <el-option
          v-for="item in exerciseOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </header>

    <main :class="['app-container', { 'app-container--hands-on': selectedExercise === 'handsOn' }]">
      <WeatherMockup v-if="selectedExercise === 'exercise1'" />
      <WeatherComposition v-else-if="selectedExercise === 'exercise2'" />
      <WeatherParent v-else-if="selectedExercise === 'exercise3'" />

      <div v-else class="dashboard-wrapper">
        <nav class="navigation-bar">
          <div class="weather-brand">
            <span class="weather-brand-icon">☁</span>
            <span>SKALA Weather</span>
          </div>
          <div class="weather-nav-links">
            <RouterLink to="/" class="nav-item">대시보드</RouterLink>
            <RouterLink to="/running" class="nav-item">러닝 추천</RouterLink>
            <RouterLink to="/info" class="nav-item">서비스 소개</RouterLink>
          </div>
          <UnitToggler />
        </nav>
        <RouterView />
      </div>
    </main>
  </div>
</template>

<style>
@import '@/assets/exercise.css';
</style>
