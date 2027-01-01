import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Mark from "./Mark";
import { formatDate, posts } from "./blog";
import { homeHead, usePageHead } from "./seo";
import { education, experience, profile, projects, skills } from "./content";

const ext = { rel: "noopener noreferrer" };
const jobs = experience.filter((j) => !j.intern);
const internships = experience.filter((j) => j.intern);
const featured = projects.filter((p) => p.featured);
const earlier = projects.filter((p) => !p.featured);
const NAV = [
  ["about", "About"],
  ["work", "Work"],
  ["projects", "Projects"],
  ["writing", "Writing"],
  ["skills", "Skills"],
  ["education", "Education"],
  ["contact", "Contact"],
] as const;

// Active nav item = last section whose top has passed 30% of the viewport
// (or the last section once scrolled to the bottom). Driven via rAF-throttled
// scroll/resize so short bottom sections (Education, Contact) highlight reliably
// without needing a large bottom spacer, and visual + aria-current never diverge.
function useActiveSection() {
  const [active, setActive] = useState<string>("about");
  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const line = window.innerHeight * 0.3;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current: string = NAV[0][0];
      for (const [id] of NAV) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(atBottom ? NAV[NAV.length - 1][0] : current);
    };
    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return active;
}

export default function App() {
  const active = useActiveSection();
  usePageHead(homeHead);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="page">
        <header className="side">
          <div className="id">
            <Mark />
            <div>
              <h1>{profile.name}</h1>
              <p className="role">{profile.title}</p>
            </div>
          </div>
          <p className="status">
            <span className="dot" aria-hidden="true" />
            <span>Open to new roles · {profile.location}</span>
          </p>
          <nav aria-label="Sections">
            <ul>
              {NAV.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="links" aria-label="Contact and profiles">
            <li><a href={profile.emailHref}>Email</a></li>
            <li><a href={profile.linkedin} {...ext}>LinkedIn</a></li>
            <li><a href={profile.github} {...ext}>GitHub</a></li>
            <li><Link to="/blog/">Blog</Link></li>
            <li><a href={profile.resume}>Résumé</a></li>
          </ul>
        </header>

        <main id="main" tabIndex={-1}>
          <Section id="about" title="About">
            {profile.about.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </Section>

          <Section id="work" title="Work">
            {jobs.map((job) => <JobRow key={job.company} job={job} />)}
            <h3 className="subhead">Internships</h3>
            {internships.map((job) => <JobRow key={job.company} job={job} />)}
          </Section>

          <Section id="projects" title="Projects">
            {featured.map((p) => <ProjectRow key={p.title} project={p} />)}
            <h3 className="subhead">Earlier</h3>
            {earlier.map((p) => <ProjectRow key={p.title} project={p} />)}
          </Section>

          <Section id="writing" title="Writing">
            {posts.slice(0, 3).map((p) => (
              <Row key={p.slug} label={formatDate(p.date)}>
                <h3>
                  <Link to="/blog/$slug/" params={{ slug: p.slug }}>
                    {p.title}
                  </Link>
                </h3>
                <p className="detail">{p.readTime}</p>
              </Row>
            ))}
            <p className="more">
              <Link to="/blog/">All {posts.length} posts →</Link>
            </p>
          </Section>

          <Section id="skills" title="Skills">
            {skills.map((s) => (
              <Row key={s.group} label={s.group}>
                <p>{s.items}</p>
              </Row>
            ))}
          </Section>

          <Section id="education" title="Education">
            <Row label={education.period}>
              <h3>{education.degree}</h3>
              <p className="detail">
                {education.school} · <span className="nowrap">{education.note}</span>
              </p>
            </Row>
          </Section>

          <Section id="contact" title="Contact">
            <p>
              I’m open to AI, backend and data engineering roles. The fastest way to reach me is{" "}
              <a href={profile.emailHref}>{profile.email}</a>, or message me on{" "}
              <a href={profile.linkedin} {...ext}>LinkedIn</a>. My code is on{" "}
              <a href={profile.github} {...ext}>GitHub</a>.
            </p>
          </Section>

          <footer className="muted">
            {profile.name} · {profile.location}
          </footer>
        </main>
      </div>
    </>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} tabIndex={-1}>
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="row">
      <p className="label">{label}</p>
      <div>{children}</div>
    </div>
  );
}

function JobRow({ job }: { job: (typeof experience)[number] }) {
  return (
    <Row label={job.period}>
      <h3>
        {job.company} <span className="muted">· {job.role}</span>
      </h3>
      <ul className="bullets">
        {job.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </Row>
  );
}

function ProjectRow({ project: p }: { project: (typeof projects)[number] }) {
  const link = p.links[0];
  return (
    <div className="row">
      <h3 className="label">
        <a href={link.href} {...ext}>
          {p.title}&nbsp;<span aria-hidden="true">↗</span>
        </a>
      </h3>
      <div>
        <p>{p.blurb}</p>
        <p className="stack">{p.stack.join(" · ")}</p>
      </div>
    </div>
  );
}
