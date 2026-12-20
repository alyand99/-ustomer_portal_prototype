<script setup>
import { computed } from 'vue'
import { Check } from '@lucide/vue'
const props = defineProps({
  summary: { type: Object, required: true },
  invoice: { type: Object, default: null },
})
defineEmits(['pending'])
const count = computed(() => props.summary.matched + props.summary.pending)
const percent = computed(() =>
  count.value ? Math.round((props.summary.matched * 100) / count.value) : 0,
)
const steps = computed(() => [
  'Получена',
  'Подбор начат',
  props.invoice ? 'Счёт выставлен' : 'Выставление счёта',
])
const current = computed(() => (props.invoice ? 2 : props.summary.status === 'received' ? 0 : 1))
const message = computed(() => {
  if (props.invoice) {
    const next =
      props.summary.pending === 1
        ? ' Ещё одну позицию подбираем.'
        : props.summary.pending
          ? ' Подбор остальных позиций продолжается.'
          : ''
    return 'Сверьте товары со счётом.' + next
  }
  if (props.summary.status === 'received')
    return 'Заявка зарегистрирована. Начнём проверку списка, от вас пока ничего не требуется.'
  if (props.summary.status === 'matched') return 'Все товары подобраны. Готовим счёт.'
  return 'Уточняем цены и сроки у поставщиков. От вас пока ничего не требуется.'
})
</script>

<template>
  <section class="panel progress" data-tour="progress" aria-live="polite">
    <ol aria-label="Ход обработки">
      <li
        v-for="(label, i) in steps"
        :key="label"
        :class="{ active: i <= current }"
        :aria-current="i === current ? 'step' : undefined"
      >
        <b
          ><Check v-if="i < current" :size="15" /><template v-else>{{ i + 1 }}</template></b
        >{{ label }}
      </li>
    </ol>
    <h2>
      {{
        summary.status === 'received'
          ? 'Получили вашу заявку'
          : 'Подобрали ' + summary.matched + ' из ' + count + ' позиций'
      }}<span>{{ percent }}%</span>
    </h2>
    <div class="meter" aria-hidden="true"><div :style="{ width: percent + '%' }"></div></div>
    <p>{{ message }}</p>
    <button v-if="summary.pending && summary.matched" class="jump" @click="$emit('pending')">
      {{ summary.pending === 1 ? 'Показать оставшуюся позицию' : 'Показать позиции в подборе' }} →
    </button>
  </section>
</template>
