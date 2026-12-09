const CORE = ['JavaScript', 'TypeScript', 'Next.js', 'React.js', 'GraphQL', 'Relay', 'REST APIs', 'Node.js', 'Express', 'XState', 'React Hook Form'];
const TOOLING = ['Cypress', 'Vitest', 'React Testing Library', 'Datadog APM', 'Docker', 'Kubernetes', 'GitLab CI/CD', 'Figma'];

export function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="stack-h">
      <h2 id="stack-h" className="eyebrow skills-h">Tech stack</h2>
      <div className="skills-grid">
        <div>
          <h3 className="sub">Core</h3>
          <div className="chips">
            {CORE.map((c) => <span key={c} className="chip">{c}</span>)}
          </div>
        </div>
        <div>
          <h3 className="sub">Tooling</h3>
          <ul className="tooling">
            {TOOLING.map((t) => <li key={t}><span aria-hidden="true">▪ </span>{t}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
