<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
const handleGoHome = () => { router.push('/') }
</script>

<template>
  <div class="about-view">
    <section class="about-hero">
      <span>ABOUT THE PROJECT</span>
      <h2>날씨와 기술을<br />더 가까이.</h2>
      <p>Vue 3, Element Plus와 실제 외부 API를 결합한 실시간 기상 대시보드입니다.</p>
    </section>

    <div class="feature-grid">
      <el-card shadow="never">
        <strong>01</strong>
        <h3>실시간 날씨</h3>
        <p>OpenWeatherMap에서 서울, 수원, 부산, 울산, 용인의 현재 기상 데이터를 가져옵니다.</p>
      </el-card>
      <el-card shadow="never">
        <strong>02</strong>
        <h3>24시간 예보</h3>
        <p>3시간 간격의 온도 변화와 강수 확률을 그래프와 카드로 보여줍니다.</p>
      </el-card>
      <el-card shadow="never">
        <strong>03</strong>
        <h3>대기질 확장</h3>
        <p>Open-Meteo를 통해 미세먼지, 초미세먼지와 자외선 지수를 제공합니다.</p>
      </el-card>
      <el-card shadow="never">
        <strong>04</strong>
        <h3>러닝 시간 추천</h3>
        <p>6개 대표 코스의 시간별 열부하와 자외선을 분석하고 안전한 출발 시간을 제안합니다.</p>
      </el-card>
    </div>

    <el-button type="primary" round @click="handleGoHome">대시보드 홈으로 이동</el-button>
  </div>
</template>

<style scoped>
.about-view {
  display: grid;
  gap: 24px;
}
.about-hero {
  background: linear-gradient(135deg, #476fae, #7669db);
  border-radius: 28px;
  color: #fff;
  padding: clamp(30px, 7vw, 64px);
}
.about-hero > span {
  color: rgba(255, 255, 255, 0.75);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.18em;
}
.about-hero h2 {
  color: #fff;
  font-size: clamp(38px, 7vw, 58px);
  letter-spacing: -0.05em;
  line-height: 1.05;
  margin: 12px 0 18px;
}
.about-hero p {
  color: rgba(255, 255, 255, 0.82);
  margin: 0;
}
.feature-grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.feature-grid :deep(.el-card) {
  background: var(--weather-surface-soft);
  border-color: var(--weather-border);
  border-radius: 20px;
}
.feature-grid strong {
  color: var(--weather-primary);
  font-size: 13px;
}
.feature-grid h3 {
  margin: 12px 0 8px;
}
.feature-grid p {
  color: var(--weather-text-muted);
  margin: 0;
}
@media (max-width: 700px) {
  .feature-grid { grid-template-columns: 1fr; }
}
</style>
