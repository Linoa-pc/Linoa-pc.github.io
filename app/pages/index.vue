<script setup lang="ts">
const { t } = useI18n()

const seoTitle = () => `${t('brand.name')}（${t('brand.reading')}） — ${t('brand.tagline')}`
const seoDescription = () => `${t('brand.description')} ${t('brand.catchphrase')}`

useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogSiteName: () => t('brand.name'),
  ogType: 'website',
  ogUrl: 'https://linoa-pc.github.io/',
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Linoa',
        alternateName: 'リノア',
        slogan: 'Connect Without Boundaries.',
        description: 'An Open Source Federated Communication Platform. Your Community. Your Server. Your Freedom.',
        applicationCategory: 'CommunicationApplication',
        operatingSystem: 'Web, Windows, macOS, Linux, Android',
        license: 'https://www.gnu.org/licenses/agpl-3.0.html',
        url: 'https://linoa-pc.github.io/',
        author: { '@type': 'Organization', name: 'Studio NØSa' },
      }),
    },
  ],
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
