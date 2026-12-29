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
$("mode").onclick = () => { const m = isLight() ? "dark" : "light"; document.documentElement.dataset.mode = m; try { localStorage.setItem("theme", m); } catch {} dispatchEvent(new Event("modechange")); };

/* ---------- headings, banner, tiers ---------- */
qa("h2").forEach(h => { if (h.closest("dialog")) return; const t = h.textContent.split(" "); h.setAttribute("aria-label", h.textContent); h.replaceChildren(...t.map((w, i) => { const s = el("span", "", w + (i < t.length - 1 ? " " : "")); s.style.setProperty("--i", i); s.ariaHidden = "true"; return s; })); });
if (!still) { document.documentElement.classList.add("js"); const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); } }), { threshold: .2 }); qa(".head").forEach(h => seen.observe(h)); }
{ const line = SITE.ticker.join("  ★  ").toUpperCase() + "  ★"; for (let i = 0; i < 4; i++) { const p = el("p", "", line); if (i) p.ariaHidden = "true"; $("ticker").append(p); } }
SITE.tiers.forEach(([k, name, list]) => { const d = el("div", "tier"), b = el("b", "", k), w = el("div"), u = el("ul"); b.append(el("small", "", "TIER")); list.forEach(s => u.append(el("li", "", s))); w.append(el("p", "", name), u); d.append(b, w); $("tiers").append(d); });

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
    $("repos").replaceChildren(...list.filter(r => r[0] !== SITE.github).slice(0, 6).map(([n, lang, , desc]) => { const a = el("a"); a.href = `https://github.com/${SITE.github}/${n}`; a.append(el("b", "", n)); const text = SITE.repoNotes[n] || desc; if (text) a.append(el("p", "", text)); if (lang) { const sm = el("small"), i = el("i"); i.style.setProperty("--c", colour[lang] || "#8b95a1"); sm.append(i, lang); a.append(sm); } return a; }));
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
const PR = SITE.projects, ring = $("ring"), N0 = PR.length; let at = 0, goal = 0, moved = false;
const codeURL = p => `https://github.com/${SITE.github}/${p.repo}`, wrap = d => ((d + N0 / 2) % N0 + N0) % N0 - N0 / 2;
const cards = PR.map((p, i) => {
  const c = el("article", "pc"), t = el("p", "tag", p.kind), dl = el("dl"), ul = el("ul", "chips"), ln = el("p", "lnk"), more = el("button", "go", "DETAILS →");
  t.append(el("span", "", "→")); p.metrics.forEach(([v, l]) => { const d = el("div"); d.append(el("dd", "", v), el("dt", "", l)); dl.append(d); }); p.tags.forEach(x => ul.append(el("li", "", x)));
  more.type = "button"; more.onclick = e => { e.stopPropagation(); if (!moved) openProject(i); }; ln.append(more);
  const a = el("a", "", p.demo ? "LIVE SITE ↗" : "CODE ↗"); a.href = p.demo || codeURL(p); a.draggable = false; a.onclick = e => { e.stopPropagation(); if (moved) e.preventDefault(); }; ln.append(a);
  c.append(t, el("h3", "", p.name), el("p", "d", p.line), dl, ul, ln);
  c.onclick = () => { if (moved) return; Math.abs(wrap(i - goal)) < .5 ? openProject(i) : spin(wrap(i - goal)); };
  ring.append(c); return c;
});
function pose() {
  const rad = Math.min(440, ring.clientWidth * .42), mid = ((Math.round(at) % N0) + N0) % N0;
  cards.forEach((c, i) => {
    const d = wrap(i - at), a = Math.abs(d), th = d * .62, show = a < 2.7;
    c.style.visibility = show ? "visible" : "hidden"; if (!show) return;
    c.style.transform = `translateX(${Math.sin(Math.max(-1.5, Math.min(1.5, th))) * rad}px) translateZ(${(Math.cos(th) - 1) * 300}px) rotateY(${-Math.max(-2, Math.min(2, d)) * 9}deg)`;
    c.style.opacity = a < 1 ? 1 - a * .22 : Math.max(0, .78 - (a - 1) * .46); c.style.zIndex = 20 - Math.round(a * 4); c.classList.toggle("mid", i === mid && a < .5); c.inert = i !== mid && a > .5 ? true : false; if (c.inert) c.style.pointerEvents = "none";
    else c.style.pointerEvents = "";
  });
  const label = `${String(mid + 1).padStart(2, "0")} / ${String(N0).padStart(2, "0")} · ${PR[mid].name}`; if ($("count").textContent !== label) $("count").textContent = label;
}
let raf = 0; const glide = () => { const d = goal - at; if (Math.abs(d) < .002 || still) { at = goal; pose(); raf = 0; return; } at += d * .13; pose(); raf = requestAnimationFrame(glide); };
const spin = n => { goal = Math.round(goal + n); if (!raf) raf = requestAnimationFrame(glide); };
$("prev").onclick = () => spin(-1); $("next").onclick = () => spin(1);
ring.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); spin(s); } else if (e.key === "Enter" && e.target === ring) openProject(((goal % N0) + N0) % N0); };
{ let x0 = null, a0 = 0, last = 0, v = 0;
  ring.addEventListener("pointerdown", e => { if (e.button) return; x0 = last = e.clientX; a0 = at; v = 0; moved = false; });
  addEventListener("pointermove", e => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) { moved = true; ring.classList.add("drag"); } if (moved) { v = e.clientX - last; last = e.clientX; at = goal = a0 - d / 250; pose(); } });
  const up = e => { if (x0 == null) return; const hit = !moved && e.type === "pointerup" && e.target === ring ? e.clientX - ring.getBoundingClientRect().left - ring.clientWidth / 2 : 0; x0 = null; ring.classList.remove("drag"); if (moved) { goal = Math.round(at - v / 40); if (!raf) raf = requestAnimationFrame(glide); setTimeout(() => moved = false, 60); } else if (Math.abs(hit) > 150) spin(Math.sign(hit)); };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
}
new ResizeObserver(pose).observe(ring); pose();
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
  const secs = [["Top", "home"], ["How I got here", "story"], ["Skills", "skills"], ["Live code activity", "github"], ["Projects", "projects"], ["Research", "research"], ["Ask Shouvik", "ask"], ["Playground: hit the drum", "lab"], ["Contact", "contact"]];
  const items = [...secs.map(([n, id]) => ({ n, k: "Chapter", run: () => $(id).scrollIntoView({ behavior: smooth }) })), ...PR.map((p, i) => ({ n: p.name, k: "Project", run: () => openProject(i) }))];
  let shown = [], cur = 0; const pick = i => { $("jump").close(); shown[i]?.run(); };
  const mark = () => [...$("jlist").children].forEach((li, i) => { li.classList.toggle("on", i === cur); if (i === cur) li.scrollIntoView({ block: "nearest" }); });
  const list = () => { const q = $("jq").value.trim().toLowerCase(); shown = items.filter(i => i.n.toLowerCase().includes(q)); cur = 0; $("jlist").replaceChildren(...(shown.length ? shown.map((it, i) => { const li = el("li"), a = el("a", "", it.n); a.href = "#"; a.append(el("small", "", it.k)); a.onclick = e => { e.preventDefault(); pick(i); }; li.append(a); return li; }) : [el("p", "", "Nothing matches. Try a project name.")])); mark(); };
  const open = () => { if ($("jump").open) return; qa("dialog[open]").forEach(d => d.close()); $("jq").value = ""; list(); $("jump").showModal(); $("jq").focus(); };
  $("openJump").onclick = open; $("jq").oninput = list; if (/Mac|iP/.test(navigator.platform)) $("openJump").firstChild.textContent = "⌘K";
  $("jq").onkeydown = e => { const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (s && shown.length) { e.preventDefault(); cur = (cur + s + shown.length) % shown.length; mark(); } if (e.key === "Enter") { e.preventDefault(); pick(cur); } };
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } });
}

/* ---------- header and dock ---------- */
{
  const bar = document.querySelector(".top"), dock = document.querySelector(".dock"), links = [...dock.children], secs = links.map(a => document.querySelector(a.getAttribute("href")));
  const spot = () => { bar.classList.toggle("on", scrollY > 40); let n = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) n = i; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 60) n = secs.length - 1; links.forEach((a, i) => { a.classList.toggle("on", i === n); i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); }); };
  addEventListener("scroll", spot, { passive: true }); spot();
  if (!still && matchMedia("(hover: hover)").matches) { dock.onpointermove = e => links.forEach(a => { const r = a.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)); a.style.transform = `scale(${1 + Math.max(0, 1 - d / 110) * .34})`; }); dock.onpointerleave = () => links.forEach(a => a.style.transform = ""); }
}
}
