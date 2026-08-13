<script setup>
import { Medal, WarningFilled } from '@element-plus/icons-vue'

defineProps({
  ranking: { type: Array, required: true },
})
</script>

<template>
  <section class="ranking-section" aria-labelledby="ranking-title">
    <div class="ranking-heading">
      <div>
        <span>TIME RANKING</span>
        <h3 id="ranking-title">시간별 러닝 순위</h3>
      </div>
      <el-text type="info">안전점수가 같으면 UV와 체감온도가 낮은 시간을 우선합니다.</el-text>
    </div>

    <div class="ranking-list">
      <article v-for="item in ranking" :key="item.id" :class="{ blocked: item.blocked }">
        <div class="rank-number">
          <el-icon v-if="item.rank === 1"><Medal /></el-icon>
          <span v-else>{{ item.rank }}</span>
        </div>
        <div class="rank-time">
          <strong>{{ item.time }}</strong>
          <span>{{ item.dateLabel }}</span>
        </div>
        <div class="rank-score">
          <strong>{{ item.safetyScore }}점</strong>
          <el-progress
            :percentage="item.safetyScore"
            :show-text="false"
            :status="item.blocked ? 'exception' : undefined"
          />
        </div>
        <div class="rank-reason">
          <el-icon v-if="item.blocked"><WarningFilled /></el-icon>
          <span>{{ item.reasons.slice(0, 2).join(' · ') }}</span>
        </div>
        <el-tag :type="item.blocked ? 'danger' : item.rank <= 2 ? 'success' : 'warning'" round>
          {{ item.riskLevel }}
        </el-tag>
      </article>
    </div>
  </section>
</template>

<style scoped>
.ranking-section {
  display: grid;
  gap: 15px;
}
.ranking-heading {
  align-items: end;
  display: flex;
  justify-content: space-between;
}
.ranking-heading span:first-child {
  color: var(--weather-primary);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
}
.ranking-heading h3 {
  color: var(--weather-text);
  font-size: 25px;
  margin: 3px 0 0;
}
.ranking-list {
  display: grid;
  gap: 9px;
}
.ranking-list article {
  align-items: center;
  background: var(--weather-surface);
  border: 1px solid var(--weather-border);
  border-radius: 17px;
  display: grid;
  gap: 13px;
  grid-template-columns: 42px 100px 150px minmax(0, 1fr) auto;
  padding: 13px 16px;
}
.ranking-list article.blocked {
  opacity: 0.78;
}
.rank-number {
  align-items: center;
  background: var(--weather-primary-soft);
  border-radius: 12px;
  color: var(--weather-primary);
  display: flex;
  font-weight: 800;
  height: 38px;
  justify-content: center;
  width: 38px;
}
.rank-time,
.rank-score {
  display: grid;
}
.rank-time strong,
.rank-score strong {
  color: var(--weather-text);
}
.rank-time span {
  color: var(--weather-text-muted);
  font-size: 11px;
}
.rank-reason {
  align-items: center;
  color: var(--weather-text-muted);
  display: flex;
  font-size: 12px;
  gap: 6px;
}
@media (max-width: 760px) {
  .ranking-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 6px;
  }
  .ranking-list article {
    grid-template-columns: 38px 80px minmax(0, 1fr) auto;
  }
  .rank-score {
    display: none;
  }
  .rank-reason {
    grid-column: 2 / -1;
  }
}
</style>

