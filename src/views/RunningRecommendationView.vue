<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { RefreshRight, TrophyBase } from '@element-plus/icons-vue'
import CourseSelector from '@/components/running/CourseSelector.vue'
import HourlyRunningCard from '@/components/running/HourlyRunningCard.vue'
import RunningRanking from '@/components/running/RunningRanking.vue'
import RunningRecommendationReport from '@/components/running/RunningRecommendationReport.vue'
import { PACE_OPTIONS, RUNNING_COURSES, getRunningCourseById } from '@/data/runningCourses'
import { fetchRunningForecast, getRunningWeatherErrorMessage } from '@/services/runningWeatherApi'
import { buildFallbackReport, rankRunningTimes } from '@/utils/runningRiskCalculator'
import { getCandidateCountUntilMidnight } from '@/utils/runningTimeRange'

const selectedCourseId = ref(RUNNING_COURSES[0].id)
const paceMode = ref('normal')
const customPace = ref(6.5)
const isLoading = ref(false)
const errorMessage = ref('')
const analysis = ref(null)
const report = ref(null)
const isAnalysisStale = ref(false)
const candidateCount = ref(getCandidateCountUntilMidnight())

const selectedCourse = computed(() => getRunningCourseById(selectedCourseId.value))
const paceMinutesPerKm = computed(() => {
  if (paceMode.value === 'custom') return customPace.value
  return PACE_OPTIONS.find((item) => item.value === paceMode.value)?.minutesPerKm ?? 6.5
})
const durationMinutes = computed(() =>
  Math.round(selectedCourse.value.distanceKm * paceMinutesPerKm.value),
)
const chronologicalCandidates = computed(() =>
  analysis.value
    ? [...analysis.value.ranking].sort((a, b) => a.localDateTime.localeCompare(b.localDateTime))
    : [],
)
const isEstimatedWeather = computed(() =>
  analysis.value?.scoredHours.some((hour) => hour.isEstimated) ?? false,
)

watch([selectedCourseId, paceMode, customPace], () => {
  if (analysis.value) isAnalysisStale.value = true
})

const analyzeRunningTime = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const weatherHours = await fetchRunningForecast(selectedCourse.value)
    candidateCount.value = Math.max(1, weatherHours.length - 1)
    const result = rankRunningTimes(weatherHours, {
      durationMinutes: durationMinutes.value,
      candidateCount: candidateCount.value,
    })

    analysis.value = result
    report.value = buildFallbackReport({
      course: selectedCourse.value,
      ranking: result.ranking,
      bestTime: result.bestTime,
    })
    isAnalysisStale.value = false

    ElMessage.success({ message: '러닝 시간 분석을 완료했습니다.', duration: 1500 })
  } catch (error) {
    analysis.value = null
    report.value = null
    errorMessage.value = getRunningWeatherErrorMessage(error)
    console.error('러닝 시간 분석 실패:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
    })
    ElMessage.error(errorMessage.value)
  } finally {
    isLoading.value = false
  }
}

onMounted(analyzeRunningTime)
</script>

<template>
  <div class="running-view">
    <section class="running-hero">
      <div class="running-hero-copy">
        <span>WEATHER-AWARE RUNNING</span>
        <h2>오늘 가장 달리기 좋은<br />시간을 찾아드려요.</h2>
        <p>기온·습도·구름·자외선과 러닝 시간을 함께 분석합니다.</p>
      </div>
      <div class="running-orbit" aria-hidden="true">
        <span>🏃</span>
        <i></i><i></i><i></i>
      </div>
    </section>

    <CourseSelector
      :courses="RUNNING_COURSES"
      :course-id="selectedCourseId"
      :pace-mode="paceMode"
      :pace-options="PACE_OPTIONS"
      :custom-pace="customPace"
      :duration-minutes="durationMinutes"
      :candidate-count="candidateCount"
      @update:course-id="selectedCourseId = $event"
      @update:pace-mode="paceMode = $event"
      @update:custom-pace="customPace = $event"
      @analyze="analyzeRunningTime"
    />

    <el-alert
      v-if="isAnalysisStale"
      title="코스 또는 페이스가 변경되었습니다. 분석 버튼을 눌러 결과를 갱신하세요."
      type="warning"
      show-icon
      :closable="false"
    />

    <div v-if="isLoading" class="running-loading" aria-label="러닝 시간을 분석하는 중">
      <el-skeleton animated :rows="5" />
      <el-skeleton animated :rows="4" />
    </div>

    <el-result
      v-else-if="errorMessage"
      icon="error"
      title="러닝 시간을 분석하지 못했습니다"
      :sub-title="errorMessage"
    >
      <template #extra>
        <el-button :icon="RefreshRight" type="primary" @click="analyzeRunningTime">다시 시도</el-button>
      </template>
    </el-result>

    <template v-else-if="analysis">
      <el-alert
        v-if="isEstimatedWeather"
        title="Open-Meteo 연결 지연으로 OpenWeatherMap 대체 예보를 사용했습니다."
        description="기온·습도·구름은 3시간 예보를 시간 단위로 보간했고, UV는 일일 지수를 낮 시간에 보수적으로 적용했습니다."
        type="warning"
        show-icon
        :closable="false"
      />

      <section v-if="analysis.bestTime" class="best-time-card">
        <div class="best-medal"><el-icon><TrophyBase /></el-icon></div>
        <div>
          <span>TODAY'S BEST START</span>
          <h3>{{ analysis.bestTime.time }}</h3>
          <p>{{ selectedCourse.name }} · {{ durationMinutes }}분 러닝</p>
        </div>
        <div class="best-score">
          <strong>{{ analysis.bestTime.safetyScore }}</strong>
          <span>안전점수</span>
        </div>
        <div class="best-facts">
          <span>체감 <strong>{{ analysis.bestTime.apparentTemperature }}℃</strong></span>
          <span>습도 <strong>{{ analysis.bestTime.humidity }}%</strong></span>
          <span>UV <strong>{{ analysis.bestTime.uvIndex }}</strong></span>
        </div>
      </section>

      <el-alert
        v-else
        title="오늘 자정까지 권장할 만한 러닝 시간이 없습니다."
        description="실내 운동을 선택하거나 더 늦은 시간에 다시 확인해 주세요."
        type="error"
        show-icon
        :closable="false"
      />

      <section class="hourly-section" aria-labelledby="hourly-running-title">
        <div class="section-heading">
          <div>
            <span>UNTIL MIDNIGHT</span>
            <h3 id="hourly-running-title">출발 시간별 안전 분석</h3>
          </div>
          <el-text type="info">현재 시각부터 자정까지 운동 종료 구간을 보수적으로 평가합니다.</el-text>
        </div>
        <div class="hourly-scroll">
          <HourlyRunningCard
            v-for="item in chronologicalCandidates"
            :key="item.id"
            :item="item"
          />
        </div>
      </section>

      <RunningRanking :ranking="analysis.ranking" />

      <RunningRecommendationReport
        v-if="report"
        :report="report"
      />

      <footer class="data-credit">
        시간별 기상 데이터: Open-Meteo / OpenWeatherMap 대체 예보 · 코스 그늘 비율은 프로젝트용 추정값입니다.
      </footer>
    </template>
  </div>
</template>

<style scoped>
.running-view {
  display: grid;
  gap: 26px;
}
.running-hero {
  background: linear-gradient(135deg, #172f4f, #315e83 55%, #5ba67b);
  border-radius: 30px;
  color: #fff;
  min-height: 310px;
  overflow: hidden;
  padding: clamp(30px, 6vw, 54px);
  position: relative;
}
.running-hero-copy {
  position: relative;
  z-index: 2;
}
.running-hero-copy > span,
.section-heading > div > span {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.17em;
}
.running-hero-copy > span {
  color: rgba(255, 255, 255, 0.7);
}
.running-hero-copy h2 {
  color: #fff;
  font-size: clamp(37px, 6vw, 57px);
  letter-spacing: -0.045em;
  line-height: 1.08;
  margin: 12px 0 17px;
}
.running-hero-copy p {
  color: rgba(255, 255, 255, 0.74);
  margin: 0;
}
.running-orbit {
  align-items: center;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
  display: flex;
  height: 245px;
  justify-content: center;
  position: absolute;
  right: 5%;
  top: 32px;
  width: 245px;
}
.running-orbit > span {
  filter: drop-shadow(0 20px 22px rgba(0, 0, 0, 0.25));
  font-size: 116px;
}
.running-orbit i {
  background: #a9f0c7;
  border-radius: 50%;
  height: 9px;
  position: absolute;
  width: 9px;
}
.running-orbit i:nth-child(2) { left: 18px; top: 63px; }
.running-orbit i:nth-child(3) { bottom: 28px; right: 42px; }
.running-orbit i:nth-child(4) { right: 10px; top: 73px; }
.running-loading {
  display: grid;
  gap: 24px;
  padding: 20px;
}
.best-time-card {
  align-items: center;
  background: var(--weather-surface);
  border: 1px solid var(--weather-border);
  border-radius: 24px;
  box-shadow: var(--weather-shadow);
  display: grid;
  gap: 18px;
  grid-template-columns: 64px minmax(0, 1fr) auto auto;
  padding: 22px 25px;
}
.best-medal {
  align-items: center;
  background: linear-gradient(135deg, #f8bf4f, #f08a3e);
  border-radius: 18px;
  color: #fff;
  display: flex;
  font-size: 29px;
  height: 58px;
  justify-content: center;
  width: 58px;
}
.best-time-card > div:nth-child(2) > span {
  color: var(--weather-primary);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
}
.best-time-card h3 {
  color: var(--weather-text);
  font-size: 37px;
  line-height: 1;
  margin: 4px 0 5px;
}
.best-time-card p {
  color: var(--weather-text-muted);
  margin: 0;
}
.best-score {
  border-right: 1px solid var(--weather-border);
  display: grid;
  padding-right: 24px;
  text-align: center;
}
.best-score strong {
  color: var(--weather-primary);
  font-size: 40px;
  line-height: 1;
}
.best-score span {
  color: var(--weather-text-muted);
  font-size: 11px;
}
.best-facts {
  display: grid;
  gap: 5px;
}
.best-facts span {
  color: var(--weather-text-muted);
  font-size: 12px;
}
.best-facts strong {
  color: var(--weather-text);
}
.hourly-section {
  min-width: 0;
}
.section-heading {
  align-items: end;
  display: flex;
  justify-content: space-between;
  margin-bottom: 14px;
}
.section-heading > div > span {
  color: var(--weather-primary);
}
.section-heading h3 {
  color: var(--weather-text);
  font-size: 25px;
  margin: 3px 0 0;
}
.hourly-scroll {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 2px 2px 12px;
}
.data-credit {
  color: var(--weather-text-muted);
  font-size: 11px;
  text-align: center;
}
@media (max-width: 760px) {
  .running-hero {
    min-height: 420px;
  }
  .running-hero-copy h2 {
    font-size: 38px;
  }
  .running-orbit {
    bottom: -25px;
    height: 190px;
    right: -8px;
    top: auto;
    width: 190px;
  }
  .running-orbit > span {
    font-size: 84px;
  }
  .best-time-card {
    grid-template-columns: 52px minmax(0, 1fr) auto;
    padding: 18px;
  }
  .best-medal {
    height: 48px;
    width: 48px;
  }
  .best-score {
    border: 0;
    padding: 0;
  }
  .best-facts {
    border-top: 1px solid var(--weather-border);
    display: flex;
    grid-column: 1 / -1;
    justify-content: space-between;
    padding-top: 12px;
  }
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }
}
</style>
