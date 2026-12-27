import { ArrowUpRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import type { Project } from "@/data"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

export function ProjectCard({ project }: { project: Project }) {
  const { name, description, url, status, mrr } = project

  return (
    <Card
      className={cn(
        "relative gap-1.5 p-5 shadow-none",
        url && "transition-colors hover:border-foreground/30"
      )}
    >
      <div className="flex items-center gap-2">
        <h3 className="font-semibold">
          {url ? (
            <a href={url} className="after:absolute after:inset-0 after:rounded-xl">
              {name}
            </a>
          ) : (
            name
          )}
        </h3>
        {status && <Badge variant="secondary">{status}</Badge>}
        {mrr !== undefined && (
          <Badge variant="outline" className="ml-auto text-money tabular-nums">
            {money(mrr)}/mo
          </Badge>
        )}
        {url && <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden="true" />}
      </div>
      <p className="text-sm text-pretty text-muted-foreground">{description}</p>
    </Card>
  )
}
