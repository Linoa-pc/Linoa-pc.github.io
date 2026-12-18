<script setup lang="ts">
const items = [
  'Ed25519 origin signatures',
  'MLS · RFC 9420',
  'Host-based federation',
  'Visibility stubs',
  'Host migration',
  'WebRTC mesh',
  'TURN credentials',
  'Web Push · UnifiedPush',
  'SQLite · single binary',
  'AGPL-3.0',
]
</script>

<template>
  <div class="ticker" aria-hidden="true">
    <div class="ticker-track">
      <template v-for="n in 2" :key="n">
        <span v-for="item in items" :key="`${n}-${item}`" class="ticker-item">
          <i />
          {{ item }}
        </span>
      </template>
    </div>
  </div>
</template>
