<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Check, Download, FileText, Clock3 } from '@lucide/vue'
import { money } from './money.js'
defineProps({
  summary: { type: Object, required: true },
  invoice: { type: Object, default: null },
  url: { type: String, default: null },
})
const plurals = new Intl.PluralRules('ru')
function positions(count) {
  const forms = { one: 'позицию', few: 'позиции', many: 'позиций' }
  return count + ' ' + forms[plurals.select(count)]
}
const bill = ref(null)
const showDock = ref(false)
function updateDock() {
  showDock.value = !!bill.value && bill.value.getBoundingClientRect().bottom < 0
}
onMounted(() => window.addEventListener('scroll', updateDock, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', updateDock))
/** @type {Record<import('../domain/request.js').PaymentStatus, string>} */
const paymentLabels = {
  unpaid: 'Не оплачен',
  pending: 'Платёж в обработке',
  paid: 'Оплачен',
  failed: 'Платёж не прошёл',
  unknown: 'Оплата уточняется',
}
</script>

<template>
  <section ref="bill" class="panel bill" data-tour="bill">
    <strong>{{ summary.pending ? 'Предварительный итог' : 'Итого' }}</strong>
    <h2>{{ summary.total === null ? 'Пока нет цен' : money(summary.total) }}</h2>
    <p v-if="summary.pending && summary.matched">
      За {{ positions(summary.matched) }}.
      {{
        summary.pending === 1
          ? 'Когда узнаем цену последней позиции, пересчитаем итог.'
          : 'Остальные цены уточняются.'
      }}
    </p>
    <div v-if="invoice" class="payment">
      {{ invoice.number }}
      <span :class="invoice.paymentStatus">
        <Check v-if="invoice.paymentStatus === 'paid'" :size="14" />
        <Clock3 v-else :size="14" />
        {{ paymentLabels[invoice.paymentStatus] }}
      </span>
    </div>
    <p v-else class="payment">Счёт не выставлен</p>
    <template v-if="url">
      <a class="download" :href="url" download><Download :size="18" />Скачать счёт · PDF</a>
      <a class="preview" :href="url" target="_blank" rel="noopener"
        ><FileText :size="16" />Открыть счёт в новой вкладке</a
      >
      <small>Учебный счёт, не для оплаты</small>
    </template>
  </section>
  <div v-if="url && showDock" class="dock">
    <strong>{{ money(summary.total) }}</strong>
    <a class="download" :href="url" download><Download :size="16" />Скачать PDF</a>
  </div>
</template>
