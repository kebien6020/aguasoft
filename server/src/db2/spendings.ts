import { addDays, startOfDay } from 'date-fns'
import { db, time } from './db.js'
import { formatDb } from '../utils/date.js'

const sumCashSpendingsStmt = db.prepare<
  { startDate: string, endDate: string },
  { total: number }
>(`
  select sum(value) as total
  from Spendings
  where date >= :startDate
  and date <= :endDate
  and fromCash = 1
`)

export const sumCashSpendings = (date: Date) => {
  const t = time('SumCashSpendings')
  const params = {
    startDate: formatDb(startOfDay(date)),
    endDate: formatDb(startOfDay(addDays(date, 1))),
  }
  const ret = sumCashSpendingsStmt.get(params)?.total
  t()
  return ret
}
