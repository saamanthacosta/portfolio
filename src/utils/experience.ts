import { experience } from '../data/experience'

// Years since the earliest role start date, rounded down (e.g. Apr 2019 → 7 in late 2026).
export function yearsOfExperience(now: Date = new Date()): number {
  const earliestStart = [...experience].map((item) => item.startDate).sort()[0]!
  const year = Number(earliestStart.slice(0, 4))
  const month = Number(earliestStart.slice(5, 7))
  const start = new Date(year, month - 1, 1)
  const months =
    (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth())
  return Math.max(0, Math.floor(months / 12))
}
