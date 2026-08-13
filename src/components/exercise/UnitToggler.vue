<script setup>
import { computed } from 'vue'
import { useConfigStore } from '@/stores/configStore'

const configStore = useConfigStore()

const isFahrenheit = computed({
  get: () => configStore.unit === 'fahrenheit',
  set: (value) => {
    const nextUnit = value ? 'fahrenheit' : 'celsius'
    if (configStore.unit !== nextUnit) configStore.toggleUnit()
  },
})
</script>

<template>
  <div class="unit-toggler">
    <span class="unit-label">단위</span>
    <el-switch
      v-model="isFahrenheit"
      inline-prompt
      active-text="°F"
      inactive-text="°C"
      aria-label="섭씨와 화씨 단위 변경"
    />
  </div>
</template>

<style scoped>
.unit-toggler {
  align-items: center;
  display: inline-flex;
  gap: 8px;
  margin-left: auto;
}
.unit-label {
  color: var(--weather-text-muted);
  font-size: 13px;
  font-weight: 650;
}
</style>
