<script setup>
import { ref, computed, watch, watchEffect } from 'vue'

const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음' },
  { id: 'city_02', name: '수원', temp: 24, status: '비' },
  { id: 'city_03', name: '부산', temp: 26, status: '구름' },
  { id: 'city_04', name: '울산', temp: 25, status: '맑음' },
  { id: 'city_05', name: '용인', temp: 23, status: '구름' },
])

const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')
const searchInteractionCount = ref(0)
const showDetail = (cityName, status) => {
  window.alert(`${cityName}의 현재 날씨는 [${status}] 상태입니다.`)
}

// [요구사항] computed를 활용한 실시간 검색 필터링 연산기
const filteredWeatherList = computed(() => {
  const query = searchQuery.value.trim()

  if (!query) return weatherList.value
  return weatherList.value.filter((item) => item.name.includes(query))
})

// 추가 computed: 검색어와 결과 수를 하나의 안내 문구로 만든다.
const searchSummary = computed(() => {
  if (!searchQuery.value.trim()) return `전체 ${weatherList.value.length}개 도시를 표시 중입니다.`
  return `'${searchQuery.value}' 검색 결과 ${filteredWeatherList.value.length}개입니다.`
})

watch(selectedCityInfo, (newInfo) => {
  console.log(`👁️ [watch 감지] 상태 바 문구가 업데이트되었습니다 -> "${newInfo}"`)
})

// 추가 watcher: 사용자가 검색어를 변경한 횟수를 반응형 상태로 관리한다.
watch(searchQuery, () => {
  searchInteractionCount.value += 1
})

watchEffect(() => {
  console.log(`🤖 [watchEffect 자동 호출] 현재 검색어 '${searchQuery.value}'를 추적합니다.`)
})
</script>

<template>
    <div class="dashboard-wrapper"> 
        
        <!-- 검색 영역 -->
        <section class="search-box">
            <h3> 도시 검색</h3>
            <input
                type="text"
                :value="searchQuery"
                @input="(e) => (searchQuery = e.target.value)"
                placeholder="검색할 도시 이름 입력"
            />
            <p>
                검색 중인 도시: <strong>{{ searchQuery }}</strong>
            </p>
            <small>{{ searchSummary }} · 검색 변경 {{ searchInteractionCount }}회</small>
        </section>

        <!-- 날씨 카드 목록 영역 -->
        <section class="list-box">
            <h3> 지역별 날씨 현황</h3>
            
            <!-- 요구사항 1: 카드 <div>에 @click 이벤트(백틱 사용) 추가 -->
            <div 
                v-for="item in filteredWeatherList" 
                :key="item.id" 
                class="weather-card"
                @click="selectedCityInfo = `${item.name}이 선택되었습니다.`"
            >
                <h4>{{ item.name }} ({{ item.status }})</h4>
                <p>현재 기온: {{ item.temp }}°C</p>
                <span v-if="item.temp >= 25" class="badge hot"> 더움 (25도 이상)</span>
                <span v-else class="badge cool"> 선선함 (25도 미만)</span>

                <!-- [요구사항] 뱃지 아래에 버튼 추가 (.stop 수식어 사용) -->
                <button class="btn-detail" @click.stop="showDetail(item.name, item.status)">
                    상세보기
                </button>
            </div>

            <p v-if="filteredWeatherList.length === 0" style="text-align: center; color: #e74c3c; padding: 10px 0">
                😭 검색 결과와 일치하는 도시가 없습니다.
            </p>
        </section>

        <!-- 요구사항 2: </section>이 끝난 직후에 상태바 <div> 추가 -->
        <div class="status-bar">
            {{ selectedCityInfo }}
        </div>

    </div>
</template>

<style lang="scss" scoped>
/* 여기에 스타일 작성 */
</style>
