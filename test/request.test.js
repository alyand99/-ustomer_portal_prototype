import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { summarize, amount } from '../src/domain/request.js'
import { money } from '../src/presentation/money.js'
import { mapRequest, parsePaymentStatus } from '../src/infrastructure/requestMapper.js'
import { demoRepository } from '../src/infrastructure/demo.js'
import source from '../src/infrastructure/order.json' with { type: 'json' }

for (const [stage, matched, total] of [
  ['initial', 0, null],
  ['selection', 5, 6061400],
  ['current', 9, 13178600],
]) {
  test('Сценарий ' + stage, async () => {
    const request = await demoRepository(stage).getById('853933')
    assert.deepEqual(summarize(request.items), {
      status: matched ? 'partially_matched' : 'received',
      matched,
      pending: 10 - matched,
      total,
    })
    if (stage !== 'current') assert.equal(request.invoice, null)
  })
}
test('Сверка каждой строки, статуса и документа', async () => {
  const request = await demoRepository('current').getById('853933')
  for (const [i, item] of request.items.entries()) {
    assert.equal(amount(item), source.items[i].lineTotalKopecks)
    assert.equal(item.offer?.shipment ?? null, source.items[i].shippingEta)
  }
  assert.equal(request.items[9].offer, null)
  assert.equal(request.invoice.paymentStatus, 'unpaid')
  assert.equal(request.invoice.number, 'DEMO-853933')
  assert.ok(existsSync('public/' + request.invoice.documentId + '.pdf'))
})
test('Неизвестная цена отличается от нуля', () => {
  assert.equal(money(null), '—')
  assert.equal(money(0), '0 ₽')
})
test('Неизвестная заявка', () => assert.rejects(demoRepository('selection').getById('0')))

test('Статусы оплаты сохраняются без локализации', () => {
  for (const status of ['paid', 'unpaid', 'pending', 'failed']) {
    assert.equal(parsePaymentStatus(status), status)
  }
})
test('Неизвестный или отсутствующий статус не означает задолженность', () => {
  for (const status of [null, undefined, 'new_status', 0]) {
    assert.equal(parsePaymentStatus(status), 'unknown')
  }
})

test('Покупатель и плательщик могут совпадать или различаться', () => {
  const shared = mapRequest(source)
  assert.equal(shared.buyer, shared.payer)
  const separate = mapRequest({
    ...source,
    buyer: { ...source.payer, name: 'Покупатель', inn: '1111111111' },
  })
  assert.equal(separate.buyer.inn, '1111111111')
  assert.equal(separate.payer.inn, source.payer.inn)
})
test('Полный подбор возможен без счёта и без известного срока', () => {
  const row = { ...source.items[0], shippingEta: null }
  const request = mapRequest({ ...source, invoice: null, items: [row] })
  assert.equal(request.invoice, null)
  assert.equal(request.items[0].offer.shipment, null)
  assert.equal(summarize(request.items).status, 'matched')
})
test('Счёт без PDF и изменение оплаты не влияют на подбор', () => {
  const paid = mapRequest({ ...source, paymentStatus: 'paid' })
  assert.equal(paid.invoice.documentId, null)
  assert.equal(paid.invoice.paymentStatus, 'paid')
  assert.deepEqual(summarize(paid.items), summarize(mapRequest(source).items))
})
