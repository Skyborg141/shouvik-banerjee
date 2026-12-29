{
const $ = id => document.getElementById(id), qa = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, smooth = still ? "auto" : "smooth";
/* run draw(time) on every frame, only while the element is on screen */
function whileVisible(node, draw) {
  let on = false, id = 0;
  const tick = t => { draw(t); if (on) id = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) id = requestAnimationFrame(tick); if (!on) cancelAnimationFrame(id); }).observe(node);
}
const isLight = () => document.documentElement.dataset.mode === "light";

/* ---------- hero: wireframe knot and stars, plain WebGL ---------- */
{
  const cv = $("knot"), gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (gl) {
    const U = 300, V = 26, P = 2, Q = 3, R = 1, tube = .36, pos = [], nor = [], idx = [];
    const curve = a => { const r = R * (2 + Math.cos(Q * a)) * .5; return [r * Math.cos(P * a), r * Math.sin(P * a), R * Math.sin(Q * a) * .5]; };
    const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
    for (let i = 0; i <= U; i++) {
      const a = i / U * Math.PI * 2, p = curve(a), n = curve(a + .01), T = sub(n, p), B = unit(cross(T, add(n, p))), N = unit(cross(B, T));
      for (let j = 0; j <= V; j++) { const b = j / V * Math.PI * 2, d = N.map((v, k) => -Math.cos(b) * v + Math.sin(b) * B[k]); pos.push(...p.map((v, k) => v + d[k] * tube)); nor.push(...d); }
    }
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, b, a, a + 1, a + 1, b); }
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const program = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; };
    const knot = program(`attribute vec3 p,n;uniform mat3 r;uniform vec4 v;uniform vec2 o;varying float s,f;void main(){vec3 q=r*p,m=r*n;float z=q.z-4.2;gl_Position=vec4(q.x*v.x+o.x*-z,q.y*v.y+o.y*-z,(-z-1.)*.1,-z);vec3 e=normalize(-vec3(q.xy,z));vec3 h=normalize(e+normalize(vec3(-.5,.7,.6)));s=pow(max(dot(m,h),0.),90.);f=smoothstep(-1.6,1.5,q.z);}`,
      `precision mediump float;varying float s,f;uniform vec3 c,k;uniform float a;void main(){gl_FragColor=vec4(mix(c,k,min(s*1.6,1.)),mix(a*(.3+f*.7),1.,min(s,1.)));}`);
    const star = program(`attribute vec3 p;uniform vec2 m;uniform float t,d;varying float b;void main(){float y=mod(p.y+t*p.z*.012+1.,2.)-1.;gl_Position=vec4(p.x+m.x*p.z*.05,y+m.y*p.z*.05,0,1);gl_PointSize=(1.+p.z*2.6)*d;b=.25+p.z*.6;}`,
      `precision mediump float;varying float b;uniform vec3 k;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(k,b*smoothstep(.5,.2,r));}`);
    const buf = (kind, data) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; };
    const bp = buf(gl.ARRAY_BUFFER, new Float32Array(pos)), bn = buf(gl.ARRAY_BUFFER, new Float32Array(nor)), bi = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx));
    const S = 150, bs = buf(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: S }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() ** 5]).flat()));
    const attr = (pr, name, b, n) => { const l = gl.getAttribLocation(pr, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
    const uni = (pr, n) => gl.getUniformLocation(pr, n);
    let W = 1, H = 1, D = 1, mx = 0, my = 0, tx = 0, ty = 0;
    const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; gl.viewport(0, 0, cv.width, cv.height); if (still) draw(9000); };
    function draw(ms) {
      const t = ms / 1000; mx += (tx - mx) * .05; my += (ty - my) * .05;
      const a = t * .16 + mx * .35, b = t * .1 + my * .3 + .5, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), light = isLight();
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(star); attr(star, "p", bs, 3); gl.uniform2f(uni(star, "m"), mx, my); gl.uniform1f(uni(star, "t"), t); gl.uniform1f(uni(star, "d"), D); gl.uniform3f(uni(star, "k"), ...(light ? [.3, .45, .65] : [.8, .88, 1])); gl.drawArrays(gl.POINTS, 0, S);
      const wide = W > 900, scale = wide ? 2.55 : 2.0;
      gl.useProgram(knot); attr(knot, "p", bp, 3); attr(knot, "n", bn, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi);
      gl.uniformMatrix3fv(uni(knot, "r"), false, [ca, sa * sb, -sa * cb, 0, cb, sb, sa, -ca * sb, ca * cb]);
      gl.uniform4f(uni(knot, "v"), scale * Math.min(1, H / W) * (wide ? 1 : W < 600 ? 1.9 : 1.2), scale * Math.min(1, W / H) * (wide ? 1 : W < 600 ? 1.9 : 1.2), 0, 0); gl.uniform2f(uni(knot, "o"), wide ? -.1 : .25, wide ? .06 : .28);
      gl.uniform3f(uni(knot, "c"), ...(light ? [.25, .55, .95] : [.05, .19, .74])); gl.uniform3f(uni(knot, "k"), ...(light ? [0, .3, .75] : [.85, .94, 1])); gl.uniform1f(uni(knot, "a"), light ? .2 : wide ? .5 : .36);
      gl.drawElements(gl.LINES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
    addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; }, { passive: true });
    new ResizeObserver(size).observe(cv); size(); if (!still) whileVisible(cv, draw);
    addEventListener("modechange", () => still && draw(9000));
  }
}

/* ---------- theme ---------- */
{
  let busy = false; const root = document.documentElement;
  const swap = to => { root.dataset.mode = to; try { localStorage.setItem("theme", to); } catch {} dispatchEvent(new Event("modechange")); };
  /* a panel sweeps across, the colours change while the page is covered, then it fades */
  $("mode").onclick = () => {
    if (busy) return; const to = isLight() ? "dark" : "light"; if (still) return swap(to);
    busy = true; const p = el("div", "sweep " + to, to === "light" ? "Lights on" : "Lights off"); p.ariaHidden = "true"; document.body.append(p);
    const from = to === "light" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)", ease = "cubic-bezier(.76,0,.24,1)", done = () => { p.remove(); busy = false; };
    p.animate([{ clipPath: from }, { clipPath: "inset(0)" }], { duration: 340, easing: ease, fill: "forwards" }).finished.then(() => { swap(to); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }).then(() => p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: "ease-out", fill: "forwards" }).finished).then(done, done);
  };
}

/* ---------- headings and banner ---------- */
qa("h2").forEach(h => { if (h.closest("dialog")) return; const t = h.textContent.split(" "); h.setAttribute("aria-label", h.textContent); h.replaceChildren(...t.map((w, i) => { const s = el("span", "", w + (i < t.length - 1 ? " " : "")); s.style.setProperty("--i", i); s.ariaHidden = "true"; return s; })); });
if (!still) { document.documentElement.classList.add("js"); const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } }), { threshold: .2 }); qa(".head").forEach(h => seen.observe(h)); }
{ const line = SITE.ticker.join("  ★  ").toUpperCase() + "  ★"; for (let i = 0; i < 4; i++) { const p = el("p", "", line); if (i) p.ariaHidden = "true"; $("ticker").append(p); } }

/* ---------- skill orbit: a globe with skills as planets ---------- */
{
  const pin2 = $("pin"), moon = $("moon"), space = $("space"), svg = $("paths"), cv = $("earth"), c = cv.getContext("2d"), TAU = Math.PI * 2;
  const names = [...SITE.projects.map(p => p.name), ...SITE.papers], K = [.43, .62, .81, 1], PERIOD = [80, 110, 145, 185];
  let W, H, cx, cy, RX, ratio, rot, R, speed = 1, over = false, held = false, last = 0, clock = 0, n = 0, pin = null, peek = null;

  const logo = file => { const i = el("img"); i.src = `img/tech/${file}.svg`; i.alt = ""; i.draggable = false; if (["express", "threejs", "flask", "github", "ollama", "linux"].includes(file)) i.className = "ink"; return i; };
  const planets = SITE.orbits.flatMap(([area, colour, list], o) => list.map(([name, uses, files], i) => {
    const b = el("button", "planet"), ball = el("i"), face = el("em"), tag = el("span", "", name), many = uses.length;
    b.type = "button"; b.style.setProperty("--c", colour); b.setAttribute("aria-label", `${name}, used in ${many} project${many > 1 ? "s" : ""}`); face.append(...files.split(" ").map(logo)); b.append(ball, face, tag); space.append(b);
    return { kind: "skill", name, uses, area, o, a: (i / list.length + [.06, .31, .12, .015][o]) * TAU, b, ball, face, tag, many };
  }));
  const chips = names.map(name => { const b = el("button", "", name); b.type = "button"; $("uses").append(b); return { kind: "project", name, b, skills: planets.filter(p => p.uses.includes(name)) }; });
  SITE.orbits.forEach(([area, colour]) => { const l = el("li", "", area); l.style.setProperty("--c", colour); $("areas").append(l); });
  SITE.alsoUsed.forEach(([name, file]) => { const l = el("li"); l.append(logo(file), name); $("also").append(l); });

  /* what is lit: a skill lights its projects, a project lights its skills */
  function show() {
    const s = peek || pin, go = $("foundGo"), join = a => a.length < 2 ? a[0] : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    planets.forEach(p => { p.on = s && (s === p || s.kind === "project" && s.skills.includes(p)); p.b.classList.toggle("on", !!p.on); p.b.setAttribute("aria-pressed", pin === p); });
    chips.forEach(p => { p.b.classList.toggle("on", !!s && (s === p || s.kind === "skill" && s.uses.includes(p.name))); p.b.setAttribute("aria-pressed", pin === p); });
    space.classList.toggle("lit", !!s);
    $("found").textContent = !s ? "Pick a planet to see where I used it, or pick a project to light up its planets." : s.kind === "skill" ? `${s.name} is in ${join(s.uses)}.` : `${s.name} uses ${join(s.skills.map(p => p.name))}.`;
    const i = s && s.kind === "project" ? SITE.projects.findIndex(p => p.name === s.name) : -1, paper = s && s.kind === "project" && i < 0;
    go.hidden = i < 0 && !paper; go.textContent = paper ? "Read about it" : "See the project"; go.href = paper ? "#research" : "#projects"; go.onclick = i < 0 ? null : e => { e.preventDefault(); openProject(i); };
    if (still) frame(last);
  }
  [...planets, ...chips].forEach(p => {
    p.b.onclick = e => { e.stopPropagation(); pin = pin === p ? null : p; peek = null; show(); };
    p.b.onpointerenter = e => { if (e.pointerType !== "mouse") return; over = p.kind === "skill"; peek = p; show(); };
    p.b.onpointerleave = () => { over = false; peek = null; show(); };
    p.b.onfocus = () => { over = p.kind === "skill" && p.b.matches(":focus-visible"); }; p.b.onblur = () => over = false;
  });
  space.onclick = () => { pin = null; show(); };
  $("hold").onclick = e => { e.stopPropagation(); held = !held; $("hold").textContent = held ? "Play" : "Pause"; }; $("hold").hidden = still;

  /* globe texture: sea, land coloured by latitude, ice and a loose layer of cloud */
  const TW = 720, TH = 360, land = new Uint8Array(TW * TH * 3), cloud = new Float32Array(TW * TH);
  let ready = false, px, img;
  { const seed = Array.from({ length: 4096 }, (_, i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); });
    const noise = (x, y, wrap) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), at = (a, b) => seed[((a % wrap + wrap) % wrap + b * 97) & 4095]; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
    const fbm = (x, y, w) => { let s = 0, a = .5; for (let o = 0; o < 5; o++) { s += a * noise(x * w, y * w * .5, w); w *= 2; a *= .5; } return s; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t))), ramp = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))), pic = new Image();
    pic.onload = () => {
      const k = document.createElement("canvas"); k.width = TW; k.height = TH; const g = k.getContext("2d", { willReadFrequently: true }); g.drawImage(pic, 0, 0); const m = g.getImageData(0, 0, TW, TH).data, at = (x, y) => m[(Math.max(0, Math.min(TH - 1, y)) * TW + (x + TW) % TW) * 4];
      for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
        const q = y * TW + x, lat = 90 - (y + .5) / 2, f = fbm(x / TW, y / TH, 10), w = fbm(x / TW + .3, y / TH * 1.6 + 3, 6);
        let col, sum = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) sum += at(x + a, y + b) * (a && b ? 1 : a || b ? 2 : 4);
        const shore = sum / 4080, sea = mix(mix([9, 58, 128], [16, 92, 172], f * 1.4), [205, 226, 240], (lat - 80) / 5);
        if (shore > .02) { col = mix([38, 112, 66], [196, 160, 98], 1.5 - Math.abs(lat - 24) / 11 + (f - .5) * 3 - 1.5 * ramp(x, 496, 530) * (1 - ramp(x, 600, 660)) - .7 * (1 - ramp(x, 310, 330))); col = mix(col, [92, 118, 82], (Math.abs(lat) - 45) / 18); col = mix(col, [232, 241, 248], (Math.abs(lat) - 66 + (f - .5) * 16) / 7); if (x > 210 && x < 325 && lat > 60) col = [230, 240, 248]; col = mix(sea, col, (shore - .2) / .6); }
        else col = sea;
        land.set(col, q * 3); cloud[q] = Math.max(0, Math.min(.8, (w - .5) * 4.2));
      }
      ready = true; frame(last);
    };
    pic.src = LAND;
  }
  /* for each pixel of the disc: which row and column of the texture it shows, and how bright it is */
  function lens() {
    const D = Math.min(devicePixelRatio || 1, 2), S = Math.round(R * 2 * D), tilt = -.41, ct = Math.cos(tilt), st = Math.sin(tilt); cv.width = cv.height = S; cv.style.width = cv.style.height = R * 2 + "px"; cv.style.left = cx - R + "px"; cv.style.top = cy - R + "px"; img = c.createImageData(S, S); px = [];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const x = (i + .5) / S * 2 - 1, y = 1 - (j + .5) / S * 2, r = Math.hypot(x, y); if (r > 1) continue;
      const z = Math.sqrt(1 - r * r), X = x * ct + y * st, Y = -x * st + y * ct, Y2 = Y * .94 + z * .34, Z2 = z * .94 - Y * .34, rim = (1 - z) ** 2.6;
      px.push((j * S + i) * 4, Math.min(TH - 1, Math.floor((.5 - Math.asin(Math.max(-1, Math.min(1, Y2))) / Math.PI) * TH)), Math.atan2(X, Z2) / TAU * TW, .5 + .62 * z + .16 * (y - x) * z, rim * .75, Math.min(1, (1 - r) * S / 2) * 255);
    }
    px = new Float32Array(px);
  }
  function globe(t) {
    if (!ready) return; const d = img.data, turn = 537 - t * TW / 60, drift = turn - t * 1.6 + 9e3;
    for (let k = 0; k < px.length; k += 6) {
      const q = px[k], row = px[k + 1] * TW, u = px[k + 2], s = px[k + 3], rim = px[k + 4], v = ((u + turn) % TW + TW) % TW, i = v | 0, f = v - i, a = (row + i) * 3, b = (row + (i + 1) % TW) * 3, w = cloud[row + Math.floor(u + drift) % TW];
      d[q] = ((land[a] * (1 - f) + land[b] * f) * (1 - w) + 240 * w) * s * (1 - rim) + 110 * rim; d[q + 1] = ((land[a + 1] * (1 - f) + land[b + 1] * f) * (1 - w) + 246 * w) * s * (1 - rim) + 190 * rim; d[q + 2] = ((land[a + 2] * (1 - f) + land[b + 2] * f) * (1 - w) + 255 * w) * s * (1 - rim) + 255 * rim; d[q + 3] = px[k + 5];
    }
    c.putImageData(img, 0, 0);
    /* the pin stays on Rajshahi, 24.4 N 88.6 E, and hides while that side is turned away */
    const la = .4258, lo = ((537.2 - turn) / TW) * TAU, X = Math.cos(la) * Math.sin(lo), Y2 = Math.sin(la), Z2 = Math.cos(la) * Math.cos(lo), Y = Y2 * .94 - Z2 * .34, z = Z2 * .94 + Y2 * .34, ct = Math.cos(-.41), st = Math.sin(-.41);
    pin2.style.transform = `translate(${(cx + (X * ct - Y * st) * R).toFixed(1)}px,${(cy - (X * st + Y * ct) * R).toFixed(1)}px) scale(${(.7 + .3 * Math.max(0, z)).toFixed(3)})`; pin2.style.opacity = Math.max(0, Math.min(1, z * 5 - .4)).toFixed(2);
    /* the GitHub moon: a small, quick, tilted orbit close to the globe */
    const q = t * TAU / 22 + 2.4, mz = Math.sin(q), mu = Math.cos(q) * R * 1.42, mv = mz * R * .34;
    moon.style.transform = `translate(${(cx + mu * .93 + mv * .36).toFixed(1)}px,${(cy - mu * .36 + mv * .93).toFixed(1)}px) scale(${(.86 + mz * .16).toFixed(3)})`; moon.style.zIndex = mz > 0 ? 56 : 45;
  }
  let link;
  function layout() {
    W = space.clientWidth; H = space.clientHeight; if (!W) return; const slim = W < 700; cx = W / 2; cy = H / 2;
    RX = slim ? W / 2 - 30 : Math.min(W / 2 - 62, 500); ratio = slim ? Math.min(1.75, (H / 2 - 48) / RX) : Math.min(W < 1000 ? .7 : .5, (H / 2 - 62) / RX); rot = slim ? 0 : -.1; R = slim ? 42 : Math.min(92, RX * .19); space.style.setProperty("--r", R + "px");
    let s = ""; for (let i = 0; i < 90; i++) { const r = k => { const v = Math.sin(i * 91.7 + k * 37.3) * 9871.13; return v - Math.floor(v); }; s += `<circle class="star" cx="${r(1) * W}" cy="${r(2) * H}" r="${.4 + r(3) ** 4 * 1.2}" opacity="${.2 + r(4) * .5}"/>`; }
    svg.innerHTML = s + K.map((k, i) => `<ellipse cx="${cx}" cy="${cy}" rx="${RX * k}" ry="${RX * k * ratio}" transform="rotate(${rot * 180 / Math.PI} ${cx} ${cy})"/>`).join("") + "<path/>"; link = svg.lastChild; svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    planets.forEach(p => { p.d = (slim ? 20 : 31) + Math.sqrt(p.many) * (slim ? 6 : 10); p.ball.style.width = p.ball.style.height = p.d + "px"; p.face.style.width = p.d * (p.face.children.length > 1 ? .82 : .61) + "px"; p.tw = p.tag.offsetWidth; p.th = p.tag.offsetHeight; });
    lens(); frame(last);
  }
  function frame(ms) {
    const dt = Math.min(.05, Math.max(0, (ms - last) / 1000)); last = ms; speed += ((over || held ? 0 : 1) - speed) * .12; if (!still) clock += dt * speed;
    if (!W) return; const cr = Math.cos(rot), sr = Math.sin(rot);
    planets.forEach(p => {
      const a = p.a + clock * TAU / PERIOD[p.o], k = RX * K[p.o], u = Math.cos(a) * k, v = Math.sin(a) * k * ratio, near = (Math.sin(a) + 1) / 2;
      p.x = cx + u * cr - v * sr; p.y = cy + u * sr + v * cr; p.near = near; p.s = .8 + near * .26; p.ang = a;
      p.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
      /* the bright side always faces the globe */
      p.ball.style.transform = `translate(-50%,-50%) scale(${p.s.toFixed(3)}) rotate(${(Math.atan2(cy - p.y, cx - p.x) + Math.PI / 2).toFixed(3)}rad)`; p.face.style.transform = `translate(-50%,-50%) scale(${p.s.toFixed(3)})`; p.tag.style.transform = p.up ? `translate(-50%,calc(-100% - ${(p.d * p.s / 2 + 3).toFixed(1)}px))` : `translate(-50%,${(p.d * p.s / 2 + 4).toFixed(1)}px)`;
      const z = Math.round(near * 40) + (near > .5 ? 60 : 0) + (p.on ? 200 : 0); if (z !== p.z) p.b.style.zIndex = p.z = z;
    });
    /* where names would collide, the nearer or busier planet keeps its name */
    if (n++ % 6 === 0 || still) { const kept = [], hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
      [...planets].sort((a, b) => (b.on ? 9 : 0) + b.many * .3 + b.near + (b.said ? .4 : 0) - (a.on ? 9 : 0) - a.many * .3 - a.near - (a.said ? .4 : 0)).forEach(p => {
        const ball = q => { const r = q.d * q.s / 2 - 1; return [q.x - r, q.y - r, q.x + r, q.y + r]; };
        const at = up => { const top = up ? p.y - p.d * p.s / 2 - 3 - p.th : p.y + p.d * p.s / 2 + 4; return [p.x - p.tw / 2 - 2, top, p.x + p.tw / 2 + 2, top + p.th]; };
        const free = box => { const gx = Math.max(box[0], Math.min(cx, box[2])) - cx, gy = Math.max(box[1], Math.min(cy, box[3])) - cy; return box[0] > 0 && box[2] < W && !(p.near < .5 && Math.hypot(gx, gy) < R + 3) && !kept.some(k => hit(box, k)) && !planets.some(q => q !== p && hit(box, ball(q))); };
        /* below if it fits, else above; stay on the same side while it still fits */
        const side = [!!p.up, !p.up].find(s => free(at(s))); if (side !== undefined) p.up = side;
        p.said = side !== undefined || !!p.on; if (p.said) kept.push(at(p.up)); p.b.classList.toggle("hush", !p.said);
      }); }
    const s = peek || pin, lit = s && s.kind === "project" ? s.skills.map(p => [Math.atan2(p.y - cy, p.x - cx), p]).sort((a, b) => a[0] - b[0]).map(q => q[1]) : [];
    link.setAttribute("d", lit.length > 1 ? "M" + lit.map(p => p.x.toFixed(1) + " " + p.y.toFixed(1)).join("L") + (lit.length > 2 ? "Z" : "") : "");
    globe(clock);
  }
  new ResizeObserver(layout).observe(space); show(); document.fonts?.ready.then(layout);
  if (!still) whileVisible(space, frame);
}

/* ---------- GitHub ---------- */
{
  const DAY = 864e5, key = d => d.toISOString().slice(0, 10), fmt = (d, o) => d.toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
  const colour = { JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3f8fd0", PHP: "#7a86c9", HTML: "#e34c26", CSS: "#8a5cd6", C: "#8b95a1", "Jupyter Notebook": "#da5b0b" };
  function calendar(data) {
    const end = new Date(data.asOf + "T00:00:00Z"), days = data.days, start = new Date(end - 364 * DAY); start.setUTCDate(start.getUTCDate() - start.getUTCDay());
    let sum = 0, out = "", best = 0, run = 0, prev = 0, top = 0; const s = 18.6;
    for (let d = start, i = 0; d <= end; d = new Date(+d + DAY), i++) { const n = days[key(d)] || 0; if (d >= end - 365 * DAY) { sum += n; top = Math.max(top, n); } out += `<rect x="${(i / 7 | 0) * s}" y="${i % 7 * s}" width="15" height="15" rx="4" style="fill:var(--h${n === 0 ? 0 : n < 3 ? 1 : n < 7 ? 2 : n < 14 ? 3 : 4})"><title>${fmt(d, { day: "numeric", month: "short", year: "numeric" })}: ${n} contribution${n === 1 ? "" : "s"}</title></rect>`; }
    Object.keys(days).sort().forEach(k => { const t = Date.parse(k + "T00:00:00Z"); run = t - prev === DAY ? run + 1 : 1; prev = t; best = Math.max(best, run); });
    const v = $("heat"); v.setAttribute("viewBox", `0 0 ${Math.ceil(((end - start) / DAY + 1) / 7) * s} ${7 * s}`); v.setAttribute("aria-label", `${sum} contributions in the last year`); v.innerHTML = out;
    $("gYear").textContent = sum + " contributions"; $("hYear").textContent = sum; $("gStreak").textContent = best + (best === 1 ? " day" : " days"); $("gBest").textContent = top;
  }
  function repos(list) {
    $("repos").replaceChildren(...list.filter(r => r[0] !== SITE.github).slice(0, 6).map(([n, lang, , desc]) => { const a = el("a", "glass"); a.href = `https://github.com/${SITE.github}/${n}`; a.append(el("b", "", n)); const text = SITE.repoNotes[n] || desc; if (text) a.append(el("p", "", text)); if (lang) { const sm = el("small"), i = el("i"); i.style.setProperty("--c", colour[lang] || "#8b95a1"); sm.append(i, lang); a.append(sm); } return a; }));
    const c = {}; let all = 0; list.forEach(([, l]) => { if (l) { c[l] = (c[l] || 0) + 1; all++; } });
    $("langs").replaceChildren(...Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l, n]) => { const d = el("div"), p = el("p"), t = el("span"), i = el("i"), pc = Math.round(n / all * 100) + "%"; p.append(el("span", "", l), el("b", "", pc)); p.firstChild.style.cssText = "all:unset"; p.lastChild.style.fontWeight = 400; i.style.cssText = `width:${pc}`; i.style.setProperty("--c", colour[l] || "#8b95a1"); t.append(i); d.append(p, t); return d; }));
  }
  const snap = SITE.snapshot; calendar(snap.contributions); repos(snap.repos); $("gRepos").textContent = snap.user.public_repos;
  const get = u => fetch(u).then(r => { if (!r.ok) throw r.status; return r.json(); }), api = "https://api.github.com/users/" + SITE.github;
  const refresh = () => Promise.allSettled([
    get(`https://raw.githubusercontent.com/${SITE.github}/${SITE.github}/main/data/contributions.json`).then(d => { if (!/^\d{4}-\d\d-\d\d$/.test(d.asOf)) throw 0; calendar(d); }),
    get(api).then(u => { $("gRepos").textContent = Number(u.public_repos) || snap.user.public_repos; }),
    get(api + "/repos?sort=pushed&per_page=100").then(l => repos(l.filter(r => !r.fork).map(r => [r.name, r.language, r.stargazers_count, r.description]))),
  ]).then(r => { if (r.every(x => x.status === "fulfilled")) $("fresh").textContent = "Nothing here is typed in. My repos refresh from GitHub every 10 minutes, so this is what I'm really building."; });
  refresh(); setInterval(() => { if (!document.hidden) refresh(); }, 6e5);
}

/* ---------- project ring ---------- */
const PR = SITE.projects, ring = $("ring"), N0 = PR.length; let at = 0, goal = null, moved = false;
const codeURL = p => `https://github.com/${SITE.github}/${p.repo}`, wrap = d => ((d + N0 / 2) % N0 + N0) % N0 - N0 / 2;
const cards = PR.map((p, i) => {
  const c = el("article", "pc glass"), t = el("p", "tag", p.kind), dl = el("dl"), ul = el("ul", "chips"), ln = el("p", "lnk"), more = el("button", "go", "DETAILS →");
  t.append(el("span", "", "→")); p.metrics.forEach(([v, l]) => { const d = el("div"); d.append(el("dd", "", v), el("dt", "", l)); dl.append(d); }); p.tags.forEach(x => ul.append(el("li", "", x)));
  more.type = "button"; more.onclick = e => { e.stopPropagation(); if (!moved) openProject(i); }; ln.append(more);
  const a = el("a", "", p.demo ? "LIVE SITE ↗" : "CODE ↗"); a.href = p.demo || codeURL(p); a.draggable = false; a.onclick = e => { e.stopPropagation(); if (moved) e.preventDefault(); }; ln.append(a);
  c.append(t, el("h3", "", p.name), el("p", "d", p.line), dl, ul, ln);
  const veil = el("i", "veil"); c.append(veil); c.veil = veil; c.onclick = () => { if (!moved) openProject(i); };
  ring.append(c); return c;
});
/* every card rides one flat ellipse: nearer the front means larger, higher and brighter */
function pose() {
  const W = ring.clientWidth, rad = W < 700 ? W * .5 : Math.min(442, W * .4), mid = ((Math.round(at) % N0) + N0) % N0;
  cards.forEach((c, i) => {
    const a = wrap(i - at) / N0 * Math.PI * 2, z = Math.cos(a), front = i === mid;
    c.x = Math.sin(a) * rad; c.k = .79 + .21 * z;
    c.style.transform = `translate3d(${c.x.toFixed(1)}px,${(28 - 37 * z).toFixed(1)}px,0) scale(${c.k.toFixed(3)})`;
    c.style.zIndex = 20 + Math.round(z * 18); c.veil.style.opacity = ((1 - z) * .42).toFixed(3);
    if (c.front !== front) { c.front = front; c.classList.toggle("mid", front); c.inert = !front; }
  });
  const label = `${String(mid + 1).padStart(2, "0")} / ${String(N0).padStart(2, "0")} · ${PR[mid].name}`; if ($("count").textContent !== label) $("count").textContent = label;
}
{
  const CRUISE = .1; /* cards per second, so one turn takes about a minute and a half */
  let v = CRUISE, last = 0, rest = 0, x0 = null, a0 = 0, px = 0, pt = 0, calm = false;
  const step = t => {
    const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
    if (x0 != null) return;
    if (goal != null) { at += (goal - at) * (1 - Math.exp(-dt * 8)); if (Math.abs(goal - at) < .002) { at = goal; goal = null; v = 0; rest = t + 2600; } }
    else if (t > rest) { const want = calm || ring.querySelector(".mid:hover") || document.querySelector("dialog[open]") ? 0 : CRUISE; v += (want - v) * (1 - Math.exp(-dt * 3)); at += v * dt; }
    else return;
    pose();
  };
  const spin = n => { goal = Math.round((goal ?? at) + n); $("count").ariaLive = "polite"; if (still) { at = goal; goal = null; pose(); } };
  $("prev").onclick = () => spin(-1); $("next").onclick = () => spin(1);
  ring.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); spin(s); } else if (e.key === "Enter" && e.target === ring) openProject(((Math.round(at) % N0) + N0) % N0); };
  /* it waits while you read the front card, or while the keyboard is on it */
  ring.addEventListener("focusin", e => calm = e.target !== ring && e.target.matches(":focus-visible")); ring.addEventListener("focusout", () => calm = false);
  ring.addEventListener("pointerdown", e => { if (e.button) return; x0 = px = e.clientX; pt = e.timeStamp; a0 = at; v = 0; moved = false; goal = null; $("count").ariaLive = "off"; });
  addEventListener("pointermove", e => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) { moved = true; ring.classList.add("drag"); } if (moved) { const dt = Math.max(1, e.timeStamp - pt); v = v * .6 - (e.clientX - px) / 250 / dt * 400; px = e.clientX; pt = e.timeStamp; at = a0 - d / 250; pose(); } });
  const up = e => { if (x0 == null) return; x0 = null; ring.classList.remove("drag");
    if (moved) { rest = 0; v = Math.max(-7, Math.min(7, e.timeStamp - pt > 90 ? 0 : v)); if (still) { at = Math.round(at); pose(); } setTimeout(() => moved = false, 60); return; }
    /* a click on a card at the side brings it to the front */
    if (e.type === "pointerup" && e.target === ring) { const x = e.clientX - ring.getBoundingClientRect().left - ring.clientWidth / 2, hit = cards.filter(c => Math.abs(x - c.x) < c.offsetWidth * c.k / 2).sort((a, b) => b.k - a.k)[0]; if (hit) { spin(wrap(cards.indexOf(hit) - at)); } } };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  new ResizeObserver(pose).observe(ring); pose(); if (!still) whileVisible(ring, step);
}
function openProject(i) {
  const p = PR[i]; $("dImg").src = `img/${p.img}.jpg`; $("dImg").alt = `Screenshot of ${p.name}`; $("dKind").textContent = p.kind; $("dName").textContent = p.name; $("dAbout").textContent = p.about; $("dStack").textContent = p.stack; $("dNote").textContent = p.note;
  $("dPoints").replaceChildren(...p.points.map(t => el("li", "", t)));
  $("dLinks").replaceChildren(...[["Open live site ↗", p.demo], ["View code ↗", codeURL(p)]].filter(l => l[1]).map(([t, u], k) => { const a = el("a", "pill" + (k ? "" : " solid"), t); a.href = u; return a; }));
  $("detail").showModal(); $("detail").scrollTop = 0;
}
$("detail").querySelector(".x").onclick = () => $("detail").close();
qa("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

/* ---------- drum: damped 2D wave equation on a circular skin ---------- */
{
  const cv = $("skin"), c = cv.getContext("2d"), N = 72, R = N / 2 - 1.5, inside = new Uint8Array(N * N);
  let u = new Float32Array(N * N), v = new Float32Array(N * N), w = new Float32Array(N * N), W, H, S, audio = null, sound = false, active = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) inside[j * N + i] = Math.hypot(i - N / 2 + .5, j - N / 2 + .5) < R ? 1 : 0;
  function strike(x, y, amp) {
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (!inside[k]) continue; const a = -amp * Math.exp(-((i - x) ** 2 + (j - y) ** 2) / 14); u[k] += a; v[k] += a; }
    active = 1;
    if (sound) { audio ??= new AudioContext(); audio.resume(); const t = audio.currentTime, off = Math.hypot(x - N / 2, y - N / 2) / R, len = 1.7 - $("damp").value / 75;
      /* frequency ratios of an ideal round membrane; hits near the rim ring brighter */
      [[1, 1 - off * .7], [1.594, off], [2.136, off * .8], [2.296, .5 - off * .3], [2.653, off * .5]].forEach(([m, g]) => { if (g <= .02) return; const o = audio.createOscillator(), n = audio.createGain(); o.frequency.setValueAtTime(96 * m * 1.12, t); o.frequency.exponentialRampToValueAtTime(96 * m, t + .08); n.gain.setValueAtTime(g * .28, t); n.gain.exponentialRampToValueAtTime(.0008, t + Math.max(.18, len / m)); o.connect(n).connect(audio.destination); o.start(t); o.stop(t + 2); }); }
  }
  function step() {
    const g = .001 + $("damp").value / 100 * .05, s = .24;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (inside[k]) w[k] = (2 * u[k] - (1 - g) * v[k] + s * (u[k - 1] + u[k + 1] + u[k - N] + u[k + N] - 4 * u[k])) / (1 + g); }
    [v, u, w] = [u, w, v];
  }
  const tilt = .5, X = (i, j) => W / 2 + (i - N / 2 + .5) * S, Y = (i, j, z) => H * .47 + (j - N / 2 + .5) * S * tilt - z * S * 17;
  function size() { const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!b.width) return; W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); S = Math.min(W / (N + 2), H / (N * tilt + 17)); draw(); }
  function draw() {
    c.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * .47, rx = R * S + 5, ry = rx * tilt, deep = S * 11;
    const g = c.createLinearGradient(0, cy, 0, cy + deep + ry); g.addColorStop(0, "#10233c"); g.addColorStop(1, "#04070b");
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); c.lineTo(cx - rx, cy + deep); c.ellipse(cx, cy + deep, rx, ry, 0, Math.PI, 0, true); c.lineTo(cx + rx, cy); c.fill();
    c.fillStyle = "rgb(18,52,92)"; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill();
    let e = 0;
    for (let j = 1; j < N - 2; j += 1) for (let i = 1; i < N - 2; i += 1) {
      const k = j * N + i; if (!(inside[k] && inside[k + 1] && inside[k + N] && inside[k + N + 1])) continue;
      const z = u[k], q = Math.max(-1, Math.min(1, z * 4)), l = Math.max(-1, Math.min(1, (u[k + 1] - u[k]) * 9 + (u[k] - u[k + N]) * 5)); e = Math.max(e, Math.abs(z));
      const r0 = 18, g0 = 52, b0 = 92, m = Math.abs(q), t = q > 0 ? [238, 246, 255] : [46, 163, 255], sh = 1 + l * .45;
      c.fillStyle = `rgb(${(r0 + (t[0] - r0) * m) * sh | 0},${(g0 + (t[1] - g0) * m) * sh | 0},${(b0 + (t[2] - b0) * m) * sh | 0})`;
      c.beginPath(); c.moveTo(X(i), Y(i, j, z)); c.lineTo(X(i + 1) + .6, Y(i + 1, j, u[k + 1])); c.lineTo(X(i + 1) + .6, Y(i + 1, j + 1, u[k + N + 1]) + .6); c.lineTo(X(i), Y(i, j + 1, u[k + N]) + .6); c.fill();
    }
    c.strokeStyle = "rgba(191,219,254,.3)"; c.lineWidth = .8;
    for (let j = 4; j < N - 1; j += 4) { c.beginPath(); let on = 0; for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (!inside[k]) { on = 0; continue; } on ? c.lineTo(X(i), Y(i, j, u[k])) : c.moveTo(X(i), Y(i, j, u[k])); on = 1; } c.stroke(); }
    for (let i = 4; i < N - 1; i += 4) { c.beginPath(); let on = 0; for (let j = 1; j < N - 1; j++) { const k = j * N + i; if (!inside[k]) { on = 0; continue; } on ? c.lineTo(X(i), Y(i, j, u[k])) : c.moveTo(X(i), Y(i, j, u[k])); on = 1; } c.stroke(); }
    c.strokeStyle = "#2ea3ff"; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.stroke();
    return e;
  }
  const hit = (e, amp) => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - W / 2) / S + N / 2 - .5, y = (e.clientY - b.top - H * .47) / (S * tilt) + N / 2 - .5; if (Math.hypot(x - N / 2, y - N / 2) < R - 1) strike(x, y, amp); };
  let down = false, lx = 0, ly = 0;
  cv.addEventListener("pointerdown", e => { down = true; lx = e.clientX; ly = e.clientY; hit(e, .95); });
  cv.addEventListener("pointermove", e => { if (down && Math.hypot(e.clientX - lx, e.clientY - ly) > 46) { lx = e.clientX; ly = e.clientY; hit(e, .5); } });
  addEventListener("pointerup", () => down = false); addEventListener("pointercancel", () => down = false);
  $("sound").onclick = e => { sound = !sound; e.target.setAttribute("aria-pressed", sound); e.target.textContent = sound ? "Turn sound off" : "Turn sound on"; if (sound) strike(N * .42, N * .45, .8); };
  $("still").onclick = () => { u.fill(0); v.fill(0); active = 0; draw(); };
  new ResizeObserver(size).observe(cv); size();
  let greeted = still;
  whileVisible(cv, () => { if (!greeted) { greeted = true; strike(N * .36, N * .44, 1); } if (!active) return; step(); step(); step(); if (draw() < .002) { u.fill(0); v.fill(0); active = 0; draw(); } });
}

/* ---------- ask ---------- */
{
  const log = $("log"), say = (t, k) => { log.append(el("p", k, t)); log.scrollTop = log.scrollHeight; };
  const reply = q => { const s = " " + q.toLowerCase().replace(/[^a-z0-9+\- ]/g, " ") + " ", hit = SITE.answers.find(([ks]) => ks.some(k => s.includes(k.length < 4 ? " " + k.trim() + " " : " " + k))); return hit ? hit[1] : `I don't have an answer for that one. Try projects, research, experience or skills, or email ${SITE.email}.`; };
  const ask = q => { say(q, "you"); setTimeout(() => say(reply(q)), still ? 0 : 260); };
  say("Hi, I answer for Shouvik's portfolio. Ask me about his projects, research, experience or how to reach him.");
  $("askForm").onsubmit = e => { e.preventDefault(); const q = $("q").value.trim(); if (q) { ask(q); $("q").value = ""; } };
  SITE.suggestions.forEach(q => { const b = el("button", "", q); b.type = "button"; b.onclick = () => ask(q); $("sugg").append(b); });
}

/* ---------- contact ---------- */
{
  let open = false; const main = $("reveal");
  const show = () => { if (open) return; open = true; const a = el("a", "", SITE.email); a.href = "mailto:" + SITE.email; $("locked").replaceChildren(a); main.textContent = "Copy email"; };
  $("locked").querySelector("button").onclick = show;
  main.onclick = async () => { if (!open) return show(); try { await navigator.clipboard.writeText(SITE.email); main.textContent = "Email copied"; } catch { main.textContent = "Select it in the terminal"; } setTimeout(() => main.textContent = "Copy email", 2000); };
}

/* ---------- jump menu ---------- */
{
  const secs = [["Top", "home"], ["Origin story", "story"], ["Power levels: skills", "skills"], ["Live code activity", "github"], ["The arsenal: projects", "projects"], ["In the lab: research", "research"], ["Ask Shouvik", "ask"], ["Side quest: hit the drum", "lab"], ["Contact", "contact"]];
  const items = [...secs.map(([n, id]) => ({ n, k: "Chapter", run: () => $(id).scrollIntoView({ behavior: smooth }) })), ...PR.map((p, i) => ({ n: p.name, k: "Project", run: () => openProject(i) }))];
  let shown = [], cur = 0; const pick = i => { $("jump").close(); shown[i]?.run(); };
  const mark = () => [...$("jlist").children].forEach((li, i) => { li.classList.toggle("on", i === cur); if (i === cur) li.scrollIntoView({ block: "nearest" }); });
  const list = () => { const q = $("jq").value.trim().toLowerCase(); shown = items.filter(i => i.n.toLowerCase().includes(q)); cur = 0; $("jlist").replaceChildren(...(shown.length ? shown.map((it, i) => { const li = el("li"), a = el("a", "", it.n); a.href = "#"; a.append(el("small", "", it.k)); a.onclick = e => { e.preventDefault(); pick(i); }; li.append(a); return li; }) : [el("p", "", "Nothing matches. Try a project name.")])); mark(); };
  const open = () => { if ($("jump").open) return; qa("dialog[open]").forEach(d => d.close()); $("jq").value = ""; list(); $("jump").showModal(); $("jq").focus(); };
  $("openJump").onclick = open; $("jq").oninput = list; if (/Mac|iP/.test(navigator.platform)) $("openJump").firstChild.textContent = "⌘K";
  $("jq").onkeydown = e => { const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (s && shown.length) { e.preventDefault(); cur = (cur + s + shown.length) % shown.length; mark(); } if (e.key === "Enter") { e.preventDefault(); pick(cur); } };
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } });
}

/* ---------- header, dock and glass ---------- */
qa(".box, .three article, .term, .chat").forEach(e => e.classList.add("glass"));
{
  const bar = document.querySelector(".top"), dock = document.querySelector(".dock"), links = [...dock.children], secs = links.map(a => document.querySelector(a.getAttribute("href")));
  const spot = () => { bar.classList.toggle("on", scrollY > 40); let n = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) n = i; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 60) n = secs.length - 1; links.forEach((a, i) => { a.classList.toggle("on", i === n); i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); };
  addEventListener("scroll", spot, { passive: true }); spot();
  if (!still && matchMedia("(hover: hover)").matches) {
    /* each button swells towards the cursor on a spring and pushes its neighbours along */
    const size = links.map(() => 40), vel = links.map(() => 0); let mouse = null, id = 0;
    const swell = () => {
      let busy = false; const mids = links.map(a => { const r = a.getBoundingClientRect(); return r.left + r.width / 2; });
      links.forEach((a, i) => { const want = mouse == null ? 40 : 40 + 26 * Math.max(0, 1 - Math.abs(mouse - mids[i]) / 150); vel[i] = (vel[i] + (want - size[i]) * .16) * .68; size[i] += vel[i]; if (Math.abs(vel[i]) > .02 || Math.abs(want - size[i]) > .05) busy = true; else size[i] = want; a.style.width = a.style.height = size[i].toFixed(2) + "px"; });
      id = busy ? requestAnimationFrame(swell) : 0;
    };
    const wake = () => { if (!id) id = requestAnimationFrame(swell); };
    dock.onpointermove = e => { mouse = e.clientX; wake(); }; dock.onpointerleave = () => { mouse = null; wake(); };
    /* light that follows the cursor across the glass panels, and a soft glow behind it */
    const glow = $("follow"); let gx = 0, gy = 0, tx = 0, ty = 0, gid = 0;
    const drift = () => { gx += (tx - gx) * .14; gy += (ty - gy) * .14; glow.style.transform = `translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0)`; gid = Math.hypot(tx - gx, ty - gy) > .4 ? requestAnimationFrame(drift) : 0; };
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; if (!glow.classList.contains("on")) { gx = tx; gy = ty; glow.classList.add("on"); } if (!gid) gid = requestAnimationFrame(drift);
      const g = e.target.closest?.(".glass"); if (g) { const r = g.getBoundingClientRect(), k = r.width / (g.offsetWidth || r.width); g.style.setProperty("--mx", (e.clientX - r.left) / k + "px"); g.style.setProperty("--my", (e.clientY - r.top) / k + "px"); }
    }, { passive: true });
  }
}
}
