<script setup>
import { storeToRefs } from 'pinia'
import { useCounterStore } from '@/stores/counter'

const counterStore = useCounterStore()
const { count, doubleCount } = storeToRefs(counterStore)
</script>

<template>
  <section class="challenge-panel">
    <div class="challenge-heading">
      <div>
        <span class="challenge-kicker">PAGE 193 · PINIA</span>
        <h3>전역 Counter Store</h3>
      </div>
      <el-tag type="success" effect="light">Pinia 연결 완료</el-tag>
    </div>

    <div class="counter-display">
      <div>
        <small>현재 값</small>
        <strong>{{ count }}</strong>
      </div>
      <div>
        <small>Getter · 두 배 값</small>
        <strong>{{ doubleCount }}</strong>
      </div>
    </div>

    <div class="button-row">
      <el-button type="primary" @click="counterStore.increment">1 증가</el-button>
      <el-button @click="counterStore.decrement">1 감소</el-button>
      <el-button type="danger" plain @click="counterStore.reset">초기화</el-button>
    </div>

    <el-alert
      title="이 값은 컴포넌트가 아니라 Pinia Store에서 관리됩니다."
      type="info"
      :closable="false"
      show-icon
    />
  </section>
</template>
