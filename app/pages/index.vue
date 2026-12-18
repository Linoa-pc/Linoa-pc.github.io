<script setup lang="ts">
const { t } = useI18n()

useSeoMeta({
  title: () => `Linoa — ${t('hero.line1')} ${t('hero.line2')}`,
  description: () => t('hero.lead'),
  ogTitle: () => `Linoa — ${t('hero.line1')} ${t('hero.line2')}`,
  ogDescription: () => t('hero.lead'),
  ogType: 'website',
  ogUrl: 'https://linoa-pc.github.io/',
})
</script>

<template>
  <main>
    <LandingHero />
    <LandingTicker />
    <LandingManifesto />
    <LandingSystem />
    <LandingCapabilities />
    <LandingProtocol />
    <LandingStatus />
    <LandingCta />
  </main>
</template>
