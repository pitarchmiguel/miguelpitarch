import type { ReactNode } from "react"
import { MrrChart } from "@/components/mrr-chart"
import { ProjectCard } from "@/components/project-card"
import { SocialIcon } from "@/components/social-icon"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { clientWork, email, goal, log, mrr, products, socials } from "@/data"
import { money, monthLabel } from "@/lib/format"

const latestMonth = Object.keys(mrr).sort().at(-1)!
const current = mrr[latestMonth]
const progress = Math.min(100, (current / goal) * 100)

function Section({ id, title, aside, children }: { id: string; title: string; aside?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 pt-16">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">
          {title}
        </h2>
        {aside && <p className="text-sm text-muted-foreground tabular-nums">{aside}</p>}
      </div>
      {children}
    </section>
  )
}

export default function App() {
  return (
    <div id="top">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-5">
          <a href="#top" className="mr-auto font-semibold tracking-tight">
            Miguel Pitarch
          </a>
          <nav className="flex max-sm:hidden" aria-label="Main">
            <Button asChild variant="ghost" size="sm"><a href="#mrr">MRR</a></Button>
            <Button asChild variant="ghost" size="sm"><a href="#projects">Projects</a></Button>
            <Button asChild variant="ghost" size="sm"><a href="#log">Log</a></Button>
          </nav>
          <ThemeToggle />
          <Button asChild size="sm" className="ml-1">
            <a href={socials[0].url}>Follow on X</a>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pb-20">
        <section className="pt-14 sm:pt-20" aria-labelledby="hero-title">
          <img
            src="/assets/miguel-avatar.webp"
            width={96}
            height={96}
            alt="Miguel Pitarch"
            className="size-24 rounded-full"
          />
          <h1 id="hero-title" className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            I build small, boring AI tools that save people time.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
            I’m Miguel, a solo founder in Spain. I’m chasing my first {money(goal)} in monthly
            recurring revenue, and I share the real numbers here.
          </p>
          <ul className="mt-7 flex flex-wrap gap-2">
            {socials.map(({ name, handle, url }) => (
              <li key={name}>
                <Button asChild variant="outline">
                  <a href={url} aria-label={`${name}, ${handle}`}>
                    <SocialIcon name={name} />
                    {handle}
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <Section id="mrr" title="Road to first $1K MRR" aside={monthLabel(latestMonth)}>
          <Card className="gap-0 p-5 shadow-none sm:p-6">
            <p className="flex items-baseline gap-2 tabular-nums">
              <span className="text-5xl font-semibold tracking-tight">{money(current)}</span>
              <span className="text-muted-foreground">of {money(goal)}/mo</span>
            </p>
            <Progress
              value={progress}
              aria-label="Progress to the MRR goal"
              className="mt-5 mb-8 bg-muted [&>[data-slot=progress-indicator]]:bg-money"
            />
            <MrrChart />
          </Card>
        </Section>

        <Section id="projects" title="My products">
          <div className="grid gap-3">
            {products.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </Section>

        <Section id="clients" title="Past work" aside={`${clientWork.length} projects`}>
          <div className="grid gap-3 sm:grid-cols-2">
            {clientWork.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
        </Section>

        <Section id="log" title="Log">
          <ol className="border-l">
            {log.map(({ date, text }) => (
              <li key={date + text} className="relative pb-6 pl-6 last:pb-0">
                <span className="absolute top-1.5 -left-[4.5px] size-2 rounded-full bg-foreground" aria-hidden="true" />
                <time dateTime={date} className="text-sm text-muted-foreground">
                  {monthLabel(date)}
                </time>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="offline" title="Away from the keyboard">
          <Card className="grid gap-0 overflow-hidden p-0 shadow-none sm:grid-cols-2">
            <img
              src="/assets/miguel-trail-720.webp"
              width={720}
              height={1027}
              loading="lazy"
              alt="Miguel trail running uphill on a grassy path"
              className="aspect-[4/3] size-full object-cover object-[50%_48%]"
            />
            <p className="self-center p-6 text-lg text-pretty">
              When I’m not building, I’m usually trail running or at CrossFit.
            </p>
          </Card>
        </Section>

        <Section id="contact" title="Need something built?">
          <p className="max-w-xl text-pretty text-muted-foreground">
            I also design and develop software for clients. Tell me what you need.
          </p>
          <Button asChild size="lg" className="mt-5">
            <a href={`mailto:${email}`}>{email}</a>
          </Button>
        </Section>
      </main>

      <footer className="border-t">
        <p className="mx-auto max-w-2xl px-5 py-8 text-sm text-muted-foreground">
          © 2026 Miguel Pitarch
        </p>
      </footer>
    </div>
  )
}
