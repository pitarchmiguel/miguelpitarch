// Returns the public contribution calendar of a GitHub profile.
// It reads the same public fragment the profile page uses, so it needs no token
// and exposes nothing the profile doesn't already show.
const username = "pitarchmiguel"

type Day = { date: string; level: number; count: number | null }

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

export function parseCalendar(html: string) {
  const counts = new Map<string, number>()
  for (const [, tag, text] of html.matchAll(/<tool-tip\b([^>]*)>([^<]*)/g)) {
    const id = attribute(tag, "for")
    const count = text.trim().match(/^(No|[\d,]+) contributions?/)?.[1]
    if (id && count) counts.set(id, count === "No" ? 0 : Number(count.replaceAll(",", "")))
  }

  const days: Day[] = []
  for (const [, tag] of html.matchAll(/<td\b([^>]*)>/g)) {
    const date = attribute(tag, "data-date")
    if (!date) continue
    days.push({
      date,
      level: Number(attribute(tag, "data-level") ?? 0),
      count: counts.get(attribute(tag, "id") ?? "") ?? null,
    })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))

  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]
  if (!total || days.length < 300) throw new Error("Unexpected calendar format")
  return { total: Number(total.replaceAll(",", "")), days }
}

export async function GET() {
  try {
    const response = await fetch(`https://github.com/users/${username}/contributions`, {
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
    return Response.json(parseCalendar(await response.text()), {
      headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=604800" },
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "Contributions unavailable" }, { status: 502 })
  }
}
