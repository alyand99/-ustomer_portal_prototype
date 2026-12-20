<script setup>
import { ChevronDown, SlidersHorizontal } from '@lucide/vue'
defineProps({ scenarios: { type: Array, required: true } })
const scenario = defineModel({ type: String, required: true })
</script>

<template>
  <label class="picker"
    ><SlidersHorizontal :size="16" /> Демо
    <select v-model="scenario" aria-label="Демо-сценарий">
      <option v-for="option in scenarios" :key="option.id" :value="option.id">
        {{ option.label }}
      </option></select
    ><ChevronDown :size="16" />
  </label>
</template>
