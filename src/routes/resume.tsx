import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Download } from "lucide-react";

import { resume } from "@/data/resume";
import { site } from "@/data/site";

const TITLE = "Resume | Melissa Marcus — Senior Video Editor";
const DESCRIPTION =
  "Work experience, education, skills, and awards for Melissa Marcus, a senior video editor in the New York City metropolitan area.";
const OG_IMAGE_ALT = "Melissa Marcus Video — Video Editor, New York City";

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "profile" },
      { property: "og:url", content: `${site.url}/resume` },
      { property: "og:image", content: site.ogImage },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:alt", content: OG_IMAGE_ALT },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: site.ogImage },
      { name: "twitter:image:alt", content: OG_IMAGE_ALT },
    ],
  }),
  component: Resume,
});

function Resume() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-8">
        <Link
          to="/"
          aria-label={`${site.name} Video — Home`}
          className="shrink-0 transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <img
            src="/images/logo-navbar.png"
            alt="Melissa Marcus Video"
            width={699}
            height={112}
            className="h-8 w-auto max-w-full select-none sm:h-10"
          />
        </Link>
        <nav className="flex items-center gap-6 text-sm" aria-label="Main navigation">
          <Link
            to="/"
            hash="work"
            className="text-muted-foreground transition-colors hover:text-champagne"
          >
            Work
          </Link>
          <Link to="/" hash="contact" className="text-muted-foreground transition-colors hover:text-champagne">
            Contact
          </Link>
          <Link to="/resume" aria-current="page" className="text-champagne underline decoration-champagne underline-offset-4">
            Resume
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-24">
          <p className="eyebrow text-champagne animate-rise">Resume</p>
          <div className="mt-6 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="max-w-4xl font-display text-5xl leading-[1.02] tracking-tight animate-rise [animation-delay:80ms] sm:text-7xl lg:text-8xl">
                {resume.name}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed animate-rise [animation-delay:160ms]">
                {resume.headline}
              </p>
              <p className="mt-2 text-sm text-muted-foreground animate-rise [animation-delay:160ms]">
                {resume.location}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/Melissa-Marcus-Resume.pdf"
                download="Melissa-Marcus-Resume.pdf"
                className="group inline-flex w-fit items-center gap-2.5 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:bg-champagne hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <Download className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:translate-y-0.5" />
                Download PDF
              </a>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-fit items-center gap-3 rounded-full border border-border px-6 py-3 text-sm font-medium transition-colors hover:border-champagne hover:bg-secondary hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                View LinkedIn
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>
          <a
            href={`mailto:${site.email}`}
            className="mt-8 inline-block text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-champagne hover:underline"
          >
            {site.email}
          </a>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 border-t border-border px-6 py-14 sm:px-10 sm:py-20 md:grid-cols-[180px_minmax(0,1fr)] md:gap-12">
          <h2 className="eyebrow">Summary</h2>
          <p className="max-w-4xl font-display text-3xl leading-[1.2] tracking-tight sm:text-4xl">
            {resume.summary}
          </p>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 px-6 pb-20 sm:px-10 sm:pb-24 md:grid-cols-[180px_minmax(0,1fr)] md:gap-12">
          <h2 className="eyebrow">Freelance Experience</h2>
          <div>
            {resume.freelanceExperience.map((experience) => (
              <article
                key={`freelance-${experience.company}`}
                className="grid gap-6 border-t border-border py-8 first:pt-0 sm:py-10 sm:first:pt-0 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-10"
              >
                <div>
                  <h3 className="font-display text-3xl leading-tight tracking-tight">{experience.company}</h3>
                </div>
                <div className="space-y-8">
                  {experience.roles.map((role) => (
                    <div key={role.title}>
                      <h4 className="text-base font-medium">{role.title}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{role.dates}</p>
                      {"location" in role ? (
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{role.location}</p>
                      ) : null}
                      {"description" in role ? (
                        <p className="mt-4 max-w-2xl text-sm leading-7">{role.description}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 border-t border-border px-6 py-14 sm:px-10 sm:py-20 md:grid-cols-[180px_minmax(0,1fr)] md:gap-12">
          <h2 className="eyebrow">Staff Experience</h2>
          <div>
            {resume.staffExperience.map((experience) => (
              <article
                key={`staff-${experience.company}`}
                className="grid gap-6 border-t border-border py-8 first:border-t-0 first:pt-0 sm:py-10 sm:first:pt-0 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-10"
              >
                <div>
                  <h3 className="font-display text-3xl leading-tight tracking-tight">{experience.company}</h3>
                </div>
                <div className="space-y-8">
                  {experience.roles.map((role) => (
                    <div key={role.title}>
                      <h4 className="text-base font-medium">{role.title}</h4>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{role.dates}</p>
                      {"location" in role ? (
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{role.location}</p>
                      ) : null}
                      {"description" in role ? (
                        <p className="mt-4 max-w-2xl text-sm leading-7">{role.description}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 px-6 pb-20 sm:px-10 sm:pb-28 md:grid-cols-[180px_minmax(0,1fr)] md:gap-12">
          <h2 className="eyebrow">Education</h2>
          <div>
            {resume.education.map((education, index) => (
              <article
                key={`${education.school}-${education.degree}-${index}`}
                className="border-t border-border py-7 first:pt-0"
              >
                <h3 className="font-display text-3xl leading-tight tracking-tight">{education.school}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{education.degree}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-14 px-6 pb-24 sm:px-10 sm:pb-32 md:grid-cols-2 md:gap-12">
          <div className="grid gap-8 md:grid-cols-[140px_minmax(0,1fr)] md:gap-8">
            <h2 className="eyebrow">Top Skills</h2>
            <ul className="space-y-4">
              {resume.topSkills.map((skill) => (
                <li key={skill} className="border-b border-border pb-4 text-sm leading-relaxed last:border-b-0">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-8 md:grid-cols-[140px_minmax(0,1fr)] md:gap-8">
            <h2 className="eyebrow">Honors-Awards</h2>
            <ul className="space-y-5">
              {resume.honors.map((honor) => {
                const hasLink = "url" in honor && "linkText" in honor;
                const parts = hasLink ? honor.text.split(honor.linkText) : null;
                return (
                  <li key={honor.text} className="border-b border-border pb-5 text-sm leading-7 last:border-b-0">
                    {hasLink && parts && parts.length === 2 ? (
                      <>
                        {parts[0]}
                        <a
                          href={honor.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-baseline gap-0.5 text-champagne underline decoration-champagne/50 underline-offset-4 transition-colors hover:decoration-champagne"
                        >
                          {honor.linkText}
                          <ArrowUpRight className="inline h-3.5 w-3.5 shrink-0 translate-y-0.5" />
                        </a>
                        {parts[1]}
                      </>
                    ) : (
                      honor.text
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl items-center justify-between border-t border-border px-6 py-8 text-xs text-muted-foreground sm:px-10">
        <span className="flex items-center gap-3">
          <img
            src="/images/logo-crest.png"
            alt=""
            aria-hidden="true"
            width={568}
            height={580}
            className="h-6 w-auto select-none opacity-85"
          />
          <span>© {site.name} 2027</span>
        </span>
        <Link to="/" className="transition-colors hover:text-champagne">
          Back to portfolio ↑
        </Link>
      </footer>
    </div>
  );
}
