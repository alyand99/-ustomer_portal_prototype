<script setup>
import { ref, computed, watch } from 'vue'
import { Layers } from '@lucide/vue'
import { summarize } from './domain/request.js'
import CompanyDetails from './presentation/CompanyDetails.vue'
import OnboardingTour from './presentation/onboarding/OnboardingTour.vue'
import DemoSelector from './presentation/DemoSelector.vue'
import InvoiceSummary from './presentation/InvoiceSummary.vue'
import RequestProgress from './presentation/RequestProgress.vue'
import RequestItems from './RequestItems.vue'

const props = defineProps({
  repository: { type: Function, required: true },
  scenarios: { type: Array, required: true },
  invoices: { type: Object, required: true },
})
const scenario = ref('current')
const request = ref(null)
const failed = ref(false)
const summary = computed(() => summarize(request.value.items))
const products = ref(null)
const documentUrl = computed(() => {
  const id = request.value?.invoice?.documentId
  return id ? props.invoices.getUrl(id) : undefined
})
let version = 0
async function load() {
  const token = ++version
  failed.value = false
  request.value = null
  try {
    const data = await props.repository(scenario.value).getById('853933')
    if (token === version) request.value = data
  } catch {
    if (token === version) failed.value = true
  }
}
watch(scenario, load, { immediate: true })
</script>

<template>
  <header>
    <nav>
      <strong class="logo"><Layers :size="29" />Контур<span>снаб</span></strong>
      <div class="brand">Кабинет покупателя</div>
      <OnboardingTour :ready="!!request" />
      <DemoSelector v-model="scenario" :scenarios="scenarios" />
    </nav>
  </header>
  <main v-if="request">
    <div class="title">
      <h1>Заявка № {{ request.number }}</h1>
      <span>Демо-данные</span>
    </div>
    <div class="layout">
      <RequestProgress
        :summary="summary"
        :invoice="request.invoice"
        @pending="products.showPending()"
      />
      <aside>
        <InvoiceSummary :summary="summary" :invoice="request.invoice" :url="documentUrl" />
        <CompanyDetails
          v-if="request.buyer === request.payer"
          :company="request.payer"
          role-label="Покупатель и плательщик"
        />
        <template v-else>
          <CompanyDetails :company="request.buyer" role-label="Покупатель" />
          <CompanyDetails :company="request.payer" role-label="Плательщик" />
        </template>
      </aside>
      <RequestItems ref="products" :key="scenario" :items="request.items" />
    </div>
  </main>
  <main v-else-if="failed" role="alert">
    Не удалось загрузить заявку. <button @click="load">Повторить</button>
  </main>
  <main v-else>Загружаем заявку…</main>
</template>
