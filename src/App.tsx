import { useEffect, useSyncExternalStore } from 'react';
import Lenis from 'lenis';
import { Hero } from './components/Hero';
import { Work } from './components/Work';
import { Skills } from './components/Skills';
import { Story } from './components/Story';
import { Contact } from './components/Contact';

// Dark by default; light lives on <html class="light"> (set by the inline script in index.html).
// The server snapshot is dark, so hydration matches the prerendered markup.
const subscribeTheme = (cb: () => void) => {
  const o = new MutationObserver(cb);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => o.disconnect();
};
const getLight = () => document.documentElement.classList.contains('light');

function App() {
  const isLight = useSyncExternalStore(subscribeTheme, getLight, () => false);

  // Smooth wheel/trackpad scrolling with Lenis, on desktop only. On touch devices it adds nothing (touch
  // scrolling stays native) but its non-passive touch listeners make every swipe wait for the main thread,
  // so phones get native scrolling and native smooth scrollIntoView. Reduced motion jumps instantly.
  // #links are handled here rather than by the browser: native hash navigation reloads some embedded
  // browsers, and Lenis's own `anchors` option doesn't cancel it.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const lenis = !reduced && desktop ? new Lenis({ lerp: 0.2, autoRaf: true }) : null;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = a && document.querySelector<HTMLElement>(a.hash);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target);
      else target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      lenis?.destroy();
    };
  }, []);

  function toggleTheme() {
    document.documentElement.classList.toggle('light', !isLight);
    localStorage.setItem('theme', isLight ? 'dark' : 'light');
  }

  return (
    <>
      <header className="hdr">
        <div className="wrap hdr-in">
          <a href="#about" className="mark" aria-label="AO, Adam Olšer, back to top">AO</a>
          <nav className="nav" aria-label="Main">
            <a href="#work">Work</a>
            <a href="#skills">Skills</a>
            <a href="#story">Story</a>
            <a href="#contact">Contact</a>
          </nav>
          <button
            type="button"
            className="toggle"
            onClick={toggleTheme}
            aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {/* Which icon shows is CSS-driven, so the prerendered page is right before hydration */}
            <svg className="sun" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
            <svg className="moon" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
          </button>
        </div>
      </header>
      <main className="wrap">
        <Hero isLight={isLight} />
        <Work />
        <Skills />
        <Story />
        <Contact />
      </main>
      <footer className="ftr">
        <div className="wrap ftr-in">
          <span>© Adam Olšer</span>
          <span>Built small · shipped end to end</span>
        </div>
      </footer>
    </>
  );
}

export default App;
