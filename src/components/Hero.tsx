import { useEffect, useRef, useState } from 'react';
import { mountPortrait } from '../portraitMatrix';

const PORTRAIT = '/portrait.jpg';

export function Hero({ isLight }: { isLight: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  // Remount on theme change so the dots use the page's ink. The dots assemble from scattered, so the photo
  // is shown only when WebGL is unavailable (and without JS, see the .js rule in index.css).
  // WebGL setup is heavy on slow phones, so it waits until the page has loaded and the browser is idle.
  useEffect(() => {
    let dispose: (() => void) | null = null;
    const start = () => {
      dispose = mountPortrait(canvas.current!, {
        src: PORTRAIT,
        ink: isLight ? '#111111' : '#EDEDED',
        accent: isLight ? '#0B6F6B' : '#3ED6CF',
        // Fewer, bigger dots on the small phone portrait so it still reads as a face.
        grid: canvas.current!.clientWidth < 200 ? 96 : 170,
      });
      if (!dispose) setFallback(true);
    };
    const idle = (cb: () => void) =>
      'requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 2000 }) : setTimeout(cb, 200);
    let id = 0;
    const onLoad = () => { id = idle(start); };
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    return () => {
      window.removeEventListener('load', onLoad);
      if ('cancelIdleCallback' in window) cancelIdleCallback(id);
      clearTimeout(id);
      dispose?.();
    };
  }, [isLight]);

  return (
    <section id="about" className="hero" aria-labelledby="name">
      <div className="hero-in">
        <div className="portrait-box">
          <div className="portrait">
            <img src={PORTRAIT} alt="Portrait of Adam Olšer" width={280} height={280} className={fallback ? 'fallback' : undefined} />
            <canvas ref={canvas} aria-hidden="true" />
          </div>
        </div>
        <div className="hero-text">
          <p className="kicker">Software engineer</p>
          <h1 id="name">Adam Olšer</h1>
          <p className="tagline">I build reliable software that people use every day.</p>
          <dl className="facts">
            <div><dt>Location</dt><dd>Barcelona, ES</dd></div>
            <div><dt>Status</dt><dd>Open to roles</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
