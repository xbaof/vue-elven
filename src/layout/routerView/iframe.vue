<script lang="ts" setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'

defineOptions({
  name: 'LayoutIframe'
})

const route = useRoute()

const linkUrl = computed(() => {
  const meta = route.meta
  return (meta?.linkUrl as string) || ''
})
const show = ref(Boolean(linkUrl.value))

watch(linkUrl, (url) => {
  show.value = Boolean(url)
})

/**
 * iframe 加载完成或失败后关闭加载态
 */
const handleSettled = (): void => {
  show.value = false
}
</script>

<template>
  <n-spin :show="show" size="large" content-class="h-full">
    <template #description> 加载中... </template>
    <iframe v-if="linkUrl" :src="linkUrl" class="frame-iframe" @load="handleSettled" @error="handleSettled" />
    <n-empty v-else class="flex-col-center h-full" description="未配置外链地址" />
  </n-spin>
</template>

<style lang="scss" scoped>
.frame-iframe {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border: 0;
}

.n-spin-container {
  position: absolute;
  inset: 0;
}
</style>
