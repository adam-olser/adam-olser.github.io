import { useEffect, useRef } from 'react';

// Each card plays public/previews/<slug>.mp4, a short loop recorded from the real app whose end
// crossfades into its start; <slug>.webp is its first frame, shown as the poster.
const PROJECTS = [
  {
    name: 'Webhook Lab',
    tag: 'Backend',
    blurb: 'A webhook relay with signed, retried deliveries, replay and a live public dashboard.',
    demo: 'https://webhook-lab-adamolser.duckdns.org/',
    code: 'https://github.com/adam-olser/webhook-lab',
    slug: 'webhook-lab',
  },
  {
    name: 'Drift Board',
    tag: 'Realtime',
    blurb: 'A collaborative kanban board that syncs live. No account needed, and cards can be filtered by priority.',
    demo: 'https://driftboard-4yjg.onrender.com/',
    code: 'https://github.com/adam-olser/drift-board',
    slug: 'drift-board',
  },
  {
    name: 'QR Studio',
    tag: 'Full stack',
    blurb: 'A QR code generator with a rate-limited backend and a fast, clean web frontend.',
    demo: 'https://adam-olser.github.io/qr-studio/',
    code: 'https://github.com/adam-olser/qr-studio',
    slug: 'qr-studio',
  },
  {
    name: 'Capy Onsen',
    tag: 'Games',
    blurb: 'Pixel-art capybara onsen with six mini-games: memory match, bath bubbles, orange catch, capy run, capy stack, and Wordlebara.',
    demo: 'https://adam-olser.github.io/capy-onsen/',
    code: 'https://github.com/adam-olser/capy-onsen',
    slug: 'capy-onsen',
  },
];

// Desktop (a real hover pointer): plays while the card is hovered or focused, then rewinds to the poster frame.
// Touch: plays while on screen. Fetched only on first play either way; reduced motion keeps the poster.
function LoopVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.muted = true; // React doesn't reliably set the property on hydration; autoplay needs it
    const play = () => void v.play().catch(() => {});

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const card = v.closest('article')!;
      const stop = () => { v.pause(); v.currentTime = 0; };
      // Moving focus between the card's own links shouldn't restart it
      const blur = (e: FocusEvent) => { if (!card.contains(e.relatedTarget as Node | null)) stop(); };
      card.addEventListener('pointerenter', play);
      card.addEventListener('pointerleave', stop);
      card.addEventListener('focusin', play);
      card.addEventListener('focusout', blur);
      return () => {
        card.removeEventListener('pointerenter', play);
        card.removeEventListener('pointerleave', stop);
        card.removeEventListener('focusin', play);
        card.removeEventListener('focusout', blur);
      };
    }

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} width={960} height={720} muted loop playsInline preload="none" aria-hidden="true" />;
}

const ext = { target: '_blank', rel: 'noopener noreferrer' };

export function Work() {
  return (
    <section id="work" className="section" aria-labelledby="projects-h">
      <div className="work-head">
        <h2 id="projects-h" className="eyebrow">Selected work</h2>
        <span className="caption">Small products, shipped end to end.</span>
      </div>
      <div className="work-grid">
        {PROJECTS.map((p) => (
          <article key={p.name} className="card">
            <div className="shot">
              <a href={p.demo} {...ext} aria-label={`Open ${p.name} demo`}>
                <LoopVideo src={`/previews/${p.slug}.mp4`} poster={`/previews/${p.slug}.webp`} />
              </a>
              <span className="tag">{p.tag}</span>
            </div>
            <div className="card-body">
              <div>
                <h3>{p.name}</h3>
                <p>{p.blurb}</p>
              </div>
              <div className="btns">
                <a href={p.code} {...ext} className="btn">Code</a>
                <a href={p.demo} {...ext} className="btn btn-fill">Demo</a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
