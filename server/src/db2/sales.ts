import { db, time } from './db.js'
import { formatDateonly, formatIso, parseDb } from '../utils/date.js'

const sumSalePricesStmt = db.prepare<{ date: string }, { total: number }>(`
  select sum(value) as total
  from Sells
  where date = :date
  and deleted = 0
  and cash = 1
`)

export const sumSalePrices = (date: Date) => {
  const t = time('SumSalePrices')
  const ret = sumSalePricesStmt.get({ date: formatDateonly(date) })?.total
  t()
  return ret
}

type ListDaySalesRow = {
  id: number
  date: string
  quantity: number
  value: number
  cash: 0 | 1
  priceOverride: number
  updatedAt: string
  deleted: 0 | 1
  Product_name: string
  Product_basePrice: number
  Product_id: number
  Client_name: string
  Client_id: number
  Client_defaultCash: 0 | 1
  User_name: string | null
  User_code: string | null
  Batch_code: string | null
  Batch_id: number | null
}

const listDaySalesStmt = db.prepare<{ date: string }, ListDaySalesRow>(`
  select
    Sells.id,
    Sells.date,
    Sells.quantity,
    Sells.value,
    Sells.cash,
    Sells.priceOverride,
    Sells.updatedAt,
    Sells.deleted,
    Products.name as Product_name,
    Products.basePrice as Product_basePrice,
    Products.id as Product_id,
    Clients.name as Client_name,
    Clients.id as Client_id,
    Clients.defaultCash as Client_defaultCash,
    Users.name as User_name,
    Users.code as User_code,
    Batches.code as Batch_code,
    Batches.id as Batch_id
  from Sells
  left join Products on Products.id = Sells.productId
  left join Clients on Clients.id = Sells.clientId
  left join Users on Users.id = Sells.userId
  left join Batches on Batches.id = Sells.batchId
  where Sells.date = :date
  order by Sells.updatedAt desc
`)

const listAllPricesStmt = db.prepare<[], { name: string, value: number, productId: number, clientId: number }>(`
  select name, value, productId, clientId
  from Prices
`)

export const listDaySales = (date: string) => {
  const t = time('ListDaySales')
  const t1 = time('ListDaySales-query')
  const result = listDaySalesStmt.all({ date })
  t1()

  const t3 = time('ListDaySales-prices-query')
  const allPrices = listAllPricesStmt.all()
  t3()
  const t2 = time('ListDaySales-prices-map')
  const pricesMap = new Map<string, { name: string, value: number }[]>()
  for (const price of allPrices) {
    const key = `${price.productId}-${price.clientId}`
    if (!pricesMap.has(key))
      pricesMap.set(key, [])
    pricesMap.get(key)!.push({ name: price.name, value: price.value })
  }
  t2()

  const t4 = time('ListDaySales-map')
  const mapped = result.map(row => {
    const priceKey = `${row.Product_id}-${row.Client_id}`
    const prices = pricesMap.get(priceKey) ?? [{ name: 'Base', value: row.Product_basePrice }]

    return {
      id: row.id,
      date: row.date,
      quantity: row.quantity,
      value: row.value,
      cash: Boolean(row.cash),
      priceOverride: row.priceOverride,
      updatedAt: formatIso(parseDb(row.updatedAt)),
      deleted: Boolean(row.deleted),
      Product: {
        name: row.Product_name,
        basePrice: row.Product_basePrice,
        id: row.Product_id,
      },
      Client: {
        name: row.Client_name,
        id: row.Client_id,
        defaultCash: Boolean(row.Client_defaultCash),
      },
      User: {
        name: row.User_name,
        code: row.User_code,
      },
      Batch: {
        code: row.Batch_code,
        id: row.Batch_id,
      },
      Prices: prices,
    }
  })
  t4()
  t()
  return mapped
}
