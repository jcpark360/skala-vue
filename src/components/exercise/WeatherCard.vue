<script setup>
import { computed } from 'vue'
import { useConfigStore } from '../../stores/configStore'

// 1. 상위로부터 단방향 주입받을 객체 데이터 규격 검수 (매크로)
const props = defineProps({ // ⚠️ const props = 를 반드시 붙일 것
  cityItem: { type: Object, required: true },
})

const emit = defineEmits(['select-card', 'click-detail'])

const configStore = useConfigStore()

// [핵심 미션] 스토어의 상태값이 'fahrenheit'일 때만 화씨 공식 적용 연산
const displayTemp = computed(() => {
  const rawTemp = props.cityItem.temp // 기본 원본 데이터는 섭씨 숫자
  if (configStore.unit === 'fahrenheit') {
    return Math.round((rawTemp * 9) / 5 + 32) // 화씨 변환 연산
  }
  return rawTemp // 'celsius'일 때는 원본 그대로 반환
})
</script>

<template>
  <div class="weather-card" @click="$emit('select-card', `${cityItem.name} (${cityItem.status}) 선택됨`)">
    <div class="card-info">
      <h4>{{ cityItem.name }} ({{ cityItem.status }})</h4>
      <p>현재 기온: {{ displayTemp }}{{ configStore.unitSymbol }}</p>
    </div>
    <button class="detail-btn" @click.stop="$emit('click-detail', cityItem.id)">
      상세보기
    </button>
  </div>
</template>

<style scoped>
.weather-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8f9fa;
  padding: 15px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  margin-bottom: 10px;
  cursor: pointer;
}
.weather-card:hover {
  background: #e9ecef;
}
.detail-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
}
.detail-btn:hover {
  background-color: #c0392b;
}
</style>