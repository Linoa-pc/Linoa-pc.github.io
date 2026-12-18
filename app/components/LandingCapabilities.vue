<script setup lang="ts">
const { t } = useI18n()

const cards = computed(() =>
  [1, 2, 3, 4, 5, 6].map((n) => ({
    id: n,
    tag: t(`capabilities.c${n}tag`),
    title: t(`capabilities.c${n}t`),
    body: t(`capabilities.c${n}b`),
    items: [t(`capabilities.c${n}l1`), t(`capabilities.c${n}l2`), t(`capabilities.c${n}l3`), t(`capabilities.c${n}l4`)],
    span: n === 1 || n === 2 ? 'wide' : 'normal',
  })),
)

function onPointerMove(e: PointerEvent) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  el.style.setProperty('--my', `${e.clientY - rect.top}px`)
}
</script>

<template>
  <section id="capabilities" class="section capabilities">
    <div class="container-wide">
      <div class="section-head" v-reveal>
        <div>
          <div class="section-kicker">{{ t('capabilities.kicker') }}</div>
          <h2 class="section-title">{{ t('capabilities.title') }}</h2>
        </div>
        <p class="section-lead">{{ t('capabilities.lead') }}</p>
      </div>

      <div class="cap-grid">
        <article
          v-for="(card, i) in cards"
          :key="card.id"
          class="cap-card"
          :class="`cap-${card.id} ${card.span}`"
          v-reveal="i * 60"
          @pointermove="onPointerMove"
        >
          <div class="cap-top">
            <span class="cap-tag">{{ card.tag }}</span>
            <span class="cap-index">0{{ card.id }}</span>
          </div>
          <h3>{{ card.title }}</h3>
          <p>{{ card.body }}</p>
          <ul class="cap-tags">
            <li v-for="item in card.items" :key="item">{{ item }}</li>
          </ul>

          <!-- Card visuals -->
          <div v-if="card.id === 1" class="cap-visual chat-visual" aria-hidden="true">
            <div class="mini-bubble">
              <span class="mini-avatar a">A</span>
              <div>
                <div class="mini-meta">Alice <span>· {{ t('capabilities.chat1server') }}</span></div>
                <div class="mini-text">{{ t('capabilities.chat1text') }}</div>
              </div>
            </div>
            <div class="mini-bubble offset">
              <span class="mini-avatar b">B</span>
              <div>
                <div class="mini-meta">Bob <span>· {{ t('capabilities.chat2server') }}</span></div>
                <div class="mini-text">{{ t('capabilities.chat2text') }}</div>
              </div>
            </div>
          </div>

          <div v-else-if="card.id === 2" class="cap-visual dm-visual" aria-hidden="true">
            <div class="dm-lock-row">
              <span class="dm-lock">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              </span>
              <span class="dm-badge">{{ t('capabilities.dmBadge') }}</span>
            </div>
            <div class="dm-bubble">{{ t('capabilities.dmText') }}</div>
            <div class="dm-cipher">ciphertext · a1f3…9c2e</div>
          </div>

          <div v-else-if="card.id === 3" class="cap-visual voice-visual" aria-hidden="true">
            <div class="voice-head">
              <span>{{ t('capabilities.voiceLabel') }}</span>
              <span class="voice-live"><i />{{ t('capabilities.voiceLive') }}</span>
            </div>
            <div class="voice-row">
              <div class="voice-avatars"><span>A</span><span>B</span><span>C</span></div>
              <div class="voice-bars"><i v-for="n in 7" :key="n" :style="{ '--bar': n }" /></div>
            </div>
          </div>

          <div v-else-if="card.id === 4" class="cap-visual term-visual" aria-hidden="true">
            <div class="term-line"><span class="term-prompt">$</span> linoa-server -server chat.example.org</div>
            <div class="term-line"><span class="term-ok">ok</span> key_01… · identity pinned · sqlite ready</div>
            <div class="term-line"><span class="term-dim">#</span> backup · metrics · audit log</div>
          </div>

          <div v-else-if="card.id === 5" class="cap-visual client-visual" aria-hidden="true">
            <div class="client-window">
              <div class="client-window-bar"><i /><i /><i /></div>
              <div class="client-window-body">
                <span class="client-chip mint">Web</span>
                <span class="client-chip">PWA</span>
                <span class="client-chip">Tauri</span>
                <span class="client-chip violet">Mobile</span>
              </div>
            </div>
          </div>

          <div v-else-if="card.id === 6" class="cap-visual audit-visual" aria-hidden="true">
            <div class="audit-line"><span>{{ t('capabilities.adminLines') }}</span><span class="audit-ok">{{ t('capabilities.adminOk') }}</span></div>
            <div class="audit-bars"><span /><span /><span /><span /><span /></div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
