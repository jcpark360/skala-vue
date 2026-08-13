<script setup>
import { computed } from 'vue'
import { Search } from '@element-plus/icons-vue'

// 1. 상위로 입력 텍스트를 전달할 커스텀 이벤트 등록 (매크로)
defineEmits(['update-query'])

// 2. 상위로부터 현재 검색 상태 값을 수신 (한글 동기화 상태 유지용)
const props = defineProps({
  currentQuery: {
    type: String,
    default: '',
  },
  supportedCities: {
    type: Array,
    default: () => [],
  },
})

const searchPlaceholder = computed(() => `${props.supportedCities.join(', ')} 중 검색`)
</script>

<template>
  <div class="search-inner">
    <div class="search-copy">
      <span class="search-kicker">CITY FINDER</span>
      <h3>어느 도시의 날씨가 궁금하세요?</h3>
    </div>
    <el-input
      :model-value="currentQuery"
      clearable
      :prefix-icon="Search"
      :placeholder="searchPlaceholder"
      size="large"
      @update:model-value="$emit('update-query', $event)"
    />
    <el-text class="query-guide" type="info">
      {{ currentQuery ? `'${currentQuery}' 검색 결과` : `현재 지원 도시 ${supportedCities.length}곳` }}
    </el-text>
  </div>
</template>

<style scoped>
.search-inner {
  display: grid;
  gap: 14px;
}
.search-inner h3 {
  color: var(--weather-text);
  font-size: clamp(20px, 3vw, 27px);
  margin: 2px 0 0;
}
.search-kicker {
  color: var(--weather-primary);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
}
.search-inner :deep(.el-input__wrapper) {
  border-radius: 14px;
  box-shadow: 0 0 0 1px var(--weather-border) inset;
  padding: 4px 14px;
}
.query-guide {
  font-size: 12px;
}
</style>
