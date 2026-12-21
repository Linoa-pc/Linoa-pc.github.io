<script setup lang="ts">
const { t, locale } = useI18n()

const releasesUrl = 'https://github.com/Linoa-pc/linoa-native/releases/latest'
const releasesAllUrl = 'https://github.com/Linoa-pc/linoa-native/releases'
const sourceUrl = 'https://github.com/Linoa-pc/linoa-native'

const docsHome = computed(() => docsPath(locale.value))
const seoTitle = () => `${t('download.title')} — ${t('brand.name')}`
const seoDescription = () => t('download.lead')

useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogSiteName: () => t('brand.name'),
  ogType: 'website',
  ogUrl: 'https://linoa-pc.github.io/download',
})
</script>

<template>
  <main class="download-page">
    <section class="download-hero">
      <div class="container-wide download-hero-inner">
        <div class="section-kicker">{{ t('download.kicker') }}</div>
        <h1>{{ t('download.title') }}</h1>
        <p class="download-lead">{{ t('download.lead') }}</p>
        <div class="download-actions">
          <a class="btn btn-primary btn-lg" :href="releasesUrl" target="_blank" rel="noopener">
            {{ t('download.latest') }} ↗
          </a>
          <a class="btn btn-outline btn-lg" :href="sourceUrl" target="_blank" rel="noopener">
            {{ t('download.source') }} ↗
          </a>
        </div>
      </div>
    </section>

    <section class="download-section">
      <div class="container-wide">
        <p class="download-caveat">{{ t('download.testingNote') }}</p>
        <div class="download-grid">
          <article class="download-card">
            <div class="download-card-icon">WIN</div>
            <h2>{{ t('download.windowsTitle') }}</h2>
            <p>{{ t('download.windowsBody') }}</p>
            <div class="download-status ok">{{ t('download.windowsStatus') }}</div>
            <a class="btn btn-outline" :href="releasesUrl" target="_blank" rel="noopener">
              {{ t('download.windowsBtn') }} ↗
            </a>
          </article>
          <article class="download-card">
            <div class="download-card-icon">MAC</div>
            <h2>{{ t('download.macTitle') }}</h2>
            <p>{{ t('download.macBody') }}</p>
            <div class="download-status warn">{{ t('download.macStatus') }}</div>
            <a class="btn btn-outline" :href="releasesUrl" target="_blank" rel="noopener">
              {{ t('download.macBtn') }} ↗
            </a>
          </article>
          <article class="download-card">
            <div class="download-card-icon">LIN</div>
            <h2>{{ t('download.linuxTitle') }}</h2>
            <p>{{ t('download.linuxBody') }}</p>
            <div class="download-status warn">{{ t('download.linuxStatus') }}</div>
            <a class="btn btn-outline" :href="releasesUrl" target="_blank" rel="noopener">
              {{ t('download.linuxBtn') }} ↗
            </a>
          </article>
          <article class="download-card">
            <div class="download-card-icon">AND</div>
            <h2>{{ t('download.androidTitle') }}</h2>
            <p>{{ t('download.androidBody') }}</p>
            <div class="download-status warn">{{ t('download.androidStatus') }}</div>
            <a class="btn btn-outline" :href="releasesUrl" target="_blank" rel="noopener">
              {{ t('download.androidBtn') }} ↗
            </a>
          </article>
        </div>
        <p class="download-ios-note">{{ t('download.iosNote') }}</p>
      </div>
    </section>

    <section class="download-section">
      <div class="container-wide download-features">
        <div>
          <div class="section-kicker">{{ t('download.featuresKicker') }}</div>
          <h2 class="section-title">{{ t('download.featuresTitle') }}</h2>
        </div>
        <div class="download-feature-list">
          <article class="download-feature">
            <h3>{{ t('download.feat1t') }}</h3>
            <p>{{ t('download.feat1b') }}</p>
          </article>
          <article class="download-feature">
            <h3>{{ t('download.feat2t') }}</h3>
            <p>{{ t('download.feat2b') }}</p>
          </article>
          <article class="download-feature">
            <h3>{{ t('download.feat3t') }}</h3>
            <p>{{ t('download.feat3b') }}</p>
          </article>
          <article class="download-feature">
            <h3>{{ t('download.feat4t') }}</h3>
            <p>{{ t('download.feat4b') }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="download-section">
      <div class="container-wide">
        <div class="download-note">
          <div>
            <h2>{{ t('download.noteTitle') }}</h2>
            <p>{{ t('download.noteBody') }}</p>
          </div>
          <div class="download-note-links">
            <a :href="releasesAllUrl" target="_blank" rel="noopener">{{ t('download.allReleases') }} ↗</a>
            <NuxtLink :to="`${docsHome}/self-hosting`">{{ t('download.selfHost') }} →</NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
