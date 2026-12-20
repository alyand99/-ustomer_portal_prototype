<script setup>
import { computed, ref } from 'vue'
import { Truck, Clock3 } from '@lucide/vue'
import { amount, money } from './domain/request.js'
const props = defineProps({ items: Array })
const filter = ref(0)
const groups = computed(() => [props.items, props.items.filter(i=>i.offer), props.items.filter(i=>!i.offer)])
</script>

<template>
  <section class="panel items">
    <h2>Состав заявки</h2>
    <div class="tabs">
      <button v-for="(label,i) in ['Все','Подобраны','В работе']" :key="label"
        :aria-pressed="filter===i" @click="filter=i">{{ label }} <b>{{ groups[i].length }}</b></button>
    </div>
    <table>
      <thead><tr><th>Товар</th><th>Кол-во</th><th>Цена</th><th>Сумма</th></tr></thead>
      <tbody><tr v-for="item in groups[filter]" :key="item.id">
        <th scope="row">
          <strong>{{ item.offer?.name ?? item.requested }}</strong>
          <template v-if="item.offer">
            <p>Вы запросили · {{ item.requested }}</p>
            <span class="shipping"><Truck :size="15"/>{{ item.offer.shipment ? 'Отгрузка через ' + item.offer.shipment : 'Срок уточняется' }}</span>
          </template>
          <span v-else class="pending"><Clock3 :size="15"/>Подбираем товар · цена пока неизвестна</span>
        </th>
        <td data-label="Кол-во">{{ item.quantity }} {{ item.unit }}</td>
        <td data-label="Цена">{{ money(item.offer?.price ?? null) }}</td>
        <td data-label="Сумма"><strong>{{ money(amount(item)) }}</strong></td>
      </tr></tbody>
    </table>
    <p v-if="!groups[filter].length" class="empty">В этой группе пока нет позиций.</p>
  </section>
</template>
