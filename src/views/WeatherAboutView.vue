<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
const handleGoHome = () => { router.push('/') }
</script>

<template>
  <div>
    <h3>ℹ️ 서비스 소개</h3>
    <hr />
    <div class="description-box">
      <p>본 앱은 Vue 3 및 Vue Router 4 기반 프론트엔드 실습용 기상 관측 대시보드 시스템입니다.</p>
    </div>
    <button @click="handleGoHome" class="home-btn">대시보드 홈으로 이동</button>
  </div>
</template>