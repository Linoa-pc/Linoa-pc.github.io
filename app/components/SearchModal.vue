<script setup lang="ts">
const { t } = useI18n()
const open = useState('search-open', () => false)
const query = ref('')
const results = ref<{ url: string; title: string; excerpt: string }[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const searched = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)

type PagefindModule = {
  options: (opts: Record<string, unknown>) => Promise<void>
  search: (q: string) => Promise<{ results: { data: () => Promise<{ url: string; excerpt: string; meta?: { title?: string } }> }[] }>
}

let pagefind: PagefindModule | null = null
let pagefindFailed = false
let timer: ReturnType<typeof setTimeout> | null = null
let searchSeq = 0

async function getPagefind(): Promise<PagefindModule | null> {
  if (pagefind) return pagefind
  if (pagefindFailed) return null
  try {
    const importer = new Function('p', 'return import(p)') as (p: string) => Promise<PagefindModule>
    const mod = await importer('/pagefind/pagefind.js')
    await mod.options({ excerptLength: 26 })
    pagefind = mod
    return mod
  } catch {
    pagefindFailed = true
    return null
  }
}

async function runSearch(q: string) {
  const seq = ++searchSeq
  const term = q.trim()
  if (!term) {
    results.value = []
    searched.value = false
    error.value = null
    loading.value = false
    return
  }
  loading.value = true
  searched.value = true
  error.value = null
  const pf = await getPagefind()
  if (seq !== searchSeq) return
  if (!pf) {
    loading.value = false
    results.value = []
    error.value = t('docs.searchUnavailable')
    return
  }
  try {
    const search = await pf.search(term)
    const slice = search.results.slice(0, 12)
    const data = await Promise.all(slice.map((r) => r.data()))
    if (seq !== searchSeq) return
    results.value = data.map((d) => ({
      url: d.url,
      title: d.meta?.title || d.url,
      excerpt: d.excerpt || '',
    }))
  } catch {
    if (seq === searchSeq) {
      error.value = t('docs.searchUnavailable')
      results.value = []
    }
  } finally {
    if (seq === searchSeq) loading.value = false
  }
}

function close() {
  open.value = false
}

function onInput() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => void runSearch(query.value), 140)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    e.preventDefault()
    close()
  }
}

watch(open, async (isOpen) => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('search-open', isOpen)
  }
  if (isOpen) {
    await nextTick()
    inputEl.value?.focus()
    if (query.value.trim()) void runSearch(query.value)
  }
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (timer) clearTimeout(timer)
  if (typeof document !== 'undefined') document.documentElement.classList.remove('search-open')
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="search-overlay" role="presentation" @click.self="close">
        <section class="search-dialog" role="dialog" aria-modal="true" :aria-label="t('docs.searchOpen')">
          <div class="search-bar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5" />
            </svg>
            <input
              ref="inputEl"
              v-model="query"
              type="search"
              autocomplete="off"
              spellcheck="false"
              :placeholder="t('docs.searchPlaceholder')"
              :aria-label="t('docs.searchPlaceholder')"
              @input="onInput"
            />
            <button type="button" class="search-close" :aria-label="t('docs.searchClose')" @click="close">ESC</button>
          </div>

          <div class="search-body">
            <template v-if="loading">
              <p class="search-state">{{ t('docs.searchLoading') }}</p>
            </template>
            <template v-else-if="error">
              <p class="search-state search-error">{{ error }}</p>
            </template>
            <template v-else-if="!searched">
              <div class="search-empty">
                <p class="search-hint">{{ t('docs.searchHint') }}</p>
                <p class="search-tip">{{ t('docs.searchEmpty') }}</p>
              </div>
            </template>
            <template v-else-if="results.length === 0">
              <p class="search-state">{{ t('docs.searchNoResults', { query }) }}</p>
            </template>
            <template v-else>
              <div class="search-count">{{ t('docs.searchResults', { count: results.length }) }}</div>
              <ul class="search-results">
                <li v-for="r in results" :key="r.url">
                  <a :href="r.url" class="search-result" @click="close">
                    <span class="search-result-title">{{ r.title }}</span>
                    <span class="search-result-excerpt" v-html="r.excerpt" />
                    <span class="search-result-url">{{ r.url.replace(/\/$/, '') }}</span>
                  </a>
                </li>
              </ul>
            </template>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>
