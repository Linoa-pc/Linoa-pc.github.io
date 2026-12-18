<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t, locale } = useI18n()
const home = computed(() => (locale.value === 'ja' ? '/ja' : '/'))
const docs = computed(() => docsPath(locale.value, ''))
const code = computed(() => props.error?.statusCode || 404)

useHead({
  title: () => `${code.value} — Linoa`,
  htmlAttrs: { lang: () => (locale.value === 'ja' ? 'ja' : 'en') },
})

function goHome() {
  clearError({ redirect: home.value })
}
</script>

<template>
  <div class="error-page">
    <div class="container-wide error-inner">
      <NuxtLink :to="home" class="brand">
        <span class="brand-mark"><img src="/icon-192.png" alt="" width="34" height="34" /></span>
        <span class="brand-word">Linoa</span>
      </NuxtLink>
      <div class="error-code">{{ code }} — Not found</div>
      <h1>{{ t('notFound.title') }}</h1>
      <p>{{ t('notFound.lead') }}</p>
      <div class="error-actions">
        <button type="button" class="btn btn-primary" @click="goHome">{{ t('notFound.home') }}</button>
        <NuxtLink :to="docs" class="btn btn-outline">{{ t('notFound.docs') }}</NuxtLink>
      </div>
    </div>
  </div>
</template>
