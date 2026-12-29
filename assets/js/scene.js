/* =====================================================================
   Particle scene behind the page. Plain WebGL2, no library, no build step.

   One cloud of particles takes a different shape in each section:
     map     the Philippines, with real mountain heights (terrain.js)
     wave    a calm sea of light behind reading sections
     layers  four stacked planes: front-end, back-end, data, tools
     helix   two strands for the career timeline
     dust    a quiet field behind the project work
   Sections opt in with data-scene="hero|dive|wave|layers|dust|helix|contact|finale".
   Text blocks marked data-quiet keep the particles behind them faint, so words stay readable.

   Motion modes: full (default), calm (default when the system asks for reduced
   motion: no camera flights, only twinkle and data pulses) and off (still image).
   ===================================================================== */
(() => {
  'use strict';
  const canvas = document.getElementById('scene');
  const root = document.documentElement;
  const T = window.TERRAIN;
  if (!canvas || !T) return;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) { root.classList.add('no-webgl'); stillMap(); return; }

  // Without WebGL (old or remote-controlled computers) the first screen gets a still dot map instead
  function stillMap() {
    const c = canvas.getContext('2d'); if (!c) return;
    const paint = () => {
      const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2), k = Math.min((h * 0.8) / T.ny, (w * 0.36) / T.nx), x0 = w * (w < 1024 ? 0.5 : 0.72) - (T.nx * k) / 2, y0 = h * 0.12;
      canvas.width = w * d; canvas.height = h * d; c.scale(d, d); c.fillStyle = root.classList.contains('dark') ? '#22d3ee' : '#0e7490';
      let cell = 0, z = 0, land = 0;
      for (const run of T.runs.split(' ')) {
        for (let n = parseInt(run, 36); n > 0; n--, cell++) if (land) {
          const v = (T.z.charCodeAt(z++) - 35) / 56, i = cell % T.nx, j = (cell / T.nx) | 0;
          if (i % 2 || j % 2) continue;
          c.globalAlpha = (w < 1024 ? 0.3 : 0.45) + v * 0.4; c.beginPath(); c.arc(x0 + i * k, y0 + j * k, 0.75 + v * 1.1, 0, 7); c.fill();
        }
        land ^= 1;
      }
    };
    paint(); addEventListener('resize', paint); new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- places ---------- */
  const LON = 121.75, LAT = 12.85, TAU = Math.PI * 2;
  const ground = (lon, lat) => [(lon - LON) * T.cos, -(lat - LAT)];
  const HOME = { name: 'Quezon City', lon: 121.04, lat: 14.68 };
  const HUBS = [
    { name: 'Laoag', lon: 120.59, lat: 18.2 }, { name: 'Tuguegarao', lon: 121.73, lat: 17.61 }, { name: 'Baguio', lon: 120.6, lat: 16.4 },
    { name: 'Legazpi', lon: 123.74, lat: 13.14 }, { name: 'Puerto Princesa', lon: 118.74, lat: 9.74 }, { name: 'Iloilo', lon: 122.56, lat: 10.72 },
    { name: 'Cebu', lon: 123.89, lat: 10.32 }, { name: 'Tacloban', lon: 125.0, lat: 11.24 }, { name: 'Cagayan de Oro', lon: 124.65, lat: 8.48 },
    { name: 'Davao', lon: 125.61, lat: 7.07 }, { name: 'Zamboanga', lon: 122.08, lat: 6.92 },
  ];
  // Great-circle distance from Quezon City, in kilometres
  const km = (b) => {
    const r = Math.PI / 180, f1 = HOME.lat * r, f2 = b.lat * r, df = f2 - f1, dl = (b.lon - HOME.lon) * r;
    const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
    return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
  };

  /* ---------- particles ---------- */
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const LAND = 0, SEA = 1, ARC = 2, HUB = 3, HOMEK = 4, RING = 5;
  const fixed = [], field = [];   // fixed: always drawn. field: shuffled, so fewer can be drawn on small devices

  const heights = new Map();
  { // unpack terrain: alternating sea/land run lengths, one character per land cell
    const runs = T.runs.split(' ').map((r) => parseInt(r, 36));
    const isLand = new Uint8Array(T.nx * T.ny);
    let cell = 0, z = 0, land = 0;
    for (const len of runs) {
      for (let i = 0; i < len; i++, cell++) if (land) { isLand[cell] = 1; heights.set(cell, (T.z.charCodeAt(z++) - 35) / 56); }
      land ^= 1;
    }
    for (const [c, n] of heights) {
      const i = c % T.nx, j = (c / T.nx) | 0, jit = T.step * 0.55;
      const x = T.lon0 + ((i + 0.5) * T.step) / T.cos + (rnd() - 0.5) * jit, lat = T.lat1 - (j + 0.5) * T.step + (rnd() - 0.5) * jit;
      const [gx, gz] = ground(x, lat);
      field.push({ k: LAND, p: [gx, Math.pow(n, 1.7) * 1.25, gz], h: n });
    }
    const near = (gx, gz) => {
      const i = Math.floor(((gx / T.cos + LON - T.lon0) * T.cos) / T.step), j = Math.floor((T.lat1 - (LAT - gz)) / T.step);
      return i >= 0 && j >= 0 && i < T.nx && j < T.ny && isLand[j * T.nx + i];
    };
    const s = 0.215;
    for (let gz = -11.5; gz < 11.5; gz += s) for (let gx = -11; gx < 11; gx += s) {
      const x = gx + (rnd() - 0.5) * s * 0.35, zz = gz + (rnd() - 0.5) * s * 0.35;
      const edge = Math.hypot(x / 10.5, zz / 11.5);
      if (edge > 1 || near(x, zz)) continue;
      field.push({ k: SEA, p: [x, -0.05, zz], h: Math.pow(1 - edge, 0.75) });
    }
  }
  for (let i = field.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [field[i], field[j]] = [field[j], field[i]]; }

  const home = ground(HOME.lon, HOME.lat);
  HUBS.forEach((h, a) => {
    const g = (h.g = ground(h.lon, h.lat)), len = Math.hypot(g[0] - home[0], g[1] - home[1]), up = 0.35 + len * 0.24;
    const n = Math.round(46 + len * 15), phase = rnd();
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = 4 * up * t * (1 - t) + 0.06;
      fixed.push({ k: ARC, p: [home[0] + (g[0] - home[0]) * t, y, home[1] + (g[1] - home[1]) * t], h: 0, arc: [t, phase + a] });
    }
    fixed.push({ k: HUB, p: [g[0], 0.08, g[1]], h: 1 });
  });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 120; i++) fixed.push({ k: RING, p: [home[0], 0.07, home[1]], h: 0, arc: [i / 120, r * 0.5] });
  fixed.push({ k: HOMEK, p: [home[0], 0.12, home[1]], h: 1 });

  const all = fixed.concat(field), N = all.length, FIXED = fixed.length;
  const shapes = {};
  const make = (name, fn) => {
    const a = new Float32Array(N * 3);
    all.forEach((q, i) => a.set(fn(q, i, i / N), i * 3));
    shapes[name] = a;
  };
  make('map', (q) => q.p);
  make('wave', () => [(rnd() - 0.5) * 38, 0, (rnd() - 0.62) * 27]);
  make('dust', () => { const a = rnd() * TAU, r = 5 + Math.pow(rnd(), 0.6) * 17; return [Math.cos(a) * r, (rnd() - 0.5) * 20, Math.sin(a) * r * 0.7 - 3]; });
  make('layers', () => {
    const L = (rnd() * 4) | 0, y = (1.5 - L) * 1.75, S = 3.1, pick = rnd();
    const edge = () => { const e = (rnd() * 4) | 0, u = (rnd() * 2 - 1) * S; return e === 0 ? [u, S] : e === 1 ? [u, -S] : e === 2 ? [S, u] : [-S, u]; };
    if (pick < 0.3) { const [x, z] = edge(); return [x, y + (rnd() - 0.5) * 0.04, z]; }                               // bright rim
    if (pick < 0.36) { const c = [[1, 1], [1, -1], [-1, 1], [-1, -1]][(rnd() * 4) | 0]; return [c[0] * S, (rnd() * 2 - 1) * 2.62, c[1] * S]; } // corner posts
    if (pick < 0.42) return [(rnd() - 0.5) * 0.1 + ((rnd() * 5) | 0) - 2, (rnd() * 2 - 1) * 2.62, (rnd() - 0.5) * 0.1 + ((rnd() * 5) | 0) - 2]; // signal lines
    const g = 13, i = ((rnd() * (g + 1)) | 0) / g, u = rnd();                                                            // grid lines
    return rnd() < 0.5 ? [(i * 2 - 1) * S, y, (u * 2 - 1) * S] : [(u * 2 - 1) * S, y, (i * 2 - 1) * S];
  });
  make('helix', () => {
    const u = rnd() * 2 - 1, y = u * 15, a = y * 0.62, pick = rnd();
    if (pick < 0.7) { const s = rnd() < 0.5 ? 0 : Math.PI, j = 0.09; return [Math.cos(a + s) * 2.1 + (rnd() - 0.5) * j, y + (rnd() - 0.5) * j, Math.sin(a + s) * 2.1 + (rnd() - 0.5) * j]; }
    if (pick < 0.88) { const yy = Math.round(y / 0.62) * 0.62, aa = yy * 0.62, t = rnd() * 2 - 1; return [Math.cos(aa) * 2.1 * t, yy, Math.sin(aa) * 2.1 * t]; }
    const r = 3 + rnd() * 6, b = rnd() * TAU; return [Math.cos(b) * r, y, Math.sin(b) * r];
  });

  /* ---------- shaders ---------- */
  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aFrom; layout(location=1) in vec3 aTo; layout(location=2) in vec4 aData; layout(location=3) in vec2 aArc;
  uniform mat4 uView, uProj; uniform vec4 uAmtF, uAmtT;   // map, wave, layers, helix
  uniform vec3 uMouse; uniform vec2 uShift, uHome;
  uniform float uTime, uMix, uIntro, uPx, uFocus, uAper, uAlpha, uDpr, uDark, uSpin;
  uniform vec4 uQuiet[6]; uniform vec2 uRes; uniform float uHush;   // text boxes in pixels: centre, half size
  out vec4 vCol; out float vSoft;
  const float PI = 3.14159265;
  void main() {
    float r = aData.x, kind = aData.y, h = aData.z, amp = aData.w;
    float m = clamp(uMix * 1.55 - r * .55, 0., 1.); m = m * m * (3. - 2. * m);
    vec4 amt = mix(uAmtF, uAmtT, m);
    vec3 p = mix(aFrom, aTo, m);
    float s = sin(m * PI);
    p += s * vec3(sin(r * 41. + p.z * .4), cos(r * 57. + p.x * .3), sin(r * 73.)) * 1.5;
    float glow = 0.;

    // sea swell and the wave field
    float sea = step(.5, kind) * step(kind, 1.5);
    p.y += amt.x * sea * (sin(p.x * 1.1 + uTime * .8) + cos(p.z * .9 - uTime * .6)) * .07;
    float w = sin(p.x * .42 + uTime * .45) * .62 + cos(p.z * .6 - uTime * .32) * .5 + sin((p.x + p.z) * .23 + uTime * .2) * .85;
    p.y += amt.y * w; glow += amt.y * smoothstep(.5, 1.9, w) * .9;

    // spin for the standing shapes
    float a = uSpin * (amt.z + amt.w); p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;

    // arrival: the network lights up outward from Quezon City
    float d = length(p.xz - uHome) * .088;
    float k = clamp(uIntro * 1.9 - d * .85 - r * .22, 0., 1.); k = 1. - pow(1. - k, 3.);
    float front = smoothstep(.0, .35, k) * (1. - smoothstep(.55, 1., k));
    p.y += (1. - k) * (2.2 + r * 4.5) * amt.x; p.xz += (1. - k) * amt.x * vec2(sin(r * 90.), cos(r * 70.)) * 1.4;
    glow += front * 1.4 * amt.x;

    // cursor lifts the terrain
    float lift = exp(-dot(p.xz - uMouse.xy, p.xz - uMouse.xy) * .95) * uMouse.z * amt.x;
    p.y += lift * (.22 + h * .35) * (1. - step(1.5, kind)); glow += lift * 1.1;

    // colour and size by role
    vec3 col; float size, al, pulse = 0.;
    if (kind < .5) {
      col = mix(vec3(.03, .33, .45), vec3(.10, .80, .93), smoothstep(.0, .42, h));
      col = mix(col, vec3(.78, .97, 1.), smoothstep(.42, .95, h));
      if (r > .93) col = mix(col, vec3(.60, .48, 1.), .8);
      size = .030 + h * .016; al = .62 + h * .38;
      float tw = pow(.5 + .5 * sin(uTime * (.6 + r * 1.6) + r * 80.), 18.); glow += tw * .7;
    } else if (kind < 1.5) {
      col = mix(vec3(.10, .26, .50), vec3(.24, .30, .72), r); size = .026; al = .62 * h;
    } else if (kind < 2.5) {
      float pos = fract(uTime * (.16 + fract(aArc.y) * .07) + aArc.y * .37) * 1.35;
      float tail = pos - aArc.x; pulse = step(0., tail) * exp(-tail * 13.);
      col = mix(vec3(.13, .72, .90), vec3(.62, .50, 1.), aArc.x); col = mix(col, vec3(1.), pulse);
      size = .028 + pulse * .07; al = (.42 + pulse) * amt.x;
      al *= smoothstep(.45, .95, uIntro);
    } else if (kind < 3.5) { col = vec3(.90, .97, 1.); size = .10; al = amt.x * smoothstep(.5, 1., uIntro); }
    else if (kind < 4.5) { col = vec3(1., .30, .22); size = .19 + .03 * sin(uTime * 2.6); al = amt.x; glow = .5; }
    else {
      float t = fract(uTime * .22 + aArc.y), g = aArc.x * 2. * PI;
      p.xz += vec2(cos(g), sin(g)) * t * 1.5 * amt.x; col = vec3(1., .38, .30); size = .026; al = (1. - t) * .75 * amt.x * smoothstep(.2, .5, uIntro);
    }
    // the four stack layers keep the colours of their cards: front-end, back-end, data, tools
    vec3 lc = p.y > 1.75 ? vec3(.13, .83, .93) : p.y > 0. ? vec3(1., .30, .23) : p.y > -1.75 ? vec3(.20, .83, .60) : vec3(.62, .46, 1.);
    col = mix(col, lc, amt.z * .92);
    vec3 hc = mix(vec3(.13, .83, .93), vec3(.56, .36, .98), smoothstep(-7., 7., p.y)); col = mix(col, hc, amt.w * .85);
    float other = 1. - amt.x;
    size = mix(size, .030 + r * r * .035, other); al = mix(al * mix(1., k, amt.x), .30 + r * .5, other);

    col = mix(col, vec3(1.), clamp(glow * .35, 0., .6)); al *= 1. + glow; size *= 1. + glow * .4;
    if (uDark < .5) { // ink on paper: deep teal land, pale sea, coral data pulses
      vec3 L = kind < .5 ? (r > .93 ? vec3(.42, .30, .92) : mix(vec3(.05, .64, .75), vec3(.02, .25, .42), smoothstep(.02, .5, h))) : kind < 1.5 ? mix(vec3(.42, .60, .76), vec3(.50, .50, .84), r)
        : kind < 2.5 ? mix(mix(vec3(.08, .60, .74), vec3(.46, .34, .92), aArc.x), vec3(.95, .25, .16), clamp(pulse * 1.3, 0., 1.)) : kind < 3.5 ? vec3(.02, .25, .42) : vec3(.93, .22, .14);
      L = mix(L, mix(vec3(.06, .58, .74), vec3(.44, .32, .90), r * r), 1. - amt.x);
      L = mix(L, lc * vec3(.82, .72, .86), amt.z); L = mix(L, mix(vec3(.03, .56, .72), vec3(.44, .28, .90), smoothstep(-7., 7., p.y)), amt.w);
      col = mix(L, col, .12); al *= 1.12; size *= 1. + .12 * amt.x;
    }

    vec4 mv = uView * vec4(p, 1.); float depth = -mv.z;
    gl_Position = uProj * mv; gl_Position.xy += uShift * gl_Position.w;
    float px = size * uPx / depth, coc = abs(depth - uFocus) * uAper * uDpr * (kind > 1.5 ? .25 : 1.), full = max(px + coc, 1.35 * uDpr);
    al *= min(1., (px * px + 1.2) / (full * full) + .035);
    gl_PointSize = min(full, 46. * uDpr);
    vSoft = clamp(coc / full, 0., 1.);
    al *= smoothstep(.6, 2.2, depth);
    vec2 sp = (gl_Position.xy / gl_Position.w * .5 + .5) * uRes; float q = 1.;
    for (int i = 0; i < 6; i++) { vec2 e = abs(sp - uQuiet[i].xy) - uQuiet[i].zw; q = min(q, smoothstep(-8., 72., (length(max(e, 0.)) + min(max(e.x, e.y), 0.)) / uDpr)); }
    al *= mix(uHush, 1., q);
    vCol = vec4(col, clamp(al * uAlpha, 0., 1.));
  }`;
  const FS = `#version 300 es
  precision highp float; in vec4 vCol; in float vSoft; uniform float uDark; out vec4 o;
  void main() {
    float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
    float disc = 1. - smoothstep(mix(.35, .82, vSoft), 1., d);
    float a = vCol.a * disc;
    o = vec4(vCol.rgb * a, uDark > .5 ? 0. : a);          // additive light on dark, ink on light
  }`;
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); root.classList.add('no-webgl'); return; }
  gl.useProgram(prog);
  const U = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(prog, k))) });
  const upload = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return b; };
  const buf = Object.fromEntries(Object.entries(shapes).map(([k, a]) => [k, upload(a)]));
  const data = new Float32Array(N * 4), arc = new Float32Array(N * 2);
  all.forEach((q, i) => { data.set([rnd(), q.k, q.h, 1], i * 4); if (q.arc) arc.set(q.arc, i * 2); });
  const attr = (loc, b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
  attr(2, upload(data), 4); attr(3, upload(arc), 2);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  const AMT = { map: [1, 0, 0, 0], wave: [0, 1, 0, 0], layers: [0, 0, 1, 0], helix: [0, 0, 0, 1], dust: [0, 0, 0, 0] };

  /* ---------- camera positions, one per section type ---------- */
  // eye, look: world units (1 = one degree). shift: where the subject sits on screen (-1..1). aper: depth-of-field strength
  const KEY = {
    hero:    { shape: 'map',    eye: [-1.5, 20.4, 14.2], look: [0, 0, 0.25],     shift: [0.42, -0.03], alpha: 1,    aper: 0.4 },
    dive:    { shape: 'map',    eye: [-3.6, 3.4, 5.6],   look: [0.3, 0.4, -2.6], shift: [0.3, 0.2],    alpha: 0.95, aper: 1.3 },
    wave:    { shape: 'wave',   eye: [0, 4.2, 13],       look: [0, -0.6, -4],    shift: [0, -0.34],    alpha: 0.34, aper: 0.9 },
    layers:  { shape: 'layers', eye: [0, 5.6, 12.5],     look: [0, 0, 0],        shift: [0.62, 0.0],   alpha: 0.62, aper: 0.35 },
    dust:    { shape: 'dust',   eye: [0, 1, 15],         look: [0, 0, 0],        shift: [0, 0],        alpha: 0.28, aper: 0.8 },
    helix:   { shape: 'helix',  eye: [0, 0, 13],         look: [0, 0, 0],        shift: [-0.66, 0],    alpha: 0.4,  aper: 0.7 },
    contact: { shape: 'wave',   eye: [2, 3.2, 12],       look: [0, -0.4, -4],    shift: [0, -0.4],     alpha: 0.32, aper: 0.9 },
    finale:  { shape: 'map',    eye: [4.8, 13.4, 22.4],  look: [0, 0.2, 0],      shift: [0, 0.46],      alpha: 0.95, aper: 0.7 },
  };
  const narrow = { hero: { shift: [0.02, 0.5], alpha: 1, eye: [-3.6, 32, 25], aper: 0.25 }, dive: { shift: [-0.1, 0.42], alpha: 0.85 }, layers: { shift: [0.1, 0.1], alpha: 0.3 }, helix: { shift: [0.55, 0], alpha: 0.22 }, wave: { alpha: 0.3 }, contact: { alpha: 0.28 }, finale: { shift: [0, 0.42], alpha: 0.9, eye: [5.4, 11, 24] } };

  /* ---------- state ---------- */
  let W = 1, H = 1, dpr = 1, quality = 1, small = false, anchors = [], pos = 0, target = 0, dark = true;
  let mode = 'full', t = 0, last = 0, raf = 0, dirty = true, intro = 0, introGo = false, fade = 1;
  const drag = { x: 0, y: 0, vx: 0, tx: 0, ty: 0, on: false }, ptr = { x: 0, y: 0, sx: 0, sy: 0, in: false, amt: 0, gx: 99, gz: 99 };
  let bound = '', frames = [], view = null;

  const lerp = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
  const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const keyOf = (name) => (small && narrow[name] ? { ...KEY[name], ...narrow[name] } : KEY[name]);

  const quiet = new Float32Array(24); let blocks = [];
  function textBox(el) { // union of the text lines, not of the full-width blocks around them
    const r = document.createRange(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const add = (b) => { if (b.width && b.height) { x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom); } };
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (walk.currentNode.data.trim()) { r.selectNodeContents(walk.currentNode); add(r.getBoundingClientRect()); }
    return x1 < x0 ? null : [x0, y0, x1, y1];
  }
  function measureQuiet() {
    blocks = [...document.querySelectorAll('[data-quiet]')].map((el) => { const b = textBox(el), e = el.getBoundingClientRect(); return b && { el, dx: b[0] - e.left, dy: b[1] - e.top, w: b[2] - b[0], h: b[3] - b[1], sticky: getComputedStyle(el).position === 'sticky', x: e.left, y: e.top + scrollY }; }).filter(Boolean);
  }
  function placeQuiet() {
    let n = 0; quiet.fill(0); for (let i = 0; i < 6; i++) { quiet[i * 4] = quiet[i * 4 + 1] = -1e5; }
    for (const b of blocks) {
      if (n > 5) break;
      let x = b.x, y = b.y - scrollY; if (b.sticky) { const e = b.el.getBoundingClientRect(); x = e.left; y = e.top; }
      y += b.dy; if (y > H + 80 || y + b.h < -80) continue;
      quiet.set([(x + b.dx + b.w / 2) * dpr, (H - y - b.h / 2) * dpr, (b.w / 2) * dpr, (b.h / 2) * dpr], n++ * 4);
    }
  }
  function measure() {
    small = innerWidth < 1024;
    dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2) * quality;
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // Each section holds its shape in the middle of its height and morphs near its edges
    anchors = [...document.querySelectorAll('[data-scene]')].filter((el) => el.offsetParent !== null || el.offsetHeight).map((el) => {
      const r = el.getBoundingClientRect(), top = r.top + scrollY, pad = Math.min(r.height * 0.3, H * 0.42);
      return { name: el.dataset.scene, a: top + pad, b: top + r.height - pad };
    }).sort((x, y) => x.a - y.a);
    if (anchors[0]) anchors[0].a = -1e6;
    measureQuiet(); dirty = true; locate();
  }
  function locate() {
    const c = scrollY + H * 0.5;
    if (anchors[0] && anchors[0].name === 'hero') anchors[0].b = H * 0.56;
    let i = 0; while (i < anchors.length - 1 && c > anchors[i + 1].a) i++;
    const A = anchors[i], B = anchors[i + 1];
    target = !A ? 0 : !B || c <= A.b ? i : i + Math.min(1, Math.max(0, (c - A.b) / Math.max(1, B.a - A.b)));
    dirty = true;
  }

  function camera(i, k) {
    const A = keyOf(anchors[i].name), B = keyOf((anchors[i + 1] || anchors[i]).name), e = ease(k);
    return { A, B, k, eye: mix3(A.eye, B.eye, e), look: mix3(A.look, B.look, e), shift: mix3(A.shift, B.shift, e), alpha: lerp(A.alpha, B.alpha, e), aper: lerp(A.aper, B.aper, e) };
  }

  function draw(now) {
    if (!anchors.length) return;
    const i = Math.min(Math.floor(pos), anchors.length - 1), c = camera(i, pos - i);
    const mapAmt = lerp(+(c.A.shape === 'map'), +(c.B.shape === 'map'), c.k);
    // orbit: slow sway, a lean toward the pointer, plus whatever the visitor dragged
    const sway = mode === 'full' ? Math.sin(t * 0.13) * 0.09 : 0, yaw = sway + (ptr.sx * 0.10 + drag.x) * (0.35 + 0.65 * mapAmt), pitch = -ptr.sy * 0.05 + drag.y * mapAmt;
    let [ex, ey, ez] = c.eye.map((v, n) => v - c.look[n]);
    const rad = Math.hypot(ex, ey, ez), az = Math.atan2(ex, ez) - yaw, el = Math.min(1.45, Math.max(0.08, Math.asin(ey / rad) + pitch));
    ex = Math.sin(az) * Math.cos(el) * rad + c.look[0]; ey = Math.sin(el) * rad + c.look[1]; ez = Math.cos(az) * Math.cos(el) * rad + c.look[2];
    // basis
    let f = [c.look[0] - ex, c.look[1] - ey, c.look[2] - ez]; const fl = Math.hypot(...f); f = f.map((v) => v / fl);
    let rx = [-f[2], 0, f[0]]; const rl = Math.hypot(...rx) || 1; rx = rx.map((v) => v / rl);
    const up = [rx[1] * f[2] - rx[2] * f[1], rx[2] * f[0] - rx[0] * f[2], rx[0] * f[1] - rx[1] * f[0]];
    const tan = Math.tan((34 * Math.PI) / 360) * (W / H < 1.45 && !small ? 1.45 / (W / H) : 1) * (small && W / H < 0.75 ? 1.25 : 1), aspect = W / H, dot = (a) => -(a[0] * ex + a[1] * ey + a[2] * ez);
    view = { rx, up, f, tan, aspect, eye: [ex, ey, ez], shift: c.shift, mapAmt, alpha: c.alpha };
    gl.uniformMatrix4fv(U.uView, false, [rx[0], up[0], -f[0], 0, rx[1], up[1], -f[1], 0, rx[2], up[2], -f[2], 0, dot(rx), dot(up), -dot(f), 1]);
    gl.uniformMatrix4fv(U.uProj, false, [1 / (tan * aspect), 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, -1.002, -1, 0, 0, -0.2, 0]);
    const tag = c.A.shape + c.B.shape;
    if (tag !== bound) { attr(0, buf[c.A.shape], 3); attr(1, buf[c.B.shape], 3); gl.uniform4fv(U.uAmtF, AMT[c.A.shape]); gl.uniform4fv(U.uAmtT, AMT[c.B.shape]); bound = tag; }
    gl.uniform2fv(U.uShift, c.shift); gl.uniform2fv(U.uHome, home); gl.uniform3f(U.uMouse, ptr.gx, ptr.gz, ptr.amt);
    gl.uniform1f(U.uTime, t); gl.uniform1f(U.uMix, c.k); gl.uniform1f(U.uIntro, intro); gl.uniform1f(U.uPx, canvas.height / (2 * tan)); gl.uniform1f(U.uFocus, fl);
    gl.uniform1f(U.uAper, c.aper); gl.uniform1f(U.uAlpha, c.alpha * fade * (dark ? 1 : c.A.shape === 'dust' && c.B.shape === 'dust' ? 0.34 : 0.62 + 0.38 * mapAmt)); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uDark, dark ? 1 : 0);
    gl.uniform1f(U.uSpin, 0.6 + t * 0.09 + scrollY * 0.0011);
    placeQuiet(); gl.uniform4fv(U.uQuiet, quiet); gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uHush, dark ? 0.1 : 0.07);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, FIXED + Math.round((N - FIXED) * (small ? 0.55 : quality < 0.8 ? 0.7 : 1)));
    overlay(now);
  }

  /* ---------- HTML labels pinned to places on the map ---------- */
  const pin = document.getElementById('map-pin'), tip = document.getElementById('hub-telemetry');
  const project = (x, y, z) => {
    const v = view, d = [x - v.eye[0], y - v.eye[1], z - v.eye[2]], dd = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], w = dd(v.f);
    return [((dd(v.rx) / (w * v.tan * v.aspect) + v.shift[0] + 1) / 2) * W, ((1 - (dd(v.up) / (w * v.tan) + v.shift[1])) / 2) * H, w];
  };
  let nearHub = null;
  function overlay() {
    const show = !small && pos < 0.35 && intro > 0.75;
    if (pin) { pin.classList.toggle('opacity-0', !show); if (show) { const [x, y] = project(home[0], 0.12, home[1]); pin.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
    let best = 46, hit = null;
    if (show && ptr.in) for (const h of HUBS) { const [x, y] = project(h.g[0], 0.08, h.g[1]), d = Math.hypot(x - ptr.x, y - ptr.y); if (d < best) { best = d; hit = { h, x, y }; } }
    if (!tip) return;
    if ((hit && hit.h) !== nearHub) {
      nearHub = hit ? hit.h : null;
      if (hit) {
        document.getElementById('telemetry-hub-name').textContent = hit.h.name;
        document.getElementById('telemetry-coords').textContent = `${hit.h.lat.toFixed(2)}° N, ${hit.h.lon.toFixed(2)}° E`;
        document.getElementById('telemetry-distance').textContent = `${km(hit.h).toLocaleString()} km`;
        window.dispatchEvent(new CustomEvent('scene:hub', { detail: hit.h.name }));
      }
      tip.classList.toggle('is-on', !!hit);
    }
    if (hit) tip.style.transform = `translate(${Math.min(W - 250, hit.x + 18).toFixed(1)}px,${(hit.y - 46).toFixed(1)}px)`;
  }

  /* ---------- loop ---------- */
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (mode !== 'off') t += dt * (mode === 'calm' ? 0.6 : 1);
    if (introGo && intro < 1.6) intro = mode === 'full' ? Math.min(1.6, intro + dt * 0.62) : 1.6;
    if (mode === 'full') { const k = 1 - Math.exp(-dt * 6.5); pos += (target - pos) * k; if (Math.abs(target - pos) < 0.0004) pos = target; fade = Math.min(1, fade + dt * 3); }
    else { // no flights: fade out, switch, fade in
      const snap = Math.round(target);
      if (pos !== snap) { fade -= dt * 4 || 1; if (fade <= 0 || mode === 'off') { pos = snap; fade = mode === 'off' ? 1 : 0; } } else fade = Math.min(1, fade + (dt * 3 || 1));
    }
    const pk = 1 - Math.exp(-dt * 5);
    ptr.sx += ((mode === 'full' ? (ptr.x / W) * 2 - 1 : 0) * (ptr.in ? 1 : 0) - ptr.sx) * pk; ptr.sy += ((mode === 'full' ? (ptr.y / H) * 2 - 1 : 0) * (ptr.in ? 1 : 0) - ptr.sy) * pk;
    ptr.amt += ((ptr.in && pos < 0.9 ? 1 : 0) - ptr.amt) * pk;
    if (!drag.on) { drag.tx += drag.vx * dt; drag.vx *= Math.exp(-dt * 3); if (mode === 'full') { drag.tx *= Math.exp(-dt * 0.12); drag.ty *= Math.exp(-dt * 0.35); } }
    drag.x += (drag.tx - drag.x) * (1 - Math.exp(-dt * 12)); drag.y += (drag.ty - drag.y) * (1 - Math.exp(-dt * 12));
    if (view && ptr.in) { // pointer position on the ground
      const nx = (ptr.x / W) * 2 - 1 - view.shift[0], ny = 1 - (ptr.y / H) * 2 - view.shift[1], d = view.f.map((v, n) => v + view.rx[n] * nx * view.tan * view.aspect + view.up[n] * ny * view.tan);
      if (d[1] < -0.02) { const s = -view.eye[1] / d[1]; ptr.gx = view.eye[0] + d[0] * s; ptr.gz = view.eye[2] + d[2] * s; }
    }
    draw(now); dirty = false;
    // lower the resolution once if the device cannot keep up
    if (mode !== 'off' && dt > 0 && dt < 0.05) { frames.push(dt); if (frames.length > 90) { const avg = frames.reduce((a, b) => a + b) / frames.length; stats.fps = Math.round(1 / avg); if (avg > 1 / 38 && quality > 0.5) { quality = Math.max(0.5, quality - 0.25); measure(); } frames = []; } }
    schedule();
  }
  function schedule() {
    if (raf || document.hidden) return;
    const busy = mode !== 'off' || dirty || pos !== Math.round(target) || drag.on || Math.abs(drag.tx - drag.x) > 0.001 || fade < 1 || (introGo && intro < 1.6);
    if (busy) raf = requestAnimationFrame(tick); else last = 0;
  }

  /* ---------- input ---------- */
  addEventListener('scroll', () => { locate(); schedule(); }, { passive: true });
  let rt = 0; const remeasure = () => { clearTimeout(rt); rt = setTimeout(() => { measure(); schedule(); }, 120); };
  addEventListener('resize', remeasure); addEventListener('load', remeasure);
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  document.addEventListener('visibilitychange', () => { last = 0; schedule(); });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true; schedule(); }, { passive: true });
    root.addEventListener('pointerleave', () => { ptr.in = false; schedule(); });
  }
  const pad = document.getElementById('map-wrap');
  if (pad) {
    let px = 0, py = 0, pt = 0;
    pad.addEventListener('pointerdown', (e) => { if (e.button) return; drag.on = true; px = e.clientX; py = e.clientY; pt = e.timeStamp; drag.vx = 0; pad.setPointerCapture(e.pointerId); pad.classList.add('is-dragging'); });
    pad.addEventListener('pointermove', (e) => {
      if (!drag.on) return;
      const dx = (e.clientX - px) * 0.0055, dy = (e.clientY - py) * 0.003, dt = Math.max(8, e.timeStamp - pt) / 1000;
      drag.tx += dx; drag.ty = Math.max(-0.55, Math.min(0.5, drag.ty + dy)); drag.vx = lerp(drag.vx, dx / dt, 0.4); px = e.clientX; py = e.clientY; pt = e.timeStamp; schedule();
    });
    const end = () => { drag.on = false; if (mode !== 'full') drag.vx = 0; pad.classList.remove('is-dragging'); schedule(); };
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
    pad.addEventListener('keydown', (e) => { const s = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key]; if (!s) return; e.preventDefault(); drag.tx += s[0]; drag.ty = Math.max(-0.55, Math.min(0.5, drag.ty + s[1])); schedule(); });
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.add('no-webgl'); cancelAnimationFrame(raf); });

  /* ---------- public ---------- */
  const stats = { fps: 0, particles: N };
  window.Scene = {
    stats, hubs: HUBS.map((h) => ({ name: h.name, km: km(h) })),
    get state() { return { pos, target, mode, intro, t, drag: [drag.x, drag.y], shape: anchors[Math.round(pos)] && anchors[Math.round(pos)].name, quality }; },
    start() { introGo = true; schedule(); },
    setMode(m) { mode = m; if (m !== 'full') { drag.vx = 0; } last = 0; dirty = true; schedule(); },
    setTheme(isDark) { dark = isDark; dirty = true; schedule(); },
    refresh: remeasure,
  };
  dark = root.classList.contains('dark');
  measure(); pos = target; schedule();
  root.classList.add('webgl');
})();
