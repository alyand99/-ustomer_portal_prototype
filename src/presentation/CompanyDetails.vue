<script setup>
import { Building2, ChevronDown } from '@lucide/vue'
defineProps({
  company: { type: Object, required: true },
  roleLabel: { type: String, required: true },
})
</script>

<template>
  <details class="panel">
    <summary>
      <Building2 :size="19" /><span
        >{{ roleLabel }}<br /><strong>{{ company.name }}</strong></span
      ><ChevronDown :size="16" />
    </summary>
    <p>
      ИНН {{ company.inn }}<br />КПП {{ company.kpp }}<br />{{ company.address }}<br />{{
        company.email
      }}
    </p>
  </details>
</template>
