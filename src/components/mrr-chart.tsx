import { useState } from "react"
import { chartStart, goal, mrr } from "@/data"
import { money, monthLabel, twelveMonths } from "@/lib/format"
import { cn } from "@/lib/utils"

const months = twelveMonths(chartStart)
const ceiling = Math.max(goal, ...Object.values(mrr)) * 1.15
const height = (value: number) => `${(value / ceiling) * 100}%`

export function MrrChart() {
  const [active, setActive] = useState<string | null>(null)

  return (
    <div>
      <div className="relative h-52 border-b">
        <div
          className="absolute inset-x-0 border-t border-dashed border-muted-foreground/50"
          style={{ bottom: height(goal) }}
        >
          <span className="absolute right-0 bottom-1 text-xs text-muted-foreground">
            Goal {money(goal)}
          </span>
        </div>

        <ul className="absolute inset-0 flex gap-1 sm:gap-2" aria-label="MRR by month">
          {months.map((month) => {
            const value = mrr[month]
            const known = value !== undefined
            const label = `${monthLabel(month)}: ${known ? money(value) : "not yet"}`
            return (
              <li
                key={month}
                tabIndex={0}
                aria-label={label}
                className="relative flex h-full flex-1 items-end justify-center rounded-t-sm outline-none hover:bg-muted/60 focus-visible:bg-muted"
                onPointerEnter={() => setActive(month)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(month)}
                onBlur={() => setActive(null)}
              >
                {known && (
                  <span
                    className="block min-h-[3px] w-full max-w-6 rounded-t-[4px] bg-money"
                    style={{ height: height(value) }}
                  />
                )}
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mt-2 flex gap-1 text-xs text-muted-foreground sm:gap-2" aria-hidden="true">
        {months.map((month, i) => (
          <span
            key={month}
            className={cn("flex-1 text-center", i % 2 === 1 && "max-sm:invisible", active === month && "text-foreground")}
          >
            {monthLabel(month).slice(0, 3)}
          </span>
        ))}
      </div>

      <p className="mt-4 text-sm text-muted-foreground tabular-nums" aria-hidden="true">
        {active
          ? `${monthLabel(active)}: ${mrr[active] === undefined ? "not yet" : money(mrr[active])}`
          : "I’ll update this as revenue comes in."}
      </p>
    </div>
  )
}
