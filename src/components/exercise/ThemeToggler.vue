<script setup>
import { Moon, Sunny } from '@element-plus/icons-vue'
import { useConfigStore } from '@/stores/configStore'

const configStore = useConfigStore()
</script>

<template>
  <el-tooltip :content="configStore.isDark ? '라이트 모드로 전환' : '다크 모드로 전환'">
    <el-button
      class="theme-button"
      circle
      :aria-label="configStore.isDark ? '라이트 모드로 전환' : '다크 모드로 전환'"
      @click="configStore.toggleTheme"
    >
      <el-icon :size="18">
        <Sunny v-if="configStore.isDark" />
        <Moon v-else />
      </el-icon>
    </el-button>
  </el-tooltip>
</template>

<style scoped>
.theme-button {
  border-color: var(--weather-border);
  color: var(--weather-text);
}
</style>
