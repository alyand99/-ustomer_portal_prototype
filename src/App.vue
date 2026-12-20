<script setup>
import { ref, computed, watch } from 'vue'
import { Layers, Check, Download, Building2, ChevronDown, FileText, SlidersHorizontal, Clock3 } from '@lucide/vue'
import { money, summarize } from './domain/request.js'
import RequestItems from './RequestItems.vue'

const props = defineProps({ repository: Function, scenarios: Array, invoices: Object })
const scenario = ref(1)
const request = ref(null)
const failed = ref(false)
const summary = computed(() => summarize(request.value.items))
const messages = [
  'Заявка зарегистрирована. Начнём проверку списка, от вас пока ничего не требуется.',
  'Уточняем наличие последнего товара. От вас пока ничего не требуется.',
  'Проверьте подобранные товары, цены и сроки отгрузки.',
]
let version = 0
async function load() {
  const token = ++version
  failed.value = false
  request.value = null
  try {
    const data = await props.repository(scenario.value).getById('10452')
    if (token === version) request.value = data
  } catch {
    if (token === version) failed.value = true
  }
}
watch(scenario, load, { immediate: true })
</script>

<template>
  <header><nav>
    <strong class="logo"><Layers :size="29" />Контур<span>снаб</span></strong>
    <label class="picker"><SlidersHorizontal :size="16"/> Демо
      <select v-model="scenario" aria-label="Демо-сценарий">
        <option v-for="(label,i) in scenarios" :key="label" :value="i">{{ label }}</option>
      </select><ChevronDown :size="16"/>
    </label>
  </nav></header>
  <main v-if="request">
    <div class="title"><h1>Заявка № {{ request.number }}</h1><span>Демо-данные</span></div>
    <div class="layout">
      <section class="progress" aria-live="polite">
        <ol>
          <li v-for="(label,i) in scenarios" :key="label" :class="{active:i<=request.stage}"
              :aria-current="i===request.stage ? 'step' : undefined">
            <b><Check v-if="i<request.stage" :size="15"/><template v-else>{{ i+1 }}</template></b>{{ label }}
          </li>
        </ol>
        <h2>{{ request.stage === 0 ? 'Получили вашу заявку' : 'Подобрали ' + summary.matched + ' из ' + request.items.length + ' позиций' }}</h2>
        <p>{{ messages[request.stage] }}</p>
        <svg class="parcel" viewBox="0 0 165 140" aria-hidden="true">
          <ellipse cx="84" cy="116" rx="70" ry="15" fill="#d7d6fe"/>
          <path fill="#7671e6" d="M28 52 81 30 139 52 83 80Z"/>
          <path fill="#9995fa" d="M28 52 83 75V132L28 107Z"/>
          <path fill="#615bce" d="M83 75 139 52V107L83 132Z"/>
          <path fill="#c2bfff" d="M28 52 83 75 65 93 9 69ZM83 75 139 52 157 69 102 93Z"/>
          <g transform="rotate(10 95 36)"><rect x="69" y="6" width="47" height="55" rx="6" fill="white"/>
          <path d="M78 20H105M78 29H99M78 38H92" stroke="#938ff4" stroke-width="4" stroke-linecap="round"/></g>
          <circle cx="119" cy="40" r="15" fill="#34af8e"/><path d="m112 40 5 5 9-10" fill="none" stroke="white" stroke-width="3"/>
        </svg>
      </section>
      <aside>
        <section class="panel bill">
          <strong>{{ summary.pending ? 'Предварительный итог' : 'Итого' }}</strong>
          <h2>{{ summary.total === null ? 'Пока нет цен' : money(summary.total) }}</h2>
          <p v-if="request.stage===1">За 9 позиций. После подбора последнего товара сумма изменится.</p>
          <div class="payment">Оплата <span><Clock3 :size="14"/>{{ request.payment }}</span></div>
          <template v-if="request.invoice">
            <a :href="invoices.getUrl(request.invoice)" download><Download :size="18"/>Скачать счёт · PDF</a>
            <small><FileText :size="14"/>Учебный счёт, не для оплаты</small>
          </template>
        </section>
        <details class="panel"><summary><Building2 :size="19"/><span>Покупатель и плательщик<br><strong>{{ request.company }}</strong></span><ChevronDown :size="16"/></summary>
          <p>ИНН {{ request.inn }}<br>КПП {{ request.kpp }}<br>{{ request.address }}</p>
        </details>

      </aside>
      <RequestItems :key="scenario" :items="request.items" />
    </div>
  </main>
  <main v-else-if="failed" role="alert">Не удалось загрузить заявку. <button @click="load">Повторить</button></main>
  <main v-else>Загружаем заявку…</main>
</template>
