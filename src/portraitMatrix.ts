// Scroll-driven particle portrait. Plain WebGL, no dependencies.
// The photo is sampled into a grid of dots. The dots assemble into the portrait while the
// canvas sits near the middle of the viewport, scatter as it scrolls away, and are pushed
// aside by the pointer. Returns a dispose fn, or null when WebGL is unavailable.

const VERT = `
attribute vec2 aPos; attribute float aVal; attribute vec3 aRand;
uniform float uProg, uTime, uSize, uAct; uniform vec2 uMouse;
varying float vVal; varying float vMix;
void main(){
  float delay = aRand.z * 0.55;
  float p = smoothstep(delay, delay + 0.45, uProg);
  vec2 dir = normalize(aPos + (aRand.xy - 0.5) * 0.7 + 0.0001);
  vec2 scat = aPos + dir * (0.30 + aRand.x * 0.8) + vec2(0.0, -0.22 - aRand.y * 0.5);
  vec2 pos = mix(scat, aPos, p);
  pos += vec2(sin(uTime * 0.8 + aRand.x * 6.2831), cos(uTime * 0.6 + aRand.y * 6.2831)) * 0.0035 * (0.4 + p);
  vec2 d = pos - uMouse; float dist = length(d);
  float f = uAct * smoothstep(0.17, 0.0, dist);
  pos += normalize(d + 0.0001) * f * 0.07 * (0.5 + aRand.z);
  vVal = aVal; vMix = 1.0 - p;
  gl_Position = vec4(pos * 2.0, 0.0, 1.0);
  gl_PointSize = uSize * (0.45 + aVal * 1.0) * (0.55 + 0.45 * p) * (1.0 + f * 0.8);
}`;

const FRAG = `
precision mediump float;
uniform vec3 uInk; uniform vec3 uAccent;
varying float vVal; varying float vMix;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.35, d) * (0.5 + 0.5 * vVal);
  a *= 1.0 - 0.45 * vMix;
  vec3 c = mix(uInk, uAccent, clamp(vMix * 1.2, 0.0, 1.0));
  gl_FragColor = vec4(c * a, a);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function shader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
  gl.deleteShader(s);
  return null;
}

interface Options {
  src: string;
  ink: string;
  accent: string;
  grid?: number;
  onReady?: () => void;
}

export function mountPortrait(canvas: HTMLCanvasElement, opts: Options): (() => void) | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const vs = shader(gl, gl.VERTEX_SHADER, VERT);
  const fs = shader(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const N = opts.grid ?? 170;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uProg = U('uProg'), uTime = U('uTime'), uSize = U('uSize'), uAct = U('uAct'), uMouse = U('uMouse');
  gl.uniform3fv(U('uInk'), rgb(opts.ink));
  gl.uniform3fv(U('uAccent'), rgb(opts.accent));
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const buf = gl.createBuffer();
  const stride = 6 * 4;
  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aVal = gl.getAttribLocation(prog, 'aVal');
  const aRand = gl.getAttribLocation(prog, 'aRand');

  let count = 0;
  let progress = reduced ? 1 : 0;
  let mx = 0, my = 0, act = 0, actTarget = 0;
  let visible = true, raf = 0, dead = false;
  const t0 = performance.now();

  function draw(now: number) {
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    if (!count) return;
    gl!.uniform1f(uProg, progress);
    gl!.uniform1f(uTime, now / 1000);
    gl!.uniform1f(uAct, act);
    gl!.uniform2f(uMouse, mx, my);
    gl!.drawArrays(gl!.POINTS, 0, count);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 300, h = canvas.clientHeight || w;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform1f(uSize, (w / N) * 1.55 * dpr);
    if (reduced) draw(0);
  }

  // 1 while the canvas centre sits near 42% of the viewport height, falling off as it scrolls away.
  function scrollTarget() {
    const r = canvas.getBoundingClientRect();
    const off = Math.abs((r.top + r.height / 2) / (window.innerHeight || 800) - 0.42);
    return Math.max(0, Math.min(1, 1 - Math.max(0, off - 0.12) / 0.55));
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    progress += (scrollTarget() - progress) * 0.08;
    act += (actTarget - act) * 0.1;
    draw(now - t0);
  }

  function onMove(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5;
    my = 0.5 - (e.clientY - r.top) / r.height;
    actTarget = 1;
  }
  const onLeave = () => { actTarget = 0; };

  const img = new Image();
  img.onload = () => {
    if (dead) return;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    x.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, N, N);
    const px = x.getImageData(0, 0, N, N).data;
    const data: number[] = [];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = (j * N + i) * 4;
        const lum = (0.2126 * px[k] + 0.7152 * px[k + 1] + 0.0722 * px[k + 2]) / 255;
        let v = Math.max(0, Math.min(1, (1 - lum - 0.18) / 0.62));
        v = v * v * (3 - 2 * v);
        if (v < 0.08) continue;
        data.push(
          (i + 0.5 + (Math.random() - 0.5) * 0.5) / N - 0.5,
          0.5 - (j + 0.5 + (Math.random() - 0.5) * 0.5) / N,
          v, Math.random(), Math.random(), Math.random(),
        );
      }
    }
    count = data.length / 6;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aVal); gl.vertexAttribPointer(aVal, 1, gl.FLOAT, false, stride, 8);
    gl.enableVertexAttribArray(aRand); gl.vertexAttribPointer(aRand, 3, gl.FLOAT, false, stride, 12);
    resize();
    opts.onReady?.();
  };
  img.src = opts.src;

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; });
  io.observe(canvas);
  if (!reduced) {
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(frame);
  }

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    ro.disconnect();
    io.disconnect();
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
  };
}
