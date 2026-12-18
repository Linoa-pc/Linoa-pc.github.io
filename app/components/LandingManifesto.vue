<script setup lang="ts">
const { t } = useI18n()
const principles = computed(() =>
  [1, 2, 3, 4, 5].map((n) => ({
    num: `0${n}`,
    title: t(`manifesto.p${n}t`),
    body: t(`manifesto.p${n}b`),
  })),
)
</script>

<template>
  <section id="manifesto" class="section manifesto">
    <div class="container-wide">
      <div class="manifesto-grid">
        <div class="manifesto-intro" v-reveal>
          <div class="section-kicker">{{ t('manifesto.kicker') }}</div>
          <h2 class="section-title">{{ t('manifesto.title') }}</h2>
          <p class="section-lead">{{ t('manifesto.lead') }}</p>
          <aside class="manifesto-note">
            <div class="note-label">{{ t('manifesto.asideLabel') }}</div>
            <p>{{ t('manifesto.asideText') }}</p>
          </aside>
        </div>

        <ol class="principle-list">
          <li
            v-for="(item, i) in principles"
            :key="item.num"
            class="principle-row"
            v-reveal="i * 70"
          >
            <span class="principle-num">{{ item.num }}</span>
            <div class="principle-copy">
              <h3>{{ item.title }}</h3>
              <p>{{ item.body }}</p>
            </div>
            <span class="principle-line" aria-hidden="true" />
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
