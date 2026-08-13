<script setup>
import { computed } from 'vue'

const myRegion = 'Suwon'
const regionGreeting = `웰컴 투 ${myRegion}`
const userAge = 20
const isTargetAge = computed(() => userAge === 20)
const apiUrl = import.meta.env.VITE_API_URL || '기본 모드에서는 설정되지 않음'
const buildMode = import.meta.env.MODE

console.log(`[Code Challenge] mode=${buildMode}, VITE_API_URL=${apiUrl}`)
</script>

<template>
  <section class="challenge-panel build-challenge">
    <div class="challenge-heading">
      <div>
        <span class="challenge-kicker">PAGES 274–277 · BUILD</span>
        <h3>코드 품질과 환경별 빌드</h3>
      </div>
      <el-tag type="success" effect="dark">{{ buildMode }}</el-tag>
    </div>

    <el-descriptions :column="1" border>
      <el-descriptions-item label="Prettier 결과">{{ regionGreeting }}</el-descriptions-item>
      <el-descriptions-item label="ESLint eqeqeq">
        userAge === 20 → {{ isTargetAge }}
      </el-descriptions-item>
      <el-descriptions-item label="현재 MODE">{{ buildMode }}</el-descriptions-item>
      <el-descriptions-item label="VITE_API_URL">{{ apiUrl }}</el-descriptions-item>
    </el-descriptions>

    <div class="build-command-grid">
      <code>npm run lint</code>
      <code>npm run format</code>
      <code>npm run build:staging</code>
      <code>npm run build:production</code>
    </div>

    <el-alert
      title="빌드가 끝나면 dist/assets에서 해시가 붙은 JavaScript 파일을 확인할 수 있습니다."
      type="info"
      :closable="false"
      show-icon
    />
  </section>
</template>
