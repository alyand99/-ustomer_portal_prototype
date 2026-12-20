/** @typedef {'unpaid'|'pending'|'paid'|'failed'|'unknown'} PaymentStatus
 * @typedef {{number:string, documentId:string|null, paymentStatus:PaymentStatus}} Invoice
 */

/** @typedef {{name:string, inn:string, kpp:string, address:string, email:string}} Company
 * @typedef {{name:string, price:number, shipment:string|null}} SupplierOffer
 * @typedef {{id:number, requested:string, quantity:number, unit:string, offer:SupplierOffer|null}} RequestItem
 * @typedef {{number:string, buyer:Company, payer:Company, invoice:Invoice|null, items:RequestItem[]}} CustomerRequest
 * @typedef {'received'|'partially_matched'|'matched'} RequestStatus
 */

/** @param {number} matched
 * @param {number} count
 * @returns {RequestStatus}
 */
function matchingStatus(matched, count) {
  if (!matched) return 'received'
  return matched === count ? 'matched' : 'partially_matched'
}

/** @param {RequestItem} item Prices and amounts in kopecks. */
export function amount(item) {
  return item.offer ? item.offer.price * item.quantity : null
}

/** @param {RequestItem[]} items */
export function summarize(items) {
  const priced = items.filter((item) => item.offer !== null)
  return {
    status: matchingStatus(priced.length, items.length),
    matched: priced.length,
    pending: items.length - priced.length,
    total: priced.length ? priced.reduce((sum, item) => sum + amount(item), 0) : null,
  }
}
