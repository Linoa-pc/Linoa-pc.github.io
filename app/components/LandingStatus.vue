<script setup lang="ts">
const { t, locale } = useI18n()
const roadmapPath = computed(() => `${docsPath(locale.value, '')}/roadmap`)
const columns = computed(() => [
  { tone: 'live', title: t('status.col1t'), count: 7, prefix: 'col1l' },
  { tone: 'next', title: t('status.col2t'), count: 6, prefix: 'col2l' },
  { tone: 'later', title: t('status.col3t'), count: 5, prefix: 'col3l' },
])
</script>

<template>
  <section id="status" class="section status-section">
    <div class="container-wide">
      <div class="section-head" v-reveal>
        <div>
          <div class="section-kicker">{{ t('status.kicker') }}</div>
          <h2 class="section-title">{{ t('status.title') }}</h2>
        </div>
        <p class="section-lead">{{ t('status.lead') }}</p>
      </div>

      <div class="status-grid">
        <article
          v-for="(col, ci) in columns"
          :key="col.tone"
          class="status-col"
          :class="col.tone"
          v-reveal="ci * 90"
        >
          <div class="status-col-head">
            <span class="status-col-dot" />
            <h3>{{ col.title }}</h3>
          </div>
          <ul>
            <li v-for="n in col.count" :key="n">
              <span class="status-bullet" aria-hidden="true" />
              {{ t(`status.${col.prefix}${n}`) }}
            </li>
          </ul>
        </article>
      </div>

      <div class="status-foot" v-reveal>
        <NuxtLink :to="roadmapPath" class="text-link">
          {{ t('status.roadmapLink') }}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
