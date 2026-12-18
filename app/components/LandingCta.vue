<script setup lang="ts">
const { t, locale } = useI18n()
const docsHome = computed(() => docsPath(locale.value, ''))
</script>

<template>
  <section class="cta-section">
    <div class="container-wide">
      <div class="cta-panel" v-reveal>
        <div class="cta-orbit" aria-hidden="true">
          <span class="cta-ring ring-a" />
          <span class="cta-ring ring-b" />
          <span class="cta-core" />
        </div>
        <div class="cta-copy">
          <div class="section-kicker">{{ t('brand.version') }}</div>
          <h2>{{ t('cta.title') }}</h2>
          <p>{{ t('cta.lead') }}</p>
        </div>
        <div class="cta-actions">
          <NuxtLink :to="`${docsHome}/self-hosting`" class="btn btn-primary btn-lg">{{ t('cta.primary') }}</NuxtLink>
          <NuxtLink :to="docsHome" class="btn btn-outline btn-lg">{{ t('cta.secondary') }}</NuxtLink>
          <a href="https://github.com/Linoa-pc" target="_blank" rel="noopener" class="cta-link">{{ t('cta.tertiary') }} ↗</a>
        </div>
      </div>
    </div>
  </section>
</template>
