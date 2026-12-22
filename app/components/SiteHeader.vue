<script setup lang="ts">
const { t, locale } = useI18n()
const route = useRoute()
const searchOpen = useState('search-open', () => false)
const scrolled = ref(false)
const menuOpen = ref(false)

const homeBase = computed(() => (locale.value === 'ja' ? '/ja' : '/'))
const docsHome = computed(() => docsPath(locale.value))
const downloadPath = computed(() => (locale.value === 'ja' ? '/ja/download' : '/download'))
const altLocale = computed(() => (locale.value === 'ja' ? 'en' : 'ja'))
const altPath = computed(() => {
  const p = route.path.replace(/\/+$/, '') || '/'
  if (p === '/docs') return '/ja/docs'
  if (p === '/ja/docs') return '/docs'
  if (p === '/download') return '/ja/download'
  if (p === '/ja/download') return '/download'
  if (p.startsWith('/docs/')) return `/ja/docs/${p.slice('/docs/'.length)}`
  if (p.startsWith('/ja/docs/')) return `/docs/${p.slice('/ja/docs/'.length)}`
  if (locale.value === 'ja') return '/'
  return '/ja'
})

const navItems = computed(() => [
  { href: `${homeBase.value}#manifesto`, label: t('nav.manifesto') },
  { href: `${homeBase.value}#system`, label: t('nav.system') },
  { href: `${homeBase.value}#capabilities`, label: t('nav.capabilities') },
  { href: `${homeBase.value}#protocol`, label: t('nav.protocol') },
  { href: `${homeBase.value}#status`, label: t('nav.status') },
  { href: downloadPath.value, label: t('nav.download'), download: true },
  { href: docsHome.value, label: t('nav.docs'), docs: true },
])

function onScroll() {
  scrolled.value = window.scrollY > 12
}

function openSearch() {
  menuOpen.value = false
  searchOpen.value = true
}

function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
  }
  if (e.key === 'Escape' && menuOpen.value) menuOpen.value = false
}

watch(() => route.fullPath, () => {
  menuOpen.value = false
})

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled, 'menu-open': menuOpen }">
    <div class="header-inner container-wide">
      <NuxtLink :to="homeBase" class="brand" :aria-label="`${t('brand.name')} ${t('brand.reading')}`">
        <span class="brand-mark"><img src="/icon-192.png" alt="" width="34" height="34" /></span>
        <span class="brand-text">
          <span class="brand-word">{{ t('brand.name') }}</span>
          <span class="brand-reading" lang="ja">{{ t('brand.reading') }}</span>
        </span>
        <span class="brand-version">v0.3.0</span>
      </NuxtLink>

      <nav class="desktop-nav" aria-label="Primary">
        <NuxtLink
          v-for="item in navItems"
          :key="item.href"
          :to="item.href"
          :class="{ active: (item.docs && route.path.includes('/docs')) || (item.download && route.path.includes('/download')) }"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="header-tools">
        <button class="search-trigger" type="button" :aria-label="t('docs.searchOpen')" @click="openSearch">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <span class="search-trigger-label">{{ t('nav.search') }}</span>
          <kbd>⌘K</kbd>
        </button>

        <div class="lang-switch" role="group" aria-label="Language">
          <NuxtLink :to="altLocale === 'en' ? altPath : route.path" :class="{ active: locale === 'en' }" :aria-current="locale === 'en' ? 'true' : undefined">EN</NuxtLink>
          <NuxtLink :to="altLocale === 'ja' ? altPath : route.path" :class="{ active: locale === 'ja' }" lang="ja" :aria-current="locale === 'ja' ? 'true' : undefined">日本語</NuxtLink>
        </div>

        <a class="header-icon-link" href="https://github.com/Linoa-pc" target="_blank" rel="noopener" :aria-label="t('nav.github')">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.35.77 1.05.77 2.12 0 1.53-.01 2.77-.01 3.15 0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
          </svg>
        </a>

        <button class="menu-toggle" type="button" :aria-label="menuOpen ? t('nav.closeMenu') : t('nav.menu')" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
          <span class="menu-lines" :class="{ open: menuOpen }"><i /><i /></span>
        </button>
      </div>
    </div>

    <Transition name="menu">
      <div v-if="menuOpen" class="mobile-menu">
        <nav aria-label="Mobile">
          <NuxtLink v-for="item in navItems" :key="item.href" :to="item.href" class="mobile-link">
            <span>{{ item.label }}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </NuxtLink>
        </nav>
        <div class="mobile-menu-foot">
          <button class="btn btn-outline" type="button" @click="openSearch">
            {{ t('docs.searchOpen') }}
          </button>
          <a class="btn btn-outline" href="https://github.com/Linoa-pc" target="_blank" rel="noopener">{{ t('nav.github') }} ↗</a>
          <div class="lang-switch mobile-lang">
            <NuxtLink :to="altLocale === 'en' ? altPath : route.path" :class="{ active: locale === 'en' }">EN</NuxtLink>
            <NuxtLink :to="altLocale === 'ja' ? altPath : route.path" :class="{ active: locale === 'ja' }" lang="ja">日本語</NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>
