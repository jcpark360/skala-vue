<script setup>
import { ChatDotRound, MagicStick } from '@element-plus/icons-vue'

defineProps({
  report: { type: Object, required: true },
})
</script>

<template>
  <section class="report-card" aria-labelledby="report-title">
    <div class="report-icon"><el-icon><MagicStick /></el-icon></div>
    <div class="report-content">
      <div class="report-heading">
        <div>
          <span>RUNNING COACH REPORT</span>
          <h3 id="report-title">안전 규칙 분석</h3>
        </div>
        <el-tag type="info" effect="dark" round>
          <el-icon><ChatDotRound /></el-icon>
          규칙 기반 리포트
        </el-tag>
      </div>

      <p class="report-summary">{{ report.summary }}</p>

      <div class="report-lists">
        <div>
          <strong>주의사항</strong>
          <ul><li v-for="item in report.warnings" :key="item">{{ item }}</li></ul>
        </div>
        <div>
          <strong>준비 팁</strong>
          <ul><li v-for="item in report.preparationTips" :key="item">{{ item }}</li></ul>
        </div>
      </div>

      <small>이 결과는 운동 계획을 돕는 참고 정보이며 의료 진단이나 안전 보장을 의미하지 않습니다.</small>
    </div>
  </section>
</template>

<style scoped>
.report-card {
  background: linear-gradient(135deg, #3d5f98, #665dc8);
  border-radius: 24px;
  color: #fff;
  display: grid;
  gap: 18px;
  grid-template-columns: 54px minmax(0, 1fr);
  padding: clamp(22px, 5vw, 36px);
}
.report-icon {
  align-items: center;
  background: rgba(255, 255, 255, 0.14);
  border-radius: 17px;
  display: flex;
  font-size: 25px;
  height: 54px;
  justify-content: center;
  width: 54px;
}
.report-content {
  display: grid;
  gap: 18px;
}
.report-heading {
  align-items: center;
  display: flex;
  justify-content: space-between;
}
.report-heading span:first-child {
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.15em;
}
.report-heading h3 {
  color: #fff;
  font-size: 24px;
  margin: 2px 0 0;
}
.report-heading :deep(.el-tag__content) {
  align-items: center;
  display: flex;
  gap: 5px;
}
.report-summary {
  font-size: 17px;
  line-height: 1.7;
  margin: 0;
}
.report-lists {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.report-lists > div {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 16px;
  padding: 14px 16px;
}
.report-lists ul {
  margin: 8px 0 0;
  padding-left: 18px;
}
.report-content > small {
  color: rgba(255, 255, 255, 0.65);
}
@media (max-width: 700px) {
  .report-card {
    grid-template-columns: 1fr;
  }
  .report-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }
  .report-lists {
    grid-template-columns: 1fr;
  }
}
</style>
