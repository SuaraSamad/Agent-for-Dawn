import { readFileSync } from 'node:fs'

const orders = JSON.parse(readFileSync(new URL('../data/orders.json', import.meta.url)))

// Looks up an order by its number.
export function lookupOrder(id) {
  return orders.find((order) => order.id === id) ?? null
}

export function findOrderNumbers(text) {
  return [...new Set(text.match(/\b1\d{3}\b/g) ?? [])]
}
