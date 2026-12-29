import Background from "./Background";
import Icon from "./Icon";
import { education, experience, profile, projects, skills } from "./content";

const ext = { rel: "noopener noreferrer" };
const featured = projects.filter((p) => p.featured);
const others = projects.filter((p) => !p.featured);

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Background />
      <div className="page">
        <header className="hero">
          <h1>{profile.name}</h1>
          <p className="tagline">{profile.title}</p>
          <p className="muted">{profile.location}</p>
          <ul className="chips" aria-label="Links">
            <li>
              <a className="chip" href={profile.resume}>
                <Icon name="file" /> Résumé
              </a>
            </li>
            <li>
              <a className="chip" href={`mailto:${profile.email}`}>
                <Icon name="mail" /> Email
              </a>
            </li>
            <li>
              <a className="chip" href={profile.github} {...ext}>
                <Icon name="github" /> GitHub
              </a>
            </li>
            <li>
              <a className="chip" href={profile.linkedin} {...ext}>
                <Icon name="linkedin" /> LinkedIn
              </a>
            </li>
          </ul>
        </header>

        <main id="main" tabIndex={-1}>
          <Section id="about" title="About">
            <p className="prose">{profile.about}</p>
          </Section>

          <Section id="experience" title="Experience">
            <ol className="jobs">
              {experience.map((job) => (
                <li key={job.company}>
                  <h3>
                    {job.role} <span className="at">at</span> {job.company}
                  </h3>
                  <p className="meta">
                    {job.period} · {job.location}
                  </p>
                  <ul className="bullets">
                    {job.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="projects" title="Projects">
            <div className="featured">
              {featured.map((p) => (
                <ProjectCard key={p.title} project={p} />
              ))}
            </div>
            <div className="grid">
              {others.map((p) => (
                <ProjectCard key={p.title} project={p} />
              ))}
            </div>
          </Section>

          <Section id="skills" title="Skills">
            <dl className="skills">
              {skills.map((s) => (
                <div key={s.group}>
                  <dt>{s.group}</dt>
                  <dd>{s.items}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="education" title="Education">
            <p>{education}</p>
          </Section>

          <Section id="contact" title="Contact">
            <p className="prose">Open to backend, data, and AI engineering roles. Email is the fastest way to reach me.</p>
            <p className="primary-links">
              <a className="button" href={`mailto:${profile.email}`}>
                <Icon name="mail" /> {profile.email}
              </a>
              <a className="button" href={profile.linkedin} {...ext}>
                <Icon name="linkedin" /> LinkedIn
              </a>
            </p>
            <p className="secondary-links">
              <a href={profile.github} {...ext}>
                <Icon name="github" /> GitHub
              </a>
              <a href={profile.instagram} {...ext}>
                <Icon name="instagram" /> Instagram
              </a>
            </p>
          </Section>
        </main>

        <footer className="muted">
          {profile.name} · {profile.location}
        </footer>
      </div>
    </>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );
}

function ProjectCard({ project: p }: { project: (typeof projects)[number] }) {
  return (
    <article className={p.featured ? "card card-featured" : "card"}>
      <h3>{p.title}</h3>
      <p>{p.blurb}</p>
      <ul className="stack" aria-label="Tech stack">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p className="card-links">
        {p.links.map((l) => (
          <a key={l.href} href={l.href} aria-label={`${l.label}: ${p.title}`} {...ext}>
            {l.label} <Icon name="external" />
          </a>
        ))}
      </p>
    </article>
  );
}
