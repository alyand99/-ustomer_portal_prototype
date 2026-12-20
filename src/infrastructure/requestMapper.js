/** @param {unknown} value
 * @returns {import('../domain/request.js').PaymentStatus}
 */
export function parsePaymentStatus(value) {
  switch (value) {
    case 'unpaid':
    case 'pending':
    case 'paid':
    case 'failed':
      return value
    default:
      return 'unknown'
  }
}

function company({ name, inn, kpp, address, email }) {
  return { name, inn, kpp, address, email }
}

/** @returns {import('../domain/request.js').CustomerRequest} */
export function mapRequest(order) {
  const payer = company(order.payer)
  return {
    number: order.number,
    buyer: order.buyer ? company(order.buyer) : payer,
    payer,
    invoice: order.invoice
      ? {
          number: order.invoice,
          documentId: order.documentId ?? null,
          paymentStatus: parsePaymentStatus(order.paymentStatus),
        }
      : null,
    items: order.items.map((row) => ({
      id: row.id,
      requested: row.clientName,
      quantity: row.quantity,
      unit: row.unit,
      offer:
        row.status === 'matched'
          ? {
              name: row.supplierName,
              price: row.unitPriceKopecks,
              shipment: row.shippingEta ?? null,
            }
          : null,
    })),
  }
}
