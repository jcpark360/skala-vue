<script setup>
import { computed } from 'vue'
import { Location, Stopwatch } from '@element-plus/icons-vue'

const props = defineProps({
  courses: { type: Array, required: true },
  courseId: { type: String, required: true },
  paceMode: { type: String, required: true },
  paceOptions: { type: Array, required: true },
  customPace: { type: Number, required: true },
  durationMinutes: { type: Number, required: true },
  candidateCount: { type: Number, required: true },
})

const emit = defineEmits(['update:course-id', 'update:pace-mode', 'update:custom-pace', 'analyze'])

const selectedCourse = computed(() =>
  props.courses.find((course) => course.id === props.courseId),
)

const paceSegments = computed(() =>
  props.paceOptions.map((option) => ({ label: option.label, value: option.value })),
)

const shadeLabel = computed(() => ({
  low: '그늘 적음',
  medium: '그늘 보통',
  high: '그늘 많음',
})[selectedCourse.value?.shadeLevel] ?? '정보 없음')
</script>

<template>
  <el-card class="course-selector-card" shadow="never">
    <div class="selector-heading">
      <div>
        <span>RUN SETTINGS</span>
        <h3>오늘 달릴 코스를 선택하세요.</h3>
      </div>
      <el-tag type="success" effect="plain" round>
        현재부터 자정까지 {{ candidateCount }}개 출발 시간대
      </el-tag>
    </div>

    <div class="selector-fields">
      <label>
        <span>러닝 코스</span>
        <el-select
          :model-value="courseId"
          size="large"
          @update:model-value="emit('update:course-id', $event)"
        >
          <el-option
            v-for="course in courses"
            :key="course.id"
            :label="`${course.region} · ${course.name}`"
            :value="course.id"
          />
        </el-select>
      </label>

      <label class="pace-field">
        <span>러닝 페이스</span>
        <el-segmented
          :model-value="paceMode"
          :options="paceSegments"
          @update:model-value="emit('update:pace-mode', $event)"
        />
      </label>
    </div>

    <div v-if="paceMode === 'custom'" class="custom-pace-row">
      <span>1km당 페이스</span>
      <el-input-number
        :model-value="customPace"
        :min="4"
        :max="12"
        :step="0.1"
        :precision="1"
        @update:model-value="emit('update:custom-pace', $event)"
      />
      <small>분/km</small>
    </div>

    <div v-if="selectedCourse" class="course-summary">
      <div>
        <el-icon><Location /></el-icon>
        <span>{{ selectedCourse.region }}</span>
        <strong>{{ selectedCourse.name }}</strong>
      </div>
      <div class="summary-chips">
        <el-tag effect="plain">{{ selectedCourse.distanceKm }}km</el-tag>
        <el-tag type="warning" effect="plain">{{ shadeLabel }} · 약 {{ selectedCourse.shadeRatio }}%</el-tag>
        <el-tag type="info" effect="plain">
          <el-icon><Stopwatch /></el-icon>
          예상 {{ durationMinutes }}분
        </el-tag>
      </div>
      <p>{{ selectedCourse.shadeDescription }}</p>
    </div>

    <el-button class="analyze-button" type="primary" size="large" round @click="emit('analyze')">
      최적 러닝 시간 분석하기
    </el-button>
  </el-card>
</template>

<style scoped>
.course-selector-card {
  background: var(--weather-surface);
  border-color: var(--weather-border);
  border-radius: 24px;
}
.course-selector-card :deep(.el-card__body) {
  display: grid;
  gap: 22px;
  padding: clamp(20px, 4vw, 30px);
}
.selector-heading,
.selector-fields,
.course-summary > div:first-child,
.summary-chips,
.custom-pace-row {
  align-items: center;
  display: flex;
}
.selector-heading {
  justify-content: space-between;
}
.selector-heading > div > span {
  color: var(--weather-primary);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
}
.selector-heading h3 {
  color: var(--weather-text);
  font-size: clamp(21px, 3vw, 29px);
  margin: 4px 0 0;
}
.selector-fields {
  align-items: end;
  gap: 16px;
}
.selector-fields label {
  display: grid;
  flex: 1;
  gap: 8px;
}
.selector-fields label > span,
.custom-pace-row > span {
  color: var(--weather-text-muted);
  font-size: 12px;
  font-weight: 700;
}
.selector-fields :deep(.el-segmented) {
  width: 100%;
}
.selector-fields :deep(.el-segmented__item) {
  flex: 1;
}
.custom-pace-row {
  background: var(--weather-surface-soft);
  border-radius: 14px;
  gap: 12px;
  padding: 12px 15px;
}
.custom-pace-row small {
  color: var(--weather-text-muted);
}
.course-summary {
  background: var(--weather-surface-soft);
  border: 1px solid var(--weather-border);
  border-radius: 18px;
  display: grid;
  gap: 10px;
  padding: 16px;
}
.course-summary > div:first-child {
  gap: 7px;
}
.course-summary strong {
  color: var(--weather-text);
}
.summary-chips {
  flex-wrap: wrap;
  gap: 8px;
}
.summary-chips :deep(.el-tag__content) {
  align-items: center;
  display: flex;
  gap: 4px;
}
.course-summary p {
  color: var(--weather-text-muted);
  font-size: 13px;
  margin: 0;
}
.analyze-button {
  justify-self: end;
  min-width: 220px;
}
@media (max-width: 720px) {
  .selector-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }
  .selector-fields {
    align-items: stretch;
    flex-direction: column;
  }
  .pace-field :deep(.el-segmented__item-label) {
    font-size: 11px;
  }
  .analyze-button {
    justify-self: stretch;
    min-width: 0;
    width: 100%;
  }
}
</style>
