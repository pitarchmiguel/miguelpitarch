// Everything that changes on the site lives in this file.
// Revenue is shown publicly: only enter real figures.

export const goal = 1000

/** First month shown in the chart, as YYYY-MM. */
export const chartStart = "2026-12"

/** MRR in dollars at the end of each month. Add one line per month. */
export const mrr: Record<string, number> = {
  "2026-12": 0,
}

export type Project = {
  name: string
  description: string
  /** Leave out until there is a public page to link to. */
  url?: string
  status?: "Building" | "Live" | "Sold" | "Shut down"
  /** Current MRR in dollars. Only for your own products. */
  mrr?: number
}

export const products: Project[] = [
  {
    name: "Money-saving app",
    description:
      "An app that helps people spend less money. It’s still early: no product name and no launch yet.",
    status: "Building",
    mrr: 0,
  },
]

export const clientWork: Project[] = [
  { name: "FireStation", description: "Digital menu for a healthy café" },
  { name: "The Program", description: "CrossFit training portal" },
  { name: "Berge", description: "Design and development" },
  { name: "Nutriplan", description: "Design and development" },
  { name: "Carta", description: "Interaction and development" },
  { name: "Motion Demo", description: "Design and motion" },
]

/** Newest first. */
export const log = [
  { date: "2026-12", text: "Restarted building in public on X." },
  { date: "2026-10", text: "Launched a new portfolio." },
  { date: "2025-03", text: "Put the first version of this site online." },
]

export const email = "hello@miguelpitarch.com"

export const socials = [
  { name: "X", handle: "@itspitarch", url: "https://x.com/itspitarch" },
  { name: "Instagram", handle: "@itspitarch", url: "https://www.instagram.com/itspitarch/" },
  { name: "LinkedIn", handle: "miguelpitarch", url: "https://www.linkedin.com/in/miguelpitarch/" },
] as const

export const github = { handle: "pitarchmiguel", url: "https://github.com/pitarchmiguel" }
