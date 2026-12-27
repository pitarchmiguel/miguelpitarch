import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Day = { date: string; level: number; count: number | null }
type Calendar = { total: number; days: Day[] }

const levels = ["bg-muted", "bg-money/30", "bg-money/50", "bg-money/75", "bg-money"]

const parse = (date: string) => new Date(`${date}T00:00:00Z`)
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  parse(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" })

/** Groups days into columns that start on Sunday, as GitHub does. */
function toWeeks(days: Day[]) {
  const weeks: Day[][] = []
  for (const day of days) {
    if (weeks.length === 0 || parse(day.date).getUTCDay() === 0) weeks.push([])
    weeks.at(-1)!.push(day)
  }
  return weeks
}

function describe({ date, count }: Day) {
  const when = format(date, { month: "short", day: "numeric", year: "numeric" })
  if (count === null) return when
  return `${when}: ${count === 0 ? "no" : count} ${count === 1 ? "contribution" : "contributions"}`
}

export function GithubActivity() {
  const [calendar, setCalendar] = useState<Calendar | null>(null)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState<Day | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/contributions", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Status ${response.status}`)
        return response.json()
      })
      .then(setCalendar)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [])

  // Small screens scroll sideways; start at the most recent weeks.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [calendar])

  if (failed) {
    return (
      <p className="text-sm text-muted-foreground">
        The activity graph isn’t available right now. You can see it on my GitHub profile.
      </p>
    )
  }

  const weeks = calendar ? toWeeks(calendar.days) : []

  return (
    <Card className="min-h-56 gap-0 p-5 shadow-none sm:p-6" aria-busy={!calendar}>
      {calendar && (
        <>
          <p className="text-sm text-muted-foreground tabular-nums">
            <strong className="font-semibold text-foreground">
              {calendar.total.toLocaleString("en-US")}
            </strong>{" "}
            contributions in the last year
          </p>

          <div ref={scroller} className="mt-4 overflow-x-auto" tabIndex={0} role="img" aria-label="Contributions per day over the last year">
            <div className="flex min-w-[40rem] gap-[3px]" onPointerLeave={() => setActive(null)}>
              {weeks.map((week, i) => {
                const first = week[0].date
                const newMonth = i > 0 && first.slice(0, 7) !== weeks[i - 1][0].date.slice(0, 7)
                return (
                  <div key={first} className="min-w-0 flex-1">
                    <p className="h-5 text-xs whitespace-nowrap text-muted-foreground">
                      {newMonth && i < weeks.length - 2 && format(first, { month: "short" })}
                    </p>
                    <div className={cn("grid gap-[3px]", i === 0 && "h-[calc(100%-1.25rem)] content-end")}>
                      {week.map((day) => (
                        <span
                          key={day.date}
                          className={cn("aspect-square rounded-[3px] hover:ring-1 hover:ring-foreground hover:ring-inset", levels[day.level])}
                          onPointerEnter={() => setActive(day)}
                        />
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4 text-xs text-muted-foreground tabular-nums" aria-hidden="true">
            <span>{active && describe(active)}</span>
            <span className="flex items-center gap-1">
              Less
              {levels.map((level) => (
                <span key={level} className={cn("size-2.5 rounded-[3px]", level)} />
              ))}
              More
            </span>
          </div>
        </>
      )}
    </Card>
  )
}
