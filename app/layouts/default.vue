<script setup lang="ts">
const { locale } = useI18n()
useHead({
  htmlAttrs: {
    lang: () => (locale.value === 'ja' ? 'ja' : 'en'),
  },
})
</script>

<template>
  <div class="site-frame">
    <SiteHeader />
    <div class="site-body">
      <slot />
    </div>
    <SiteFooter />
    <SearchModal />
  </div>
</template>
