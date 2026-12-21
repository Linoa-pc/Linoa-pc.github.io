<script setup lang="ts">
const { t, locale } = useI18n()
const year = new Date().getFullYear()
const docs = (slug = '') => docsPath(locale.value, slug)
const home = computed(() => (locale.value === 'ja' ? '/ja' : '/'))
</script>

<template>
  <footer class="site-footer" data-pagefind-ignore>
    <div class="container-wide">
      <div class="footer-main">
        <div class="footer-brand-col">
          <NuxtLink :to="home" class="brand footer-brand-link">
            <span class="brand-mark"><img src="/icon-192.png" alt="" width="30" height="30" /></span>
            <span class="brand-text">
              <span class="brand-word">{{ t('brand.name') }}</span>
              <span class="brand-reading" lang="ja">{{ t('brand.reading') }}</span>
            </span>
          </NuxtLink>
          <p class="footer-tagline">{{ t('brand.tagline') }}</p>
          <p class="footer-catchphrase">{{ t('brand.catchphrase') }}</p>
          <p class="footer-description">{{ t('brand.description') }}</p>
          <p class="footer-blurb">{{ t('footer.blurb') }}</p>
          <div class="footer-badge">
            <span class="status-dot" />
            {{ t('docs.versionBadge') }}
          </div>
        </div>

        <div class="footer-links">
          <div class="footer-col">
            <h4>{{ t('footer.docsTitle') }}</h4>
            <NuxtLink :to="docs()">{{ t('footer.docsIntro') }}</NuxtLink>
            <NuxtLink :to="docs('architecture')">{{ t('footer.docsArch') }}</NuxtLink>
            <NuxtLink :to="docs('federation')">{{ t('footer.docsFederation') }}</NuxtLink>
            <NuxtLink :to="docs('security')">{{ t('footer.docsSecurity') }}</NuxtLink>
            <NuxtLink :to="docs('self-hosting')">{{ t('footer.docsSelfHost') }}</NuxtLink>
          </div>
          <div class="footer-col">
            <h4>{{ t('footer.projectTitle') }}</h4>
            <NuxtLink :to="docs('protocol')">{{ t('footer.docsProtocol') }}</NuxtLink>
            <NuxtLink :to="docs('roadmap')">{{ t('footer.docsRoadmap') }}</NuxtLink>
            <NuxtLink :to="docs('contributing')">{{ t('footer.docsContributing') }}</NuxtLink>
            <NuxtLink :to="locale === 'ja' ? '/ja/download' : '/download'">{{ t('footer.download') }}</NuxtLink>
            <a href="https://github.com/Linoa-pc" target="_blank" rel="noopener">{{ t('footer.github') }} ↗</a>
            <a href="https://github.com/Linoa-pc/Linoa-pc.github.io/blob/main/LICENSE" target="_blank" rel="noopener">{{ t('footer.license') }}</a>
          </div>
          <div class="footer-col">
            <h4>{{ t('footer.languageTitle') }}</h4>
            <NuxtLink :to="locale === 'ja' ? '/' : '/ja'">{{ locale === 'ja' ? 'English' : '日本語' }}</NuxtLink>
            <NuxtLink :to="home + '#manifesto'">{{ t('nav.manifesto') }}</NuxtLink>
            <NuxtLink :to="home + '#protocol'">{{ t('nav.protocol') }}</NuxtLink>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© {{ year }} {{ t('footer.copyright') }}</span>
        <span class="mono">{{ t('footer.site') }}</span>
      </div>
    </div>
  </footer>
</template>
