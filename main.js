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

/* ---------- skill brain: a neural network with skills as neurons ---------- */
{
  const space = $("space"), cv = $("brain"), c = cv.getContext("2d"), TAU = Math.PI * 2, CX = -.03, CY = -.1;
  const names = [...SITE.projects.map(p => p.name), ...SITE.papers], list = a => a.length < 2 ? a[0] : a.slice(0, -1).join(", ") + " and " + a[a.length - 1], says = s => s.kind === "skill" ? s.many ? `${s.name} is in ${list(s.uses)}.` : s.note || `I've worked with ${s.name}, but not in a project on this page.` : `${s.name} uses ${list(s.skills.map(p => p.name))}.`;
  const HINT = "Drag the brain to turn it. Pick a neuron to see where I used it, or pick a project to make its neurons fire together.";
  let W, H, cx, cy, S, tall, D, speed = 1, over = false, held = false, last = 0, clock = 0, n = 0, pin = null, peek = null, yaw = 0, push = 0, goal = null, dragX = null, lastX = 0, dragged = false, glow = 0;
  let r0 = 7; const rnd = () => (r0 = r0 * 16807 % 2147483647) / 2147483647;

  /* the shape, front on the left: cerebrum, two temporal lobes, cerebellum and stem, as [x, y, z, rx, ry, rz, points] */
  const LOBES = [[0, 0, 0, 1.16, .74, .78, 330], [-.2, -.36, .4, .62, .25, .3, 56], [-.2, -.36, -.4, .62, .25, .3, 40], [.72, -.55, 0, .41, .27, .5, 96], [.4, -.74, 0, .15, .34, .15, 34]];
  const depth = (x, y, z, [a, b, d, rx, ry, rz], i) => { const v = (y - b) / (i || y > 0 ? ry : ry * .72); return Math.hypot((x - a) / rx, v, (z - d) / rz); };
  const inside = (x, y, z, but, k = .97) => LOBES.some((l, i) => i !== but && depth(x, y, z, l, i) < k);
  const pts = [];
  LOBES.forEach(([a, b, d, rx, ry, rz, count], i) => { for (let k = 0; k < count; k++) {
    const v = 1 - 2 * (k + .5) / count, q = Math.sqrt(1 - v * v), t = k * 2.39996 + rnd() * .5, fold = .97 + .035 * Math.sin(t * 5 + v * 9) + rnd() * .02;
    const x = a + rx * q * Math.cos(t) * fold, y = b + ry * v * fold * (i || v > 0 ? 1 : .72), z = d + rz * q * Math.sin(t) * fold; if (!inside(x, y, z, i)) pts.push({ x, y, z, rim: 1 });
  } });
  for (let k = 0; k < 210;) { const x = rnd() * 2.2 - 1.1, y = rnd() * 1.5 - .85, z = rnd() * 1.4 - .7; if (inside(x, y, z, -1, .86)) { pts.push({ x, y, z, rim: 0 }); k++; } }
  pts.forEach(p => { const r = rnd(); p.hue = r < .56 ? 0 : r < .84 ? 1 : 2; p.r = 1 + rnd() * 1.3; p.beat = rnd() * TAU; });

  /* skills sit on both halves, each area shared between them, pushed apart until none touch */
  const HOME = [[-.84, .04], [-.14, .46], [-.24, -.24], [.66, .14], [.68, -.52]];
  const logo = file => { const i = el("img"); i.src = `img/tech/${file}.svg`; i.alt = ""; i.draggable = false; if (["express", "nextjs", "threejs", "flask", "github", "ollama", "linux"].includes(file)) i.className = "ink"; return i; };
  const cells = SITE.orbits.flatMap(([area, colour, list], o) => list.map(([name, uses, files, note], i) => {
    const b = el("button", "cell"), ball = el("i"), face = el("em"), tag = el("span", "", name), many = uses.length, a = i / list.length * TAU + o;
    b.type = "button"; b.style.setProperty("--c", colour); b.setAttribute("aria-label", many ? `${name}, used in ${many} project${many > 1 ? "s" : ""}` : name); face.append(...files.split(" ").map(logo)); b.append(ball, face, tag); space.append(b);
    return { kind: "skill", name, uses, note, colour, o, side: (i + o) % 2 ? -1 : 1, x: HOME[o][0] + Math.cos(a) * .16, y: HOME[o][1] + Math.sin(a) * .13, z: 0, b, ball, face, tag, many };
  }));
  for (let k = 0; k < 700; k++) {
    cells.forEach(p => { p.x += (HOME[p.o][0] - p.x) * .006; p.y += (HOME[p.o][1] - p.y) * .006; });
    cells.forEach((p, i) => cells.forEach((q, j) => { if (j <= i || p.side !== q.side) return; const dx = q.x - p.x, dy = (q.y - p.y) * 1.02, d = Math.hypot(dx, dy) || .01, need = .3 + (p.many + q.many) * .006 + (p.o === q.o ? 0 : .01); if (d < need) { const f = (need - d) / d * .3; p.x -= dx * f; p.y -= dy * f; q.x += dx * f; q.y += dy * f; } }));
    cells.forEach(p => { for (let g = 0; g < 6 && !LOBES.some((l, i) => i !== 2 && i !== 4 && depth(p.x, p.y, l[2], l, i) < .87); g++) { p.x += (CX - p.x) * .03; p.y += (.02 - p.y) * .03; } });
  }
  cells.forEach(p => { p.z = Math.max(.3, ...[0, 3].map(i => LOBES[i][5] * Math.sqrt(Math.max(0, 1 - depth(p.x, p.y, LOBES[i][2], LOBES[i], i) ** 2)))) * .93 * p.side; p.skill = true; p.hue = 1; });

  /* wire each point to its nearest neighbours, plus a few long fibres */
  const all = [...pts, ...cells], links = [], seen = new Set();
  all.forEach((p, i) => p.near = []);
  const join = (i, j) => { const k = i < j ? i * 1e4 + j : j * 1e4 + i; if (i === j || seen.has(k)) return; seen.add(k); const a = all[i], b = all[j], len = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), e = { a, b, len, deep: 2 - (a.rim || 0) - (b.rim || 0) }; links.push(e); a.near.push([j, e]); b.near.push([i, e]); };
  all.forEach((p, i) => { const by = all.map((q, j) => [(p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2, j]).sort((a, b) => a[0] - b[0]); for (let k = 1; k <= (p.skill ? 10 : 6); k++) join(i, by[k][1]); if (!p.skill && rnd() < .75) join(i, by[12 + (rnd() * 34 | 0)][1]); });
  const at = new Map(all.map((p, i) => [p, i]));
  /* shortest way through the network from one neuron to another */
  function route(from, to) {
    const dist = new Float64Array(all.length).fill(1e9), prev = [], open = new Set([at.get(from)]), end = at.get(to); dist[at.get(from)] = 0;
    while (open.size) { let u = -1; open.forEach(i => { if (u < 0 || dist[i] < dist[u]) u = i; }); open.delete(u); if (u === end) break; all[u].near.forEach(([v, e]) => { if (all[v].skill && v !== end) return; const d = dist[u] + e.len ** 1.35; if (d < dist[v]) { dist[v] = d; prev[v] = u; open.add(v); } }); }
    const path = [all[end]]; for (let u = end; prev[u] !== undefined; ) path.push(all[u = prev[u]]); return path.reverse();
  }

  const chips = names.map(name => { const b = el("button", "", name); b.type = "button"; $("uses").append(b); return { kind: "project", name, b, skills: cells.filter(p => p.uses.includes(name)) }; });
  SITE.orbits.forEach(([area, colour]) => { const l = el("li", "", area); l.style.setProperty("--c", colour); $("areas").append(l); });

  /* what is lit: a skill lights its projects, a project makes its skills fire together */
  let paths = [], burst = [], shown = null;
  function show() {
    const s = peek || pin, go = $("foundGo");
    if (s !== shown) {
      shown = s; paths = []; burst = []; glow = still ? 1 : 0;
      if (s && s.kind === "project") { const mx = s.skills.reduce((a, p) => a + p.x, 0) / s.skills.length, my = s.skills.reduce((a, p) => a + p.y, 0) / s.skills.length, ring = [...s.skills].sort((a, b) => Math.atan2(a.y - my, a.x - mx) - Math.atan2(b.y - my, b.x - mx)); paths = s.paths ||= ring.map((p, i) => route(p, ring[(i + 1) % ring.length])).slice(0, ring.length < 3 ? 1 : ring.length); }
      if (s && s.kind === "skill") { burst = s.burst ||= (() => { let edge = [at.get(s)]; const got = new Set(edge), out = []; for (let hop = 0; hop < 4; hop++) { const next = []; edge.forEach(i => all[i].near.forEach(([j, e]) => { if (!all[j].skill && !got.has(j)) { got.add(j); next.push(j); out.push([all[i], all[j], hop]); } })); edge = next; } return out; })(); }
    }
    cells.forEach(p => { p.on = s && (s === p || s.kind === "project" && s.skills.includes(p)); p.b.classList.toggle("on", !!p.on); p.b.setAttribute("aria-pressed", pin === p); });
    chips.forEach(p => { p.b.classList.toggle("on", !!s && (s === p || s.kind === "skill" && s.uses.includes(p.name))); p.b.setAttribute("aria-pressed", pin === p); });
    space.classList.toggle("lit", !!s);
    $("found").textContent = !s ? HINT : says(s);
    const i = s && s.kind === "project" ? SITE.projects.findIndex(p => p.name === s.name) : -1, paper = s && s.kind === "project" && i < 0;
    go.hidden = i < 0 && !paper; go.textContent = paper ? "Read about it" : "See the project"; go.href = paper ? "#research" : "#projects"; go.onclick = i < 0 ? null : e => { e.preventDefault(); openProject(i); };
    if (still) frame(last);
  }
  [...cells, ...chips].forEach(p => {
    p.b.onclick = e => { e.stopPropagation(); if (dragged) return; pin = pin === p ? null : p; peek = null; show(); };
    p.b.onpointerenter = e => { if (e.pointerType !== "mouse" || dragX != null) return; over = p.kind === "skill"; peek = p; show(); };
    p.b.onpointerleave = () => { over = false; peek = null; show(); };
    p.b.onfocus = () => { over = p.kind === "skill" && p.b.matches(":focus-visible"); if (over && p.sz < 0) { goal = yaw + Math.PI; if (still) { yaw = goal; goal = null; frame(last); } } }; p.b.onblur = () => over = false;
  });
  space.onclick = () => { if (dragged) return; pin = null; show(); };
  $("hold").onclick = e => { e.stopPropagation(); held = !held; $("hold").textContent = held ? "Play" : "Pause"; }; $("hold").hidden = still;
  /* drag sideways to turn it, or flick it round */
  space.addEventListener("pointerdown", e => { if (e.button || e.target === $("hold")) return; dragX = lastX = e.clientX; dragged = false; push = 0; goal = null; });
  addEventListener("pointermove", e => { if (dragX == null) return; if (Math.abs(e.clientX - dragX) > 6) dragged = true; if (dragged) { const d = (e.clientX - lastX) / 300; yaw += d; push = push * .6 + d * 60 * .4; if (still) frame(last); } lastX = e.clientX; });
  const drop = e => { if (dragX == null) return; dragX = null; setTimeout(() => dragged = false, 40); }; addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

  /* idle signals wander from neuron to neuron */
  const sparks = Array.from({ length: 26 }, () => ({ i: rnd() * all.length | 0, t: rnd() })); sparks.forEach(s => s.step = all[s.i].near[0]);
  const put = (p, cs, sn) => { const x = p.x - CX, z = p.z * cs - x * sn, k = 1 / (1 - z * .16); p.sx = cx + (x * cs + p.z * sn) * S * k; p.sy = cy - (p.y - CY) * S * tall * k; p.sz = z; p.sk = k; };
  function layout() {
    W = space.clientWidth; H = space.clientHeight; if (!W) return; const slim = W < 700; cx = W / 2; tall = slim ? 1.55 : 1; S = Math.min((W - (slim ? 14 : 60)) / 2.5, (H - 30) / 1.84 / tall); cy = H / 2 - (slim ? 4 : 2);
    D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D;
    cells.forEach(p => { p.d = (slim ? 19 : 31) + Math.sqrt(p.many) * (slim ? 5.5 : 9); p.ball.style.width = p.ball.style.height = p.d + "px"; p.face.style.width = p.d * (p.face.children.length > 1 ? .82 : .61) + "px"; p.tw = p.tag.offsetWidth; p.th = p.tag.offsetHeight; });
    /* keep room for the longest sentence, so the buttons below never move */
    const box = $("found").parentNode, test = box.cloneNode(true), [text, link] = test.children; test.style.cssText = `position:absolute;visibility:hidden;min-height:0;margin:0;width:${box.offsetWidth}px`; test.querySelectorAll("[id]").forEach(e => e.removeAttribute("id")); text.removeAttribute("role"); link.hidden = false; link.textContent = "See the project"; box.after(test);
    box.style.minHeight = Math.max(...[...chips, ...cells, null].map(s => { text.textContent = s ? says(s) : HINT; return test.offsetHeight; })) + "px"; test.remove();
    frame(last);
  }
  const line = (a, b) => { c.moveTo(a.sx, a.sy); c.lineTo(b.sx, b.sy); };
  function frame(ms) {
    const dt = Math.min(.05, Math.max(0, (ms - last) / 1000)); last = ms; speed += ((over || held ? 0 : 1) - speed) * .12; if (!still) clock += dt * speed; if (!W) return;
    /* it lingers on each side and moves quicker through the narrow front and back views */
    if (goal != null) { yaw += (goal - yaw) * (1 - Math.exp(-dt * 5)); if (Math.abs(goal - yaw) < .01) goal = null; }
    else if (dragX == null && !still) { push = Math.abs(push) < .01 ? 0 : push * Math.exp(-dt * 2.2); yaw += (push + .27 * (1 - .84 * Math.cos(2 * yaw)) * speed) * dt; }
    glow = Math.min(1, glow + dt * 1.6);
    const cs = Math.cos(yaw), sn = Math.sin(yaw), dark = !isLight(), lit = !!shown, T = ms / 1000;
    all.forEach(p => put(p, cs, sn));
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = dark ? "lighter" : "source-over"; c.lineCap = "round";
    /* fibres, grouped by depth so each group is one stroke */
    const INK = dark ? ["48,104,238", "38,150,214", "48,200,176"] : ["24,84,190", "14,112,170", "10,130,110"], groups = Array.from({ length: 15 }, () => []);
    links.forEach(e => { const z = (e.a.sz + e.b.sz) / 2; groups[e.deep * 5 + Math.max(0, Math.min(4, (z + .8) / 1.6 * 5 | 0))].push(e); });
    groups.forEach((g, i) => { if (!g.length) return; const near = i % 5 / 4; c.beginPath(); g.forEach(e => line(e.a, e.b)); c.strokeStyle = `rgba(${INK[i / 5 | 0]},${((.16 + near * .46) * (lit ? .36 : 1)).toFixed(3)})`; c.lineWidth = .6 + near * .5; c.stroke(); });
    const DOT = dark ? ["255,226,120", "110,220,255", "255,92,84"] : ["196,130,0", "0,120,190", "206,48,44"];
    for (let h = 0; h < 3; h++) for (let b = 0; b < 3; b++) { c.beginPath(); pts.forEach(p => { if (p.hue !== h || Math.max(0, Math.min(2, (p.sz + .8) / 1.6 * 3 | 0)) !== b) return; const r = p.r * p.sk * (.75 + b * .3) * (S > 200 ? 1 : .72); c.moveTo(p.sx + r, p.sy); c.arc(p.sx, p.sy, r, 0, TAU); }); c.fillStyle = `rgba(${DOT[h]},${((.5 + b * .25) * (lit ? .45 : 1)).toFixed(2)})`; c.fill(); }
    const spark = (x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${dark ? "255,255,255" : rgb},${a})`); g.addColorStop(.3, `rgba(${rgb},${a * .7})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    if (!lit) sparks.forEach(s => { s.t += dt * speed / Math.max(.12, s.step[1].len) * .42; if (s.t >= 1) { s.i = s.step[0]; s.t = 0; const o = all[s.i].near; s.step = o[Math.random() * o.length | 0]; } const a = all[s.i], b = all[s.step[0]]; spark(a.sx + (b.sx - a.sx) * s.t, a.sy + (b.sy - a.sy) * s.t, S > 200 ? 7 : 5, DOT[a.hue], .8); });
    /* a chosen skill sends a wave out through its neighbours */
    if (burst.length) { const rgb = shown.colour.match(/\w\w/g).map(v => parseInt(v, 16)).join(); for (let hop = 0; hop < 4; hop++) { const grow = Math.max(0, Math.min(1, glow * 5 - hop)); if (!grow) continue; c.beginPath(); burst.forEach(([a, b, h]) => { if (h === hop) { c.moveTo(a.sx, a.sy); c.lineTo(a.sx + (b.sx - a.sx) * grow, a.sy + (b.sy - a.sy) * grow); } }); c.strokeStyle = `rgba(${rgb},${(.95 - hop * .2) * (.8 + .2 * Math.sin(T * 4 - hop))})`; c.lineWidth = 2 - hop * .32; c.stroke(); } burst.forEach(([, b, h]) => { if (glow * 5 > h + 1) spark(b.sx, b.sy, 6 - h, rgb, .8 - h * .15); }); }
    /* a chosen project fires along the shortest fibres between its skills */
    if (paths.length) { const rgb = dark ? "74,178,255" : "0,104,206"; [[7, .16], [2.2, .95]].forEach(([w, a]) => { c.beginPath(); paths.forEach(p => p.forEach((q, i) => i ? c.lineTo(q.sx, q.sy) : c.moveTo(q.sx, q.sy))); c.lineWidth = w; c.lineJoin = "round"; c.strokeStyle = `rgba(${rgb},${a * glow})`; c.stroke(); });
      paths.forEach((p, k) => { const seg = p.length - 1; if (seg < 1) return; for (let m = 0; m < 2; m++) { const f = ((T * .5 + k * .37 + m / 2) % 1) * seg, i = f | 0, a = p[i], b = p[i + 1]; spark(a.sx + (b.sx - a.sx) * (f - i), a.sy + (b.sy - a.sy) * (f - i), 11, dark ? "150,215,255" : rgb, glow); } p.forEach(q => { if (!q.skill) spark(q.sx, q.sy, 6, rgb, glow * .9); }); }); }
    c.globalCompositeOperation = "source-over";
    /* the skills themselves */
    cells.forEach(p => {
      p.near01 = (p.sz + 1) / 2; p.far = p.sz < -.06 && !p.on; p.s = .78 + p.near01 * .28; p.b.style.setProperty("--o", p.on ? 1 : Math.max(.2, Math.min(1, .55 + p.sz * 3)).toFixed(2)); if (p.far !== p.was) p.b.classList.toggle("far", p.was = p.far); p.b.style.transform = `translate(${p.sx.toFixed(1)}px,${p.sy.toFixed(1)}px)`; const k = `translate(-50%,-50%) scale(${p.s.toFixed(3)})`; p.ball.style.transform = p.face.style.transform = k;
      p.tag.style.transform = p.up ? `translate(-50%,calc(-100% - ${(p.d * p.s / 2 + 3).toFixed(1)}px))` : `translate(-50%,${(p.d * p.s / 2 + 4).toFixed(1)}px)`;
      const z = Math.round(p.near01 * 90) + (p.on ? 200 : 0); if (z !== p.zi) p.b.style.zIndex = p.zi = z;
    });
    /* where names would collide, the busier or nearer neuron keeps its name */
    if (n++ % 6 === 0 || still) { const kept = [], hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], ball = q => { const r = q.d * q.s / 2 - 1; return [q.sx - r, q.sy - r, q.sx + r, q.sy + r]; }, rank = p => (p.on ? 9 : 0) + p.many * .3 + p.near01 + (p.said ? .5 : 0);
      [...cells].sort((a, b) => rank(b) - rank(a)).forEach(p => {
        const at = up => { const top = up ? p.sy - p.d * p.s / 2 - 3 - p.th : p.sy + p.d * p.s / 2 + 4; return [p.sx - p.tw / 2 - 2, top, p.sx + p.tw / 2 + 2, top + p.th]; };
        const free = box => box[0] > 0 && box[2] < W && !kept.some(k => hit(box, k)) && !cells.some(q => q !== p && !q.far && hit(box, ball(q)));
        const side = p.far ? undefined : [!!p.up, !p.up].find(s => free(at(s))); if (side !== undefined) p.up = side; p.said = side !== undefined || !!p.on; if (p.said) kept.push(at(p.up)); p.b.classList.toggle("hush", !p.said);
      }); }
  }
  new ResizeObserver(layout).observe(space); show(); document.fonts?.ready.then(layout); if (still) addEventListener("modechange", () => frame(last));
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
  let open = false; const main = $("reveal"), hello = $("hello"), GLYPHS = "01<>/#$%&*+=?";
  /* scrambled characters settle into the real text from left to right */
  const decrypt = (node, text, delay) => {
    if (still) return node.textContent = text; const t0 = performance.now() + delay; node.textContent = "";
    const run = t => { const n = Math.floor((t - t0) / 22); if (n >= text.length) return node.textContent = text; if (n >= 0) node.textContent = text.slice(0, n) + [...text.slice(n, n + 9)].map(c => c === " " ? c : GLYPHS[Math.random() * GLYPHS.length | 0]).join(""); requestAnimationFrame(run); };
    requestAnimationFrame(run);
  };
  const show = () => {
    if (open) return; open = true; main.textContent = "Copy email";
    const rows = [["email", SITE.email, "mailto:" + SITE.email], ["linkedin", "in/shouvik007", "https://www.linkedin.com/in/shouvik007/"], ["github", SITE.github, "https://github.com/" + SITE.github], ["base", "Rajshahi, Bangladesh"]];
    $("locked").replaceChildren(...rows.map(([k, v, u], i) => { const p = el("p", "kv"), a = el(u ? "a" : "span"); if (u) { a.href = u; a.setAttribute("aria-label", v); } p.append(el("span", "", k), a); decrypt(a, v, i * 170); return p; }));
    decrypt(hello, "channel open, say hi ", 1000);
  };
  $("locked").querySelector("button").onclick = show;
  main.onclick = async () => { if (!open) return show(); try { await navigator.clipboard.writeText(SITE.email); main.textContent = "Email copied"; } catch { main.textContent = "Select it in the terminal"; } setTimeout(() => main.textContent = "Copy email", 2000); };
}

/* ---------- jump menu ---------- */
{
  const secs = [["Top", "home"], ["Origin story", "story"], ["Power levels: skills", "skills"], ["Live code activity", "github"], ["The arsenal: projects", "projects"], ["In the lab: research", "research"], ["Ask Shouvik", "ask"], ["Contact", "contact"]];
  const items = [...secs.map(([n, id]) => ({ n, k: "Chapter", run: () => $(id).scrollIntoView({ behavior: smooth }) })), ...PR.map((p, i) => ({ n: p.name, k: "Project", run: () => openProject(i) }))];
  let shown = [], cur = 0; const pick = i => { $("jump").close(); shown[i]?.run(); };
  const mark = () => [...$("jlist").children].forEach((li, i) => { li.classList.toggle("on", i === cur); if (i === cur) li.scrollIntoView({ block: "nearest" }); });
  const list = () => { const q = $("jq").value.trim().toLowerCase(); shown = items.filter(i => i.n.toLowerCase().includes(q)); cur = 0; $("jlist").replaceChildren(...(shown.length ? shown.map((it, i) => { const li = el("li"), a = el("a", "", it.n); a.href = "#"; a.append(el("small", "", it.k)); a.onclick = e => { e.preventDefault(); pick(i); }; li.append(a); return li; }) : [el("p", "", "Nothing matches. Try a project name.")])); mark(); };
  const open = () => { if ($("jump").open) return; qa("dialog[open]").forEach(d => d.close()); $("jq").value = ""; list(); $("jump").showModal(); $("jq").focus(); };
  $("openJump").onclick = open; $("jq").oninput = list; if (/Mac|iP/.test(navigator.platform)) $("openJump").firstChild.textContent = "⌘K";
  $("jq").onkeydown = e => { const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (s && shown.length) { e.preventDefault(); cur = (cur + s + shown.length) % shown.length; mark(); } if (e.key === "Enter") { e.preventDefault(); pick(cur); } };
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); } });
}

/* ---------- buttons that lean towards the mouse ---------- */
if (!still && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const pills = qa(".pill").filter(b => !b.closest("dialog")).map(b => ({ b, arrow: b.querySelector("i"), x: 0, y: 0, vx: 0, vy: 0 }));
  let mx = -1e4, my = -1e4, id = 0;
  const lean = () => {
    let busy = false;
    /* read every position first, then move */
    const want = pills.map(p => {
      const r = p.b.getBoundingClientRect(), dx = mx - (r.left - p.x + r.width / 2), dy = my - (r.top - p.y + r.height / 2), out = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2));
      if (!r.width || out > 70) return [0, 0];
      /* full pull under the mouse; a button nearby steps aside a little, so neighbours never overlap */
      const lim = out < 1 ? [11, 10] : [4, 4], pull = out < 1 ? 1 : out / 70 - 1, bend = (d, max, k) => Math.tanh(d * k / max) * max * pull;
      return [bend(dx, lim[0], .3), bend(dy, lim[1], .5)];
    });
    pills.forEach((p, i) => {
      const [tx, ty] = want[i]; p.vx = (p.vx + (tx - p.x) * .14) * .74; p.vy = (p.vy + (ty - p.y) * .14) * .74; p.x += p.vx; p.y += p.vy;
      if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(tx - p.x) + Math.abs(ty - p.y) > .06) busy = true; else { p.x = tx; p.y = ty; }
      const at = p.x || p.y; p.b.style.transform = at ? `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px)` : ""; if (p.arrow) p.arrow.style.transform = at ? `translate(${(p.x * .35).toFixed(2)}px,${(p.y * .35).toFixed(2)}px)` : "";
    });
    id = busy ? requestAnimationFrame(lean) : 0;
  };
  const wake = () => { if (!id) id = requestAnimationFrame(lean); };
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; wake(); } }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { mx = my = -1e4; wake(); }); addEventListener("scroll", wake, { passive: true });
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
