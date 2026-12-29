import Mark from "./Mark";
import { education, experience, profile, projects, skills } from "./content";

const ext = { rel: "noopener noreferrer" };
const featured = projects.filter((p) => p.featured);
const earlier = projects.filter((p) => !p.featured);

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="page">
        <header>
          <Mark />
          <h1>{profile.name}</h1>
          <p className="muted">{profile.title}</p>
        </header>

        <main id="main" tabIndex={-1}>
          <section aria-label="About">
            {profile.about.map((para) => (
              <p key={para}>{para}</p>
            ))}
            <p className="links">
              <a href={`mailto:${profile.email}`}>Email</a>
              <a href={profile.linkedin} {...ext}>LinkedIn</a>
              <a href={profile.github} {...ext}>GitHub</a>
              <a href={profile.resume}>Résumé</a>
            </p>
          </section>

          <Section id="work" title="Work">
            {experience.map((job) => (
              <Row key={job.company} label={job.period}>
                <h3>
                  {job.company} <span className="muted">· {job.role}</span>
                </h3>
                {job.bullets.map((b) => (
                  <p key={b} className="detail">{b}</p>
                ))}
              </Row>
            ))}
          </Section>

          <Section id="projects" title="Projects">
            {featured.map((p) => <ProjectRow key={p.title} project={p} />)}
            <h3 className="subhead">Earlier</h3>
            {earlier.map((p) => <ProjectRow key={p.title} project={p} />)}
          </Section>

          <Section id="skills" title="Skills">
            {skills.map((s) => (
              <Row key={s.group} label={s.group}>
                <p>{s.items}</p>
              </Row>
            ))}
          </Section>

          <Section id="education" title="Education">
            <p>{education}</p>
          </Section>

          <Section id="contact" title="Contact">
            <p>
              I’m open to backend, data and AI engineering roles. The fastest way to reach me is{" "}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>, or message me on{" "}
              <a href={profile.linkedin} {...ext}>LinkedIn</a>. I’m also on{" "}
              <a href={profile.github} {...ext}>GitHub</a> and{" "}
              <a href={profile.instagram} {...ext}>Instagram</a>.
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="row">
      <p className="label muted">{label}</p>
      <div>{children}</div>
    </div>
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
        <p className="muted small">{p.stack.join(" · ")}</p>
      </div>
    </div>
  );
}
