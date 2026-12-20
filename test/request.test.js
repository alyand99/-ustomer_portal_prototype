import test from 'node:test'
import assert from 'node:assert/strict'
import { summarize, amount, money } from '../src/domain/request.js'
import { demoRepository } from '../src/infrastructure/demo.js'

for (const [stage, matched, total] of [[0,0,null], [1,9,13178600], [2,10,13818600]]) {
  test('Сценарий ' + stage, async () => {
    const request = await demoRepository(stage).getById('10452')
    assert.deepEqual(summarize(request.items), {matched, pending:10-matched, total})
    if (stage === 1) {
      assert.equal(amount(request.items[9]), null)
      assert.equal(request.items[5].offer.shipment, null)
      assert.equal(amount(request.items[5]), 960000)
    }
  })
}
test('Неизвестная цена отличается от нуля', () => {
  assert.equal(money(null), '—')
  assert.equal(money(0), '0 ₽')
})
test('Неизвестная заявка', () => assert.rejects(demoRepository(1).getById('0')))
