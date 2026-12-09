export function Story() {
  return (
    <section id="story" className="section centered" aria-labelledby="story-h">
      <p className="eyebrow">Story</p>
      <h2 id="story-h" className="title">I began by breaking software. Now I build it.</h2>
      <p className="body">
        I started in 2018 as a QA engineer, building better testing: a Cypress end-to-end suite that made our CI runs dependable. Then I moved into software engineering to build things myself. At Kiwi.com I built and maintained the account platform and its authentication (login, sessions, payments and profile), and worked on the OAuth 2.0 migration that made sign-in noticeably more reliable.
      </p>
      <p className="body">
        I led the React 19 and Next.js 15 migration across three major frontend projects with zero downtime, and documented the process for future upgrades. I also helped move our frontend projects from separate repositories into a single monorepo, and designed @kiwicom/nitro/auth, the shared authentication package used by several frontend projects and the native apps. Better observability and runbooks helped the team recover from incidents faster.
      </p>
    </section>
  );
}
