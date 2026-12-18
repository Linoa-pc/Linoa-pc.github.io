<script setup lang="ts">
interface TocLink {
  id: string
  text: string
  depth: number
  children?: TocLink[]
}

const { t, locale } = useI18n()
const route = useRoute()

const slug = computed(() => docSlugFromPath(route.path))
const collectionName = computed<'docs' | 'docsJa'>(() => (locale.value === 'ja' ? 'docsJa' : 'docs'))
const navItem = computed(() => docNavItemBySlug(slug.value))
const sidebarOpen = ref(false)
const activeHeading = ref('')
let tocObserver: IntersectionObserver | null = null

const pathCandidates = computed(() => {
  const clean = route.path.replace(/\/+$/, '') || '/'
  const base = locale.value === 'ja' ? '/ja/docs' : '/docs'
  if (clean === base) return [base, `${base}/`]
  return [clean, `${clean}/`]
})

const { data: page } = await useAsyncData(`doc:${locale.value}:${route.path}`, async () => {
  for (const p of pathCandidates.value) {
    const res = await queryCollection(collectionName.value).path(p).first()
    if (res) return res
  }
  return null
})

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Documentation page not found', fatal: true })
}

const currentLabel = computed(() => {
  if (!slug.value) return t('docs.breadcrumbHome')
  const key = navItem.value?.navKey
  return key ? t(`docs.${key}`) : page.value?.title || ''
})

useSeoMeta({
  title: () => `${page.value?.title || 'Docs'} — Linoa Docs`,
  description: () => page.value?.description || '',
  ogTitle: () => `${page.value?.title || 'Docs'} — Linoa Docs`,
  ogDescription: () => page.value?.description || '',
  ogType: 'article',
})

const pager = computed(() => docPager(locale.value, slug.value))

const toc = computed<TocLink[]>(() => {
  const body = page.value?.body as { toc?: { links?: TocLink[] } } | undefined
  return body?.toc?.links ?? []
})

function docsLink(itemSlug: string) {
  return docsPath(locale.value, itemSlug)
}

function setupTocObserver() {
  tocObserver?.disconnect()
  if (typeof document === 'undefined') return
  const headings = Array.from(document.querySelectorAll('.prose h2[id], .prose h3[id]')) as HTMLElement[]
  if (!headings.length) return
  tocObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          activeHeading.value = entry.target.id
          break
        }
      }
    },
    { rootMargin: '-96px 0px -68% 0px', threshold: 0 },
  )
  headings.forEach((h) => tocObserver?.observe(h))
}

watch(
  () => route.fullPath,
  async () => {
    sidebarOpen.value = false
    activeHeading.value = ''
    await nextTick()
    setupTocObserver()
  },
)

watch(
  () => page.value,
  async () => {
    await nextTick()
    setupTocObserver()
  },
)

onMounted(setupTocObserver)
onBeforeUnmount(() => tocObserver?.disconnect())
</script>

<template>
  <div class="docs-layout container-wide">
    <aside class="docs-sidebar" :class="{ open: sidebarOpen }" data-pagefind-ignore>
      <div class="docs-sidebar-head">
        <NuxtLink :to="locale === 'ja' ? '/ja' : '/'" class="docs-back">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          {{ t('docs.back') }}
        </NuxtLink>
        <div class="docs-version">
          <span class="status-dot" />
          {{ t('docs.versionBadge') }}
        </div>
      </div>

      <nav class="docs-nav" aria-label="Documentation">
        <div v-for="group in DOC_GROUPS" :key="group.key" class="docs-nav-group">
          <div class="docs-nav-label">{{ t(`docs.${group.key}`) }}</div>
          <NuxtLink
            v-for="item in group.items"
            :key="item.slug"
            :to="docsLink(item.slug)"
            class="docs-nav-link"
            :class="{ active: slug === item.slug }"
            :aria-current="slug === item.slug ? 'page' : undefined"
            @click="sidebarOpen = false"
          >
            <span class="docs-nav-dot" />
            {{ t(`docs.${item.navKey}`) }}
          </NuxtLink>
        </div>
      </nav>

      <div class="docs-sidebar-foot">
        <a href="https://github.com/Linoa-pc" target="_blank" rel="noopener">GitHub ↗</a>
        <NuxtLink :to="locale === 'ja' ? '/' : '/ja'" lang="ja">{{ locale === 'ja' ? 'English' : '日本語' }}</NuxtLink>
      </div>
    </aside>

    <div class="docs-main">
      <div class="docs-mobile-bar">
        <button type="button" class="docs-menu-btn" :aria-expanded="sidebarOpen" @click="sidebarOpen = !sidebarOpen">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          {{ t('docs.menu') }}
        </button>
        <span>{{ currentLabel }}</span>
      </div>

      <nav class="docs-breadcrumb" aria-label="Breadcrumb" data-pagefind-ignore>
        <NuxtLink :to="docsLink('')">{{ t('docs.breadcrumbDocs') }}</NuxtLink>
        <template v-if="slug">
          <span class="sep">/</span>
          <span>{{ currentLabel }}</span>
        </template>
      </nav>

      <article class="docs-article" data-pagefind-body>
        <header class="docs-article-head">
          <div class="docs-kicker">{{ t('docs.versionBadge') }}</div>
          <h1>{{ page?.title }}</h1>
          <p v-if="page?.lead" class="doc-lead">{{ page?.lead }}</p>
        </header>
        <ContentRenderer :value="page!" class="prose" />
      </article>

      <nav class="doc-pager" aria-label="Pagination" data-pagefind-ignore>
        <NuxtLink v-if="pager.prev" :to="docsLink(pager.prev.slug)" class="pager-link prev">
          <span class="pager-dir">← {{ t('docs.prev') }}</span>
          <span class="pager-title">{{ t(`docs.${pager.prev.navKey}`) }}</span>
        </NuxtLink>
        <span v-else />
        <NuxtLink v-if="pager.next" :to="docsLink(pager.next.slug)" class="pager-link next">
          <span class="pager-dir">{{ t('docs.next') }} →</span>
          <span class="pager-title">{{ t(`docs.${pager.next.navKey}`) }}</span>
        </NuxtLink>
      </nav>
    </div>

    <aside v-if="toc.length" class="docs-toc" data-pagefind-ignore>
      <div class="docs-toc-label">{{ t('docs.onThisPage') }}</div>
      <ul>
        <li v-for="link in toc" :key="link.id">
          <a :href="`#${link.id}`" :class="{ active: activeHeading === link.id }">{{ link.text }}</a>
          <ul v-if="link.children?.length" class="toc-sub">
            <li v-for="child in link.children" :key="child.id">
              <a :href="`#${child.id}`" :class="{ active: activeHeading === child.id }">{{ child.text }}</a>
            </li>
          </ul>
        </li>
      </ul>
    </aside>
  </div>
</template>
