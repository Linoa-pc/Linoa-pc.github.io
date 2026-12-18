<script setup lang="ts">
const { t } = useI18n()
const activeStep = ref(0)
const paused = ref(false)
const reduceMotion = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const nodes = computed(() => [
  { letter: 'C', title: t('system.nodeClient'), sub: t('system.nodeClientSub'), tone: 'client' },
  { letter: 'B', title: t('system.nodeHome'), sub: t('system.nodeHomeSub'), tone: 'home' },
  { letter: 'A', title: t('system.nodeHost'), sub: t('system.nodeHostSub'), tone: 'host' },
  { letter: 'D', title: t('system.nodeReplica'), sub: t('system.nodeReplicaSub'), tone: 'replica' },
])

const steps = computed(() =>
  [1, 2, 3, 4].map((n) => ({
    num: `0${n}`,
    title: t(`system.step${n}t`),
    body: t(`system.step${n}b`),
  })),
)

function nodeActive(index: number) {
  switch (activeStep.value) {
    case 0: return index === 0 || index === 1
    case 1: return index === 1 || index === 2
    case 2: return index === 2
    default: return index === 2 || index === 3
  }
}

function linkActive(index: number) {
  switch (activeStep.value) {
    case 0: return index === 0
    case 1: return index === 1
    case 2: return index === 1
    default: return index === 2
  }
}

function chooseStep(index: number) {
  activeStep.value = index
  paused.value = true
}

onMounted(() => {
  reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduceMotion.value) {
    timer = setInterval(() => {
      if (paused.value) return
      activeStep.value = (activeStep.value + 1) % 4
    }, 4600)
  }
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <section id="system" class="section system">
    <div class="container-wide">
      <div class="section-head" v-reveal>
        <div>
          <div class="section-kicker">{{ t('system.kicker') }}</div>
          <h2 class="section-title">{{ t('system.title') }}</h2>
        </div>
        <p class="section-lead">{{ t('system.lead') }}</p>
      </div>

      <div class="system-panel" v-reveal @mouseenter="paused = true" @mouseleave="paused = false">
        <div class="system-panel-head">
          <span class="panel-label">{{ t('system.stepLabel') }}</span>
          <div class="step-dots" aria-hidden="true">
            <span v-for="(s, i) in steps" :key="s.num" :class="{ active: i === activeStep }" />
          </div>
        </div>

        <div class="system-diagram">
          <template v-for="(node, i) in nodes" :key="node.letter">
            <div class="sys-node" :class="[node.tone, { active: nodeActive(i) }]">
              <div class="sys-node-dot">{{ node.letter }}</div>
              <div class="sys-node-copy">
                <strong>{{ node.title }}</strong>
                <span>{{ node.sub }}</span>
              </div>
            </div>
            <div v-if="i < nodes.length - 1" class="sys-link" :class="{ active: linkActive(i) }" aria-hidden="true">
              <span class="sys-link-line" />
              <span class="sys-link-packet" />
            </div>
          </template>
        </div>

        <div class="system-lower">
          <div class="step-tabs" role="tablist" :aria-label="t('system.stepLabel')">
            <button
              v-for="(step, i) in steps"
              :key="step.num"
              type="button"
              role="tab"
              class="step-tab"
              :class="{ active: i === activeStep }"
              :aria-selected="i === activeStep"
              @click="chooseStep(i)"
            >
              <span class="step-tab-num">{{ step.num }}</span>
              <span class="step-tab-title">{{ step.title }}</span>
            </button>
          </div>

          <div class="step-detail" role="tabpanel">
            <Transition name="step" mode="out-in">
              <div :key="activeStep">
                <div class="step-detail-index">STEP {{ steps[activeStep].num }} / 04</div>
                <h3>{{ steps[activeStep].title }}</h3>
                <p>{{ steps[activeStep].body }}</p>
              </div>
            </Transition>
          </div>
        </div>

        <div class="system-captions">
          <div v-for="n in 3" :key="n" class="sys-caption">
            <span class="sys-caption-mark" aria-hidden="true" />
            <strong>{{ t(`system.caption${n}t`) }}</strong>
            <p>{{ t(`system.caption${n}b`) }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
