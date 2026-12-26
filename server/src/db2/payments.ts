import { addDays, startOfDay } from 'date-fns'
import { db, time } from './db.js'
import { formatDb } from '../utils/date.js'

const sumPaymentsStmt = db.prepare<
  { startDate: string, endDate: string },
  { total: number }
>(`
  select sum(value) as total
  from Payments
  where date >= :startDate
  and date <= :endDate
  and directPayment = 1
`)

export const sumPayments = (date: Date) => {
  const t = time('SumPayments')
  const params = {
    startDate: formatDb(startOfDay(date)),
    endDate: formatDb(startOfDay(addDays(date, 1))),
  }
  const ret = sumPaymentsStmt.get(params)?.total
  t()
  return ret
}
