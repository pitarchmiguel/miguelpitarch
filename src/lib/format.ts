const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export const money = (value: number) => dollars.format(value)

/** "2026-12" → "Dec 2026" */
export function monthLabel(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

/** Twelve consecutive months from `start`, as YYYY-MM. */
export function twelveMonths(start: string) {
  const [year, month] = start.split("-").map(Number)
  return Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(year, month - 1 + i, 1)).toISOString().slice(0, 7)
  )
}
