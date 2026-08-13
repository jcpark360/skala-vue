<script setup>
import { ref } from 'vue'

const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음' },
  { id: 'city_02', name: '수원', temp: 24, status: '비' },
  { id: 'city_03', name: '부산', temp: 26, status: '구름' },
  { id: 'city_04', name: '울산', temp: 25, status: '맑음' },
  { id: 'city_05', name: '용인', temp: 23, status: '구름' },
])

const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')
const showDetail = (cityName, temp, status) => {
  window.alert(`${cityName}은 현재 ${temp}°C이고 [${status}] 상태입니다.`)
}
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
        </section>

        <!-- 날씨 카드 목록 영역 -->
        <section class="list-box">
            <h3> 지역별 날씨 현황</h3>
            
            <!-- 요구사항 1: 카드 <div>에 @click 이벤트(백틱 사용) 추가 -->
            <div 
                v-for="item in weatherList" 
                :key="item.id" 
                class="weather-card"
                @click="selectedCityInfo = `${item.name}이 선택되었습니다.`"
            >
                <h4>{{ item.name }} ({{ item.status }})</h4>
                <p>현재 기온: {{ item.temp }}°C</p>
                <span v-if="item.temp >= 25" class="badge hot"> 더움 (25도 이상)</span>
                <span v-else class="badge cool"> 선선함 (25도 미만)</span>

                <!-- [요구사항] 뱃지 아래에 버튼 추가 (.stop 수식어 사용) -->
                <button class="btn-detail" @click.stop="showDetail(item.name, item.temp, item.status)">
                    상세보기
                </button>
            </div>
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
