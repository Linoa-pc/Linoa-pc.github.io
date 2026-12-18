<script setup lang="ts">
const { t, locale } = useI18n()
const activeTab = ref(0)

interface CodeTab {
  labelKey: string
  noteKey: string
  html: string
}

const tabs: CodeTab[] = [
  {
    labelKey: 'protocol.tabEvent',
    noteKey: 'protocol.codeEventNote',
    html: `<span class="p">{</span>
  <span class="k">"event_id"</span><span class="p">:</span> <span class="s">"evt_01JCKZ8Q4M2X9R7T3V5W6Y8B2D"</span><span class="p">,</span>
  <span class="k">"community_id"</span><span class="p">:</span> <span class="s">"com_01JCKZ8Q4M2X9R7T3V5W6Y8B3E"</span><span class="p">,</span>
  <span class="k">"seq"</span><span class="p">:</span> <span class="n">42</span><span class="p">,</span>
  <span class="k">"type"</span><span class="p">:</span> <span class="s">"message.created"</span><span class="p">,</span>
  <span class="k">"actor"</span><span class="p">:</span> <span class="s">"bob@server-b.example"</span><span class="p">,</span>
  <span class="k">"origin_server"</span><span class="p">:</span> <span class="s">"server-b.example"</span><span class="p">,</span>
  <span class="k">"origin_epoch"</span><span class="p">:</span> <span class="s">"ep_01JCK…"</span><span class="p">,</span> <span class="k">"origin_seq"</span><span class="p">:</span> <span class="n">57</span><span class="p">,</span>
  <span class="k">"channel_id"</span><span class="p">:</span> <span class="s">"chn_01JCK…"</span><span class="p">,</span>
  <span class="k">"payload_sha256"</span><span class="p">:</span> <span class="s">"7f3c…9a1e"</span><span class="p">,</span>
  <span class="k">"origin_signature"</span><span class="p">:</span> <span class="p">{</span> <span class="k">"signer"</span><span class="p">:</span> <span class="s">"server-b.example"</span><span class="p">,</span> … <span class="p">},</span>
  <span class="k">"signatures"</span><span class="p">:</span> <span class="p">[</span>
    <span class="p">{</span> <span class="k">"role"</span><span class="p">:</span> <span class="s">"authority"</span><span class="p">,</span> <span class="k">"signer"</span><span class="p">:</span> <span class="s">"server-a.example"</span><span class="p">,</span> … <span class="p">}</span>
  <span class="p">]</span>
<span class="p">}</span>`,
  },
  {
    labelKey: 'protocol.tabFederation',
    noteKey: 'protocol.codeFedNote',
    html: `<span class="c">POST</span> <span class="s">/federation/v1/communities/com_01…/events</span>
<span class="k">Linoa-Server</span>: server-b.example
<span class="k">Linoa-Key-Id</span>: key_01JCK…
<span class="k">Linoa-Signature</span>: ed25519:…

<span class="p">{</span>
  <span class="k">"type"</span><span class="p">:</span> <span class="s">"message.created"</span><span class="p">,</span>
  <span class="k">"actor"</span><span class="p">:</span> <span class="s">"bob@server-b.example"</span><span class="p">,</span>
  <span class="k">"origin_epoch"</span><span class="p">:</span> <span class="s">"ep_01JCK…"</span><span class="p">,</span>
  <span class="k">"origin_seq"</span><span class="p">:</span> <span class="n">57</span><span class="p">,</span>
  <span class="k">"payload_sha256"</span><span class="p">:</span> <span class="s">"7f3c…9a1e"</span><span class="p">,</span>
  <span class="k">"origin_signature"</span><span class="p">:</span> <span class="p">{</span> <span class="k">"alg"</span><span class="p">:</span> <span class="s">"ed25519"</span><span class="p">,</span> <span class="k">"value"</span><span class="p">:</span> <span class="s">"…"</span> <span class="p">}</span>
<span class="p">}</span>

<span class="c">→ verify origin → validate rules → assign seq → sign authority</span>`,
  },
  {
    labelKey: 'protocol.tabE2EE',
    noteKey: 'protocol.codeE2EENote',
    html: `<span class="p">{</span>
  <span class="k">"conversation_id"</span><span class="p">:</span> <span class="s">"dm_01JCK…"</span><span class="p">,</span>
  <span class="k">"envelope_seq"</span><span class="p">:</span> <span class="n">12</span><span class="p">,</span>
  <span class="k">"sender_device_id"</span><span class="p">:</span> <span class="s">"dev_01JCK…"</span><span class="p">,</span>
  <span class="k">"recipient"</span><span class="p">:</span> <span class="s">"alice@server-a.example"</span><span class="p">,</span>
  <span class="k">"mls_epoch"</span><span class="p">:</span> <span class="n">3</span><span class="p">,</span>
  <span class="k">"ciphertext"</span><span class="p">:</span> <span class="s">"base64url(opaque MLS record)"</span>
<span class="p">}</span>

<span class="c">// servers see routing metadata only — never plaintext</span>`,
  },
]

const docsHome = computed(() => docsPath(locale.value, ''))
</script>

<template>
  <section id="protocol" class="section protocol-section">
    <div class="container-wide">
      <div class="protocol-grid">
        <div class="protocol-copy" v-reveal>
          <div class="section-kicker">{{ t('protocol.kicker') }}</div>
          <h2 class="section-title">{{ t('protocol.title') }}</h2>
          <p class="section-lead">{{ t('protocol.lead') }}</p>

          <ul class="protocol-points">
            <li v-for="n in 4" :key="n">
              <span class="point-mark" aria-hidden="true" />
              <div>
                <strong>{{ t(`protocol.f${n}t`) }}</strong>
                <p>{{ t(`protocol.f${n}b`) }}</p>
              </div>
            </li>
          </ul>

          <div class="protocol-actions">
            <NuxtLink :to="`${docsHome}/protocol`" class="btn btn-primary">{{ t('protocol.ctaProtocol') }}</NuxtLink>
            <NuxtLink :to="`${docsHome}/security`" class="btn btn-outline">{{ t('protocol.ctaSecurity') }}</NuxtLink>
          </div>
        </div>

        <div class="code-panel" v-reveal="120">
          <div class="code-tabs" role="tablist">
            <button
              v-for="(tab, i) in tabs"
              :key="tab.labelKey"
              type="button"
              role="tab"
              class="code-tab"
              :class="{ active: i === activeTab }"
              :aria-selected="i === activeTab"
              @click="activeTab = i"
            >
              {{ t(tab.labelKey) }}
            </button>
          </div>
          <div class="code-head">
            <div class="traffic"><i /><i /><i /></div>
            <span>{{ t(tabs[activeTab].noteKey) }}</span>
          </div>
          <Transition name="code" mode="out-in">
            <pre :key="activeTab" class="code-block"><code v-html="tabs[activeTab].html" /></pre>
          </Transition>
          <div class="code-foot">
            <span class="status-dot" />
            <span>linoa/protocol · v0.2 draft</span>
            <span class="mono">JSON · JCS · Ed25519</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
