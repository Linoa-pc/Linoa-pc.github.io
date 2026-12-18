<script setup lang="ts">
defineProps<{
  title?: string
  tone?: string
}>()
</script>

<template>
  <aside class="callout" :class="tone === 'warn' ? 'callout-warn' : 'callout-info'">
    <div v-if="title" class="callout-title">
      <span class="callout-mark" aria-hidden="true" />
      {{ title }}
    </div>
    <div class="callout-body"><slot /></div>
  </aside>
</template>
