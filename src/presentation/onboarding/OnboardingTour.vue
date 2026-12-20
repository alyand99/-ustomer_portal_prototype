<script setup>
import { ref, computed, nextTick, onUnmounted } from 'vue'
import { CircleHelp, ArrowRight, X, Check } from '@lucide/vue'
import { steps } from './steps.js'
import './tour.css'

defineProps({ ready: Boolean })
const key = 'kontursnab.tour.v1'
const invite = ref(true)
try {
  invite.value = !localStorage.getItem(key)
} catch {
  /* Storage is optional. */
}
const trigger = ref(null)
const dialog = ref(null)
const card = ref(null)
const spot = ref(null)
const index = ref(0)
const step = computed(() => steps[index.value])
const last = computed(() => index.value === steps.length - 1)
const description = ref('')
let returnY = 0

function dismiss() {
  invite.value = false
  try {
    localStorage.setItem(key, 'seen')
  } catch {
    /* Keep the choice for this visit. */
  }
  trigger.value.focus({ preventScroll: true })
}

function position() {
  if (!dialog.value?.open) return
  const target = document.querySelector('[data-tour="' + step.value.target + '"]')
  if (!target) return finish()
  const height = dialog.value.clientHeight
  const width = dialog.value.clientWidth
  const box = card.value.getBoundingClientRect()
  const room = height - box.height - 44
  const before = target.getBoundingClientRect()
  const mobile = width <= 700
  const above = !mobile && before.top > box.height + 32 && before.bottom < height - 12
  if (!above && (before.top < 12 || before.bottom > room + 12)) {
    window.scrollBy({
      top: before.top - Math.max(12, (room - before.height) / 2),
      behavior: 'instant',
    })
  }
  const rect = target.getBoundingClientRect()
  const left = Math.max(
    12,
    Math.min(rect.left + (rect.width - box.width) / 2, width - box.width - 12),
  )
  const top = above
    ? rect.top - box.height - 20
    : mobile
      ? height - box.height - 12
      : Math.min(rect.bottom + 20, height - box.height - 12)
  Object.assign(card.value.style, { left: left + 'px', top: top + 'px' })
  Object.assign(spot.value.style, {
    left: rect.left - 4 + 'px',
    top: rect.top - 4 + 'px',
    width: rect.width + 8 + 'px',
    height: Math.min(rect.height, Math.max(0, room)) + 8 + 'px',
  })
}

async function go(i) {
  index.value = i
  description.value = steps[i].text
  if (steps[i].target === 'item') {
    const row = document.querySelector('[data-tour="item"]')
    if (row?.matches('.empty'))
      description.value =
        'В выбранной группе нет товаров. Выберите «Все», чтобы вернуться к полному списку.'
    else if (row?.querySelector('.pending'))
      description.value =
        'Пока товар подбирают, видны ваш запрос и количество. Прочерк означает, что цена ещё неизвестна.'
  }
  await nextTick()
  position()
  card.value.scrollTop = 0
}

async function start() {
  dismiss()
  await nextTick()
  returnY = window.scrollY
  document.documentElement.classList.add('tour-open')
  dialog.value.showModal()
  await go(0)
  window.addEventListener('resize', position)
}

function cleanUp() {
  window.removeEventListener('resize', position)
  document.documentElement.classList.remove('tour-open')
}

function finish() {
  dialog.value.close()
  cleanUp()
  window.scrollTo({ top: returnY, behavior: 'instant' })
  trigger.value.focus({ preventScroll: true })
}
onUnmounted(cleanUp)
</script>

<template>
  <button
    ref="trigger"
    class="tour-trigger"
    :disabled="!ready"
    aria-label="Обзор кабинета"
    @click="start"
  >
    <CircleHelp :size="18" /><span>Обзор кабинета</span>
  </button>
  <Teleport defer to="header">
    <div v-if="invite && ready" class="tour-invite">
      <div>
        <span><strong>Впервые в кабинете?</strong> Покажем основные возможности за 30 секунд.</span>
        <button class="tour-start" @click="start">Начать обзор <ArrowRight :size="15" /></button>
        <button @click="dismiss">Позже</button>
      </div>
    </div>
  </Teleport>
  <dialog
    ref="dialog"
    class="tour"
    aria-labelledby="tour-title"
    aria-describedby="tour-text"
    @cancel.prevent="finish"
  >
    <div ref="spot" class="tour-spot"></div>
    <div ref="card" class="tour-card">
      <div class="tour-line">
        <strong>Шаг {{ index + 1 }} из {{ steps.length }}</strong>
        <button aria-label="Закрыть обзор" @click="finish"><X :size="18" /></button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h2 id="tour-title">{{ step.title }}</h2>
        <p id="tour-text">{{ description }}</p>
      </div>
      <div class="tour-actions">
        <button @click="finish">Пропустить</button>
        <button v-if="index" @click="go(index - 1)">Назад</button>
        <button autofocus class="tour-next" @click="last ? finish() : go(index + 1)">
          {{ last ? 'Завершить' : 'Далее' }}<Check v-if="last" :size="16" /><ArrowRight
            v-else
            :size="16"
          />
        </button>
      </div>
    </div>
  </dialog>
</template>
