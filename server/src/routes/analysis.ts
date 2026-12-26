import { Router } from 'ultimate-express'
import * as Yup from 'yup'
import { ok, wrapSync } from './utils.js'
import { sumSalePrices } from '../db2/sales.js'
import { sumCashSpendings } from '../db2/spendings.js'
import { sumPayments } from '../db2/payments.js'

const router = Router()
export default router

const paramsSchema = Yup.object().shape({
  date: Yup.date().required(),
})

router.get('/:date/day-money', wrapSync(req => {
  const { date } = paramsSchema.validateSync(req.params)

  const cashSaleAmount = sumSalePrices(date) ?? 0
  const spendingFromCashAmount = sumCashSpendings(date) ?? 0
  const paymentAmount = sumPayments(date) ?? 0

  return ok({
    cashSaleAmount,
    spendingFromCashAmount,
    paymentAmount,
  })
}))
