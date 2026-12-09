import {
  siCypress, siDatadog, siDocker, siExpress, siFigma, siGitlab, siGraphql, siJavascript, siKubernetes,
  siNextdotjs, siNodedotjs, siOpenapiinitiative, siReact, siRelay, siTestinglibrary,
  siTypescript, siVitest, siXstate, type SimpleIcon,
} from 'simple-icons';

const CORE: [string, SimpleIcon][] = [
  ['JavaScript', siJavascript], ['TypeScript', siTypescript], ['Next.js', siNextdotjs], ['React.js', siReact],
  ['GraphQL', siGraphql], ['Relay', siRelay], ['REST APIs', siOpenapiinitiative], ['Node.js', siNodedotjs],
  ['Express', siExpress], ['XState', siXstate],
];
const TOOLING: [string, SimpleIcon][] = [
  ['Cypress', siCypress], ['Vitest', siVitest], ['React Testing Library', siTestinglibrary], ['Datadog APM', siDatadog],
  ['Docker', siDocker], ['Kubernetes', siKubernetes], ['GitLab CI/CD', siGitlab], ['Figma', siFigma],
];

// Monochrome brand marks (simple-icons, CC0), drawn in the surrounding text colour.
const Logo = ({ icon }: { icon: SimpleIcon }) => (
  <svg className="logo" viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>
);

export function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="stack-h">
      <h2 id="stack-h" className="eyebrow skills-h">Tech stack</h2>
      <div className="skills-grid">
        <div>
          <h3 className="sub">Core</h3>
          <div className="chips">
            {CORE.map(([name, icon]) => <span key={name} className="chip"><Logo icon={icon} />{name}</span>)}
          </div>
        </div>
        <div>
          <h3 className="sub">Tooling</h3>
          <ul className="tooling">
            {TOOLING.map(([name, icon]) => <li key={name}><Logo icon={icon} />{name}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
