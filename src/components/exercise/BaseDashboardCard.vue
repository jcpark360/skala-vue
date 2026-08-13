<template>
  <el-card class="base-dashboard-card" shadow="never">
    <slot></slot>
  </el-card>
</template>

<style scoped>
.base-dashboard-card {
  background: var(--weather-surface);
  border-color: var(--weather-border);
}
</style>
