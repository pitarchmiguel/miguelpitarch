import type { ReactNode } from "react"
import { GithubActivity } from "@/components/github-activity"
import { MrrChart } from "@/components/mrr-chart"
import { ProjectCard } from "@/components/project-card"
import { SocialIcon } from "@/components/social-icon"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { clientWork, email, github, goal, log, mrr, products, socials } from "@/data"
import { money, monthLabel } from "@/lib/format"

const latestMonth = Object.keys(mrr).sort().at(-1)!
const current = mrr[latestMonth]
const progress = Math.min(100, (current / goal) * 100)

function Section({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b pb-3">
        <h2 id={`${id}-title`} className="font-medium">
          {title}
        </h2>
        {aside && <p className="text-sm text-muted-foreground tabular-nums">{aside}</p>}
      </div>
      {children}
    </section>
  )
}

function Profile() {
  return (
    <header className="lg:sticky lg:top-14 lg:self-start">
      <div className="flex items-start justify-between">
        <img
          src="/assets/miguel-avatar.webp"
          width={80}
          height={80}
          alt="Miguel Pitarch"
          className="size-20 rounded-full"
        />
        <ThemeToggle />
      </div>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">Miguel Pitarch</h1>
      <div className="mt-3 max-w-md space-y-4 text-pretty text-muted-foreground">
        <p>I build small, boring AI tools that save people time.</p>
        <p>
          Solo founder in Spain, chasing my first{" "}
          <strong className="font-medium text-foreground">{money(goal)}</strong> in monthly
          recurring revenue. I share the real numbers here.
        </p>
        <p>
          I also build software for clients:{" "}
          <a
            href={`mailto:${email}`}
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            {email}
          </a>
        </p>
      </div>
      <Button asChild className="mt-6">
        <a href={socials[0].url}>
          <SocialIcon name="X" />
          Follow {socials[0].handle}
        </a>
      </Button>
      <ul className="mt-4 -ml-2.5 flex flex-wrap">
        {socials.slice(1).map(({ name, url }) => (
          <li key={name}>
            <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
              <a href={url}>
                <SocialIcon name={name} />
                {name}
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </header>
  )
}

export default function App() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16 lg:pt-14">
      <Profile />
      <div className="min-w-0">
        <main className="space-y-14">
          <Section id="mrr" title="Road to first $1K MRR" aside={monthLabel(latestMonth)}>
            <Card className="gap-0 p-5 shadow-none sm:p-6">
              <p className="flex items-baseline gap-2 tabular-nums">
                <span className="text-3xl font-semibold tracking-tight">{money(current)}</span>
                <span className="text-muted-foreground">of {money(goal)}/mo</span>
              </p>
              <Progress
                value={progress}
                aria-label="Progress to the MRR goal"
                className="mt-3 mb-4 h-1.5 bg-muted [&>[data-slot=progress-indicator]]:bg-money"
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
            <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {clientWork.map(({ name, description, url }) => (
                <li key={name}>
                  <h3 className="font-medium">{url ? <a href={url} className="hover:underline">{name}</a> : name}</h3>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </li>
              ))}
            </ul>
          </Section>

          <Section
            id="github"
            title="GitHub"
            aside={
              <a href={github.url} className="inline-flex items-center gap-1.5 hover:text-foreground [&_svg]:size-3.5">
                <SocialIcon name="GitHub" />
                {github.handle}
              </a>
            }
          >
            <GithubActivity />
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
        </main>
        <footer className="mt-14 border-t py-8 text-sm text-muted-foreground">
          © 2026 Miguel Pitarch
        </footer>
      </div>
    </div>
  )
}
