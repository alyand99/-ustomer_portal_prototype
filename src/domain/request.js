/** @typedef {{id:number, requested:string, quantity:number, unit:string,
 * offer:null|{name:string, price:number, shipment:string|null}}} Item
 * @typedef {{number:string, company:string, inn:string, kpp:string, address:string,
 * stage:number, payment:string, invoice:string|null, items:Item[]}} CustomerRequest
 */

/** Prices and amounts in kopecks. Demo quantities are integral. */
export function amount(item) {
  return item.offer ? item.offer.price * item.quantity : null
}

export function summarize(items) {
  const priced = items.filter(item => item.offer !== null)
  return {
    matched: priced.length,
    pending: items.length - priced.length,
    total: priced.length ? priced.reduce((sum, item) => sum + amount(item), 0) : null,
  }
}

export function money(value) {
  if (value === null) return '—'
  return (value / 100).toLocaleString('ru-RU', {
    minimumFractionDigits: value % 100 ? 2 : 0,
  }) + ' ₽'
}
