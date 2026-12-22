<script setup lang="ts">
const { t, locale } = useI18n()
const reduceMotion = ref(false)

onMounted(() => {
  reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

const docsHome = computed(() => docsPath(locale.value, ''))
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero-backdrop" aria-hidden="true">
      <div class="hero-grid-lines" />
      <div class="hero-glow hero-glow-a" />
      <div class="hero-glow hero-glow-b" />
    </div>

    <div class="container-wide hero-inner">
      <div class="hero-copy">
        <div class="hero-kicker anim-rise" style="--d: 40ms">
          <span class="status-dot" />
          {{ t('hero.kicker') }}
        </div>

        <div class="hero-brand anim-rise" style="--d: 100ms">
          <span class="hero-brand-name">{{ t('brand.name') }}</span>
          <span class="hero-brand-reading" lang="ja">{{ t('brand.reading') }}</span>
          <span class="hero-brand-sep" aria-hidden="true" />
          <span class="hero-brand-tagline">{{ t('brand.tagline') }}</span>
        </div>

        <h1 id="hero-title" class="hero-title">
          <span class="hero-line"><span class="hero-line-inner" style="--d: 160ms">{{ t('hero.line1') }}</span></span>
          <span class="hero-line"><span class="hero-line-inner" style="--d: 250ms">{{ t('hero.line2') }}</span></span>
          <span class="hero-line"><span class="hero-line-inner accent" style="--d: 340ms">{{ t('hero.line3') }}</span></span>
        </h1>

        <p class="hero-description anim-rise" style="--d: 420ms">{{ t('hero.description') }}</p>
        <p class="hero-lead anim-rise" style="--d: 470ms">{{ t('hero.lead') }}</p>

        <div class="hero-actions anim-rise" style="--d: 560ms">
          <NuxtLink :to="docsHome" class="btn btn-primary">
            {{ t('hero.primary') }}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </NuxtLink>
          <NuxtLink :to="`${docsHome}/self-hosting`" class="btn btn-outline">{{ t('hero.secondary') }}</NuxtLink>
          <a href="https://github.com/Linoa-pc" target="_blank" rel="noopener" class="btn btn-ghost">
            {{ t('hero.tertiary') }}
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <dl class="hero-meta anim-rise" style="--d: 650ms">
          <div>
            <dt>{{ t('hero.stat1a') }}</dt>
            <dd>{{ t('hero.stat1b') }}</dd>
          </div>
          <div>
            <dt>{{ t('hero.stat2a') }}</dt>
            <dd>{{ t('hero.stat2b') }}</dd>
          </div>
          <div>
            <dt>{{ t('hero.stat3a') }}</dt>
            <dd>{{ t('hero.stat3b') }}</dd>
          </div>
          <div>
            <dt>{{ t('hero.stat4a') }}</dt>
            <dd>{{ t('hero.stat4b') }}</dd>
          </div>
        </dl>
      </div>

      <div class="hero-visual anim-rise" style="--d: 280ms" aria-hidden="true">
        <div class="topology-card">
          <div class="topology-head">
            <div class="traffic"><i /><i /><i /></div>
            <span class="topology-title">{{ t('hero.diagramTitle') }}</span>
            <span class="topology-live"><span class="status-dot" />v0.3.0</span>
          </div>

          <div class="topology-map">
            <svg viewBox="0 0 500 400" preserveAspectRatio="none" class="topology-svg">
              <defs>
                <filter id="packet-glow" x="-200%" y="-200%" width="500%" height="500%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <circle cx="250" cy="205" r="170" class="orbit" />
              <circle cx="250" cy="205" r="245" class="orbit orbit-faint" />
              <path d="M90 320 L215 235" class="link link-soft" />
              <path d="M215 235 L385 115" class="link link-primary" />
              <path d="M385 115 L385 310" class="link link-primary" />
              <path d="M215 235 L385 310" class="link link-soft" />
              <circle cx="90" cy="320" r="3.5" fill="#9aa2ad" />
              <circle cx="215" cy="235" r="4" fill="#8bf3e6" />
              <circle cx="385" cy="115" r="4" fill="#8bf3e6" />
              <circle cx="385" cy="310" r="4" fill="#a596ff" />
              <template v-if="!reduceMotion">
                <circle r="4.5" fill="#8bf3e6" filter="url(#packet-glow)">
                  <animateMotion dur="3.2s" repeatCount="indefinite" path="M215 235 L385 115" />
                </circle>
                <circle r="3.5" fill="#a596ff" filter="url(#packet-glow)">
                  <animateMotion dur="4s" begin="1.1s" repeatCount="indefinite" path="M385 115 L385 310" />
                </circle>
                <circle r="3" fill="#9aa2ad" filter="url(#packet-glow)">
                  <animateMotion dur="5s" begin="0.4s" repeatCount="indefinite" path="M90 320 L215 235" />
                </circle>
              </template>
            </svg>

            <div class="topo-node node-client" style="left: 18%; top: 80%">
              <div class="topo-dot">C</div>
              <div class="topo-label">
                <strong>{{ t('system.nodeClient') }}</strong>
                <span>{{ t('system.nodeClientSub') }}</span>
              </div>
            </div>
            <div class="topo-node node-home" style="left: 43%; top: 59%">
              <div class="topo-dot">B</div>
              <div class="topo-label">
                <strong>{{ t('system.nodeHome') }}</strong>
                <span>server-b.example</span>
              </div>
            </div>
            <div class="topo-node node-host" style="left: 77%; top: 29%">
              <div class="topo-ring" />
              <div class="topo-dot">A</div>
              <div class="topo-label">
                <strong>{{ t('system.nodeHost') }}</strong>
                <span>server-a.example</span>
              </div>
            </div>
            <div class="topo-node node-replica" style="left: 77%; top: 78%">
              <div class="topo-dot">D</div>
              <div class="topo-label">
                <strong>{{ t('system.nodeReplica') }}</strong>
                <span>server-c.example</span>
              </div>
            </div>

            <div class="topo-legend">
              <span class="legend-chip"><i class="chip-mint" />{{ t('hero.diagramSignal') }}</span>
              <span class="legend-chip"><i class="chip-violet" />{{ t('hero.diagramSignal2') }}</span>
            </div>
          </div>

          <div class="topology-foot">
            <span>{{ t('hero.diagramFoot') }}</span>
            <span class="mono">linoa-s2s-v1</span>
          </div>
        </div>

        <div class="hero-e2ee">
          <span class="hero-e2ee-icon">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
          </span>
          <span>
            <strong>{{ t('hero.e2eeTitle') }}</strong>
            <small>{{ t('hero.e2eeSub') }}</small>
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
