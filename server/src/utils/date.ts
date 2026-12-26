import { addDays, format, isAfter, isBefore, isSameDay, parse, startOfDay } from 'date-fns'

// Get an array with all dates betwen the provided dates. Inclusive
export function enumerateDaysBetweenDates(
  startDate: Date,
  endDate: Date,
): Date[] {

  const dates = []

  const lastDate = startOfDay(endDate)

  for (
    let currDate = startOfDay(startDate);
    isSameDayOrBefore(currDate, lastDate);
    currDate = addDays(currDate, 1))
    dates.push(currDate)

  return dates
}

export const isSameDayOrBefore = (a: Date, b: Date): boolean =>
  isSameDay(a, b) || isBefore(a, b)

export const isSameDayOrAfter = (a: Date, b: Date): boolean =>
  isSameDay(a, b) || isAfter(a, b)

export const parseDateonly = (s: string): Date =>
  parse(s, 'yyyy-MM-dd', new Date)

export const formatDateonly = (d: Date): string =>
  format(d, 'yyyy-MM-dd')

export const formatDb = (d: Date): string => {
  const year = d.getUTCFullYear()
  const month = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  const hours = String(d.getUTCHours()).padStart(2, '0')
  const minutes = String(d.getUTCMinutes()).padStart(2, '0')
  const seconds = String(d.getUTCSeconds()).padStart(2, '0')
  const ms = String(d.getUTCMilliseconds()).padStart(3, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${ms} +00:00`
}

export const parseDb = (s: string): Date => {
  return new Date(s)
}

export const formatIso = (d: Date): string => d.toISOString()
