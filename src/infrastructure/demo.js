import order from './order.json' with { type: 'json' }
import { mapRequest } from './requestMapper.js'

export const scenarios = [
  { id: 'initial', label: 'Получена', visible: 0 },
  { id: 'selection', label: 'Подбор товаров', visible: 5 },
  { id: 'current', label: 'Счёт за 9 позиций', visible: order.items.length, issued: true },
]

/** @returns {import('../application/contracts.js').IRequestRepository} */
export function demoRepository(scenarioId) {
  const scenario = scenarios.find((option) => option.id === scenarioId)
  return {
    async getById(id) {
      if (id !== order.number || !scenario) throw new Error('Заявка не найдена')
      return mapRequest({
        ...order,
        invoice: scenario.issued ? order.invoice : null,
        documentId: 'invoice-demo',
        items: order.items.map((row, i) =>
          i < scenario.visible ? row : { ...row, status: 'pending' },
        ),
      })
    },
  }
}
