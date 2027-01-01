// Panchang page hero: a liquid sky (WebGL shader that swirls under the pointer and ripples on tap) and a live
// orrery (the Sun and Moon placed where they are in the sidereal zodiac now, the tithi arc between them, the Moon's
// real phase). GSAP runs the entrance, the slow turning of the sky, the 3D tilt and the magnetic buttons.
// Every layer that moves is its own composited element (CSS transforms only), so the motion stays at full frame rate.
(() => {
    const hero = document.querySelector(".pc-hero");
    const root = document.documentElement;
    const g = window.gsap;
    if (!hero || !g) { root.classList.remove("pc-anim"); return; }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const NS = "http://www.w3.org/2000/svg";
    const svgEl = (parent, tag, attrs) => {
        const n = document.createElementNS(NS, tag);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        return parent.appendChild(n);
    };
    // zodiac angle (0° = start of Mesha) to a point on the wheel; Mesha starts at the top and signs run clockwise
    const pt = (r, lon, c = 300) => [c + r * Math.cos((lon - 90) * Math.PI / 180), c + r * Math.sin((lon - 90) * Math.PI / 180)];

    // ─── Orrery (Panchang page) ─────────────────────────────────────────────────────────
    const sky = window.pcSkyNow ? window.pcSkyNow() : null;
    const zod = hero.querySelector(".orb-zodiac"), nak = hero.querySelector(".orb-nak"), glyphBox = hero.querySelector(".orb-glyphs");
    const gold = "#FFC58A";
    let arc = null;
    if (zod) {

    svgEl(zod, "circle", { cx: 300, cy: 300, r: 292, fill: "none", stroke: gold, "stroke-opacity": .25, "stroke-dasharray": "1 6" });
    svgEl(zod, "circle", { cx: 300, cy: 300, r: 268, fill: "none", stroke: gold, "stroke-opacity": .3 });
    svgEl(zod, "circle", { cx: 300, cy: 300, r: 206, fill: "none", stroke: gold, "stroke-opacity": .3 });
    for (let d = 0; d < 360; d += 2) { // degree scale
        const [x1, y1] = pt(268, d), [x2, y2] = pt(d % 10 ? 262 : 256, d);
        svgEl(zod, "line", { x1, y1, x2, y2, stroke: gold, "stroke-opacity": d % 30 ? .25 : .6 });
    }
    "♈♉♊♋♌♍♎♏♐♑♒♓".split("").forEach((glyph, i) => {
        const [x1, y1] = pt(206, i * 30), [x2, y2] = pt(268, i * 30);
        svgEl(zod, "line", { x1, y1, x2, y2, stroke: gold, "stroke-opacity": .35 });
        const s = document.createElement("span");
        s.textContent = glyph + "\uFE0E";
        const [x, y] = pt(237, i * 30 + 15);
        s.style.left = (x / 6) + "%";
        s.style.top = (y / 6) + "%";
        if (sky && Math.floor(sky.sun / 30) === i) s.classList.add("is-sun");
        if (sky && Math.floor(sky.moon / 30) === i) s.classList.add("is-moon");
        glyphBox.append(s);
    });
    for (let i = 0; i < 27; i++) { // 27 nakshatras on the inner ring
        const a = i * 360 / 27;
        const [x1, y1] = pt(180, a), [x2, y2] = pt(194, a);
        svgEl(nak, "line", { x1, y1, x2, y2, stroke: gold, "stroke-opacity": .55, "stroke-width": 1.5 });
        const [cx, cy] = pt(187, a + 360 / 54);
        svgEl(nak, "circle", { cx, cy, r: 1.4, fill: gold, "fill-opacity": .5 });
    }
    svgEl(nak, "circle", { cx: 300, cy: 300, r: 187, fill: "none", stroke: gold, "stroke-opacity": .16, "stroke-width": 14 });

    // the Sun and Moon on the zodiac band, and the tithi arc: the Moon's lead over the Sun (12° per tithi)
    if (sky) {
        const defs = svgEl(zod, "defs", {});
        const lg = svgEl(defs, "linearGradient", { id: "orb-arc-g", x1: 0, y1: 0, x2: 1, y2: 1 });
        svgEl(lg, "stop", { offset: 0, "stop-color": "#E8610F" });
        svgEl(lg, "stop", { offset: 1, "stop-color": gold });
        const R = 225, [sx, sy] = pt(R, sky.sun), [mx, my] = pt(R, sky.moon);
        arc = svgEl(zod, "path", {
            d: `M${sx},${sy} A${R},${R} 0 ${sky.elong > 180 ? 1 : 0} 1 ${mx},${my}`,
            fill: "none", stroke: "url(#orb-arc-g)", "stroke-width": 5, "stroke-linecap": "round", opacity: .9,
        });
        const sunDot = svgEl(zod, "g", { class: "orb-dot" });
        svgEl(sunDot, "circle", { cx: sx, cy: sy, r: 16, fill: gold, "fill-opacity": .25 });
        svgEl(sunDot, "circle", { cx: sx, cy: sy, r: 8, fill: gold });
        const moonDot = svgEl(zod, "g", { class: "orb-dot" });
        svgEl(moonDot, "circle", { cx: mx, cy: my, r: 16, fill: "#F3DCCB", "fill-opacity": .2 });
        svgEl(moonDot, "circle", { cx: mx, cy: my, r: 8, fill: "#F3DCCB" });

        // names are "English|हिंदी"; a Hindi page (the Rashifal pages) shows the Hindi ones
        const hiPage = document.documentElement.dataset.defaultLang === "hi" || document.documentElement.lang === "hi";
        const en = s => s.split("|")[hiPage && s.includes("|") ? 1 : 0];
        hero.querySelector(".orb-tithi").textContent = en(sky.tithi);
        hero.querySelector(".orb-moonsign").textContent = hiPage ? `चंद्रमा ${en(sky.moonSign)} में · ${en(sky.nakshatra)}` : `Moon in ${en(sky.moonSign)} · ${en(sky.nakshatra)}`;
        // the pages in the other languages carry their own names: Moon|12 signs|27 nakshatras (tools/make-lang-pages.mjs)
        const own = document.documentElement.dataset.sky?.split("|");
        if (own) {
            hero.querySelector(".orb-tithi").textContent = `${own[0]} · ${own[1].split(",")[Math.floor(sky.moon / 30)]}`;
            hero.querySelector(".orb-moonsign").textContent = own[2].split(",")[Math.floor(sky.moon / (360 / 27))];
        }
    }

    // centre: the Moon in its real phase, inside a glowing sun-gold corona
    const core = hero.querySelector(".orb-core svg");
    {
        const defs = svgEl(core, "defs", {});
        const rg = svgEl(defs, "radialGradient", { id: "orb-corona" });
        svgEl(rg, "stop", { offset: 0, "stop-color": gold, "stop-opacity": .55 });
        svgEl(rg, "stop", { offset: .55, "stop-color": "#E8610F", "stop-opacity": .15 });
        svgEl(rg, "stop", { offset: 1, "stop-color": "#E8610F", "stop-opacity": 0 });
        const mg = svgEl(defs, "radialGradient", { id: "orb-moon-g", cx: .4, cy: .38 });
        svgEl(mg, "stop", { offset: 0, "stop-color": "#FFFBEA" });
        svgEl(mg, "stop", { offset: 1, "stop-color": "#E2D6B4" });
        svgEl(core, "circle", { class: "orb-corona", cx: 100, cy: 100, r: 100, fill: "url(#orb-corona)" });
        const rays = svgEl(core, "g", { class: "orb-rays", stroke: gold, "stroke-linecap": "round", "stroke-opacity": .7 });
        for (let i = 0; i < 24; i++) {
            const [x1, y1] = pt(50, i * 15, 100), [x2, y2] = pt(i % 2 ? 58 : 68, i * 15, 100);
            svgEl(rays, "line", { x1, y1, x2, y2, "stroke-width": i % 2 ? 1 : 2 });
        }
        svgEl(core, "circle", { cx: 100, cy: 100, r: 40, fill: "#5E120C", stroke: gold, "stroke-opacity": .35 });
        // lit part: right half while waxing, left while waning; the terminator is an ellipse of width r·|cos(elongation)|
        const e = sky ? sky.elong : 90, r = 40, rx = Math.abs(Math.cos(e * Math.PI / 180)) * r;
        const waxing = e < 180, crescent = waxing ? e < 90 : e > 270;
        const d = waxing
            ? `M100,${100 - r} A${r},${r} 0 0 1 100,${100 + r} A${rx},${r} 0 0 ${crescent ? 0 : 1} 100,${100 - r}`
            : `M100,${100 - r} A${r},${r} 0 0 0 100,${100 + r} A${rx},${r} 0 0 ${crescent ? 1 : 0} 100,${100 - r}`;
        svgEl(core, "path", { d, fill: "url(#orb-moon-g)" });
    }
    }

    // ─── Sign medallion (Rashifal pages) ────────────────────────────────────────────────
    // the sign's 30° lit on the zodiac scale, its nakshatras written round a ring, its ruling planet in orbit
    const medal = hero.querySelector(".rs-medal");
    if (medal) {
        const index = +medal.dataset.index;
        const scale = medal.querySelector(".md-scale"), names = medal.querySelector(".md-naks");
        svgEl(scale, "circle", { cx: 300, cy: 300, r: 290, fill: "none", stroke: gold, "stroke-opacity": .25, "stroke-dasharray": "1 6" });
        svgEl(scale, "circle", { cx: 300, cy: 300, r: 262, fill: "none", stroke: gold, "stroke-opacity": .3 });
        for (let d = 0; d < 360; d += 2) {
            const own = Math.floor(d / 30) === index;
            const [x1, y1] = pt(262, d), [x2, y2] = pt(d % 10 ? 254 : 244, d);
            svgEl(scale, "line", { x1, y1, x2, y2, stroke: gold, "stroke-opacity": own ? .95 : d % 30 ? .2 : .55, "stroke-width": own ? 2 : 1 });
        }
        const R = 274, [ax, ay] = pt(R, index * 30), [bx, by] = pt(R, index * 30 + 30);
        svgEl(scale, "path", { class: "md-arc", d: `M${ax},${ay} A${R},${R} 0 0 1 ${bx},${by}`, fill: "none", stroke: gold, "stroke-width": 6, "stroke-linecap": "round" });
        const defs = svgEl(names, "defs", {});
        svgEl(defs, "path", { id: "md-circle", d: "M300,98 A202,202 0 1 1 299.9,98" });
        const unit = medal.dataset.naks.split("|").join("  ✦  ") + "  ✦  ";
        const text = svgEl(names, "text", { class: "md-text" });
        const tp = svgEl(text, "textPath", { href: "#md-circle" });
        tp.textContent = unit.repeat(Math.max(1, Math.round(118 / unit.length)));
        svgEl(names, "circle", { cx: 300, cy: 300, r: 176, fill: "none", stroke: gold, "stroke-opacity": .25 });
        svgEl(names, "circle", { cx: 300, cy: 300, r: 228, fill: "none", stroke: gold, "stroke-opacity": .18 });
    }

    // ─── Liquid sky (WebGL) ─────────────────────────────────────────────────────────────
    const canvas = hero.querySelector(".pc-liquid");
    const gl = canvas && canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    const fluid = { mx: .75, my: .5, inf: 0, t: 0, ripples: [] }; // pointer in 0..1, pointer influence 0..1
    let draw = null;
    if (gl) {
        const FRAG = `precision highp float;
uniform vec2 R; uniform float T; uniform vec2 M; uniform float MI; uniform vec4 RP[4]; uniform vec3 AC;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/R; float k=R.x/R.y; vec2 p=uv*vec2(k,1.);
  vec2 mp=M*vec2(k,1.); vec2 d=p-mp; float dl=length(d);
  p+=vec2(-d.y,d.x)*MI*1.4*exp(-dl*dl*7.);                 /* liquid swirl under the pointer */
  for(int i=0;i<4;i++){                                       /* tap ripples */
    vec2 rp=RP[i].xy*vec2(k,1.); float age=T-RP[i].z;
    if(age>0. && age<3.){ vec2 v=p-rp; float rd=length(v)+1e-4;
      p+=v/rd*sin(rd*38.-age*11.)*exp(-rd*2.6)*exp(-age*1.4)*RP[i].w*.035; }
  }
  vec2 q=vec2(fbm(p*1.5+T*.045),fbm(p*1.5+vec2(5.2,1.3)-T*.035));
  vec2 s=vec2(fbm(p*1.5+q*2.2+vec2(1.7,9.2)+T*.06),fbm(p*1.5+q*2.2+vec2(8.3,2.8)-T*.05));
  float f=fbm(p*1.5+s*2.);
  vec3 deep=vec3(.29,.055,.035), navy=vec3(.50,.13,.07), gold=vec3(1.,.66,.38), saff=vec3(.88,.33,.0);
  vec3 c=mix(deep,navy,smoothstep(.25,.85,f));
  c=mix(c,saff*.6,smoothstep(.55,.95,s.x)*.42);
  c=mix(c,gold*.7,smoothstep(.62,1.,f*q.y*1.3)*.45);
  c+=gold*.14*exp(-dl*dl*9.)*MI;                               /* warm light that follows the pointer */
  c=mix(c,deep,smoothstep(.6,0.,uv.x)*.55);                    /* keep the text side calm */
  vec2 gp=p*55.; vec2 id=floor(gp); float rnd=h(id);         /* stars, carried by the liquid */
  vec2 off=vec2(h(id+3.1),h(id+7.7))-.5;
  c+=step(.94,rnd)*smoothstep(.16,0.,length(fract(gp)-.5-off*.6))*(.45+.55*sin(T*1.5+rnd*80.))*.9;
  c*=1.-.3*length(uv-vec2(.55,.5));
  gl_FragColor=vec4(c,1.);
}`;
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
        const vs = sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"), fs = sh(gl.FRAGMENT_SHADER, FRAG);
        const prog = vs && fs && gl.createProgram();
        if (prog) {
            gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
            if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
                gl.useProgram(prog);
                gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
                gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
                gl.enableVertexAttribArray(0);
                gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
                const U = n => gl.getUniformLocation(prog, n);
                const uR = U("R"), uT = U("T"), uM = U("M"), uMI = U("MI"), uRP = U("RP");
                // the second colour of the liquid: saffron by default, the sign's element on Rashifal pages
                const accent = (hero.dataset.accent || ".77,.36,.15").split(",").map(Number);
                gl.uniform3f(U("AC"), accent[0], accent[1], accent[2]);
                // the sky is soft, so it renders below device resolution: far fewer pixels, same look
                const size = () => {
                    const scale = Math.min(devicePixelRatio || 1, 1.5) * .6;
                    canvas.width = Math.max(1, Math.round(hero.clientWidth * scale));
                    canvas.height = Math.max(1, Math.round(hero.clientHeight * scale));
                    gl.viewport(0, 0, canvas.width, canvas.height);
                    if (draw) draw(); // resizing clears the canvas: paint it again at once
                };
                size();
                new ResizeObserver(size).observe(hero);
                const rp = new Float32Array(16);
                draw = () => {
                    fluid.ripples.forEach((r, i) => rp.set([r.x, r.y, r.t, r.w], i * 4));
                    gl.uniform2f(uR, canvas.width, canvas.height);
                    gl.uniform1f(uT, fluid.t);
                    gl.uniform2f(uM, fluid.mx, fluid.my);
                    gl.uniform1f(uMI, fluid.inf);
                    gl.uniform4fv(uRP, rp);
                    gl.drawArrays(gl.TRIANGLES, 0, 3);
                };
                draw();
                canvas.classList.add("is-on");
            }
        }
    }

    root.classList.remove("pc-anim");
    if (reduced) return; // a still sky: the first frame and the orrery as drawn

    // ─── Motion ─────────────────────────────────────────────────────────────────────────
    // entrance: each line is unmasked from below; the wheel opens out of depth; the tithi arc draws itself
    const len = arc ? arc.getTotalLength() : 0;
    const tl = g.timeline({ defaults: { ease: "expo.out" } });
    const on = sel => hero.querySelectorAll(sel).length > 0;
    const loop = (t, vars) => g.to(t, Object.assign({ repeat: -1, ease: "none" }, vars));
    tl.fromTo(".pc-hero-in > *", { y: 46, clipPath: "inset(0% 0% 100% 0%)" }, { y: 0, clipPath: "inset(0% 0% -20% 0%)", duration: 1.3, stagger: .11, clearProps: "clipPath" });
    if (on(".orb-tilt")) tl.fromTo(".orb-tilt", { scale: .7, rotationX: 50, autoAlpha: 0 }, { scale: 1, rotationX: 0, autoAlpha: 1, duration: 2.2 }, .1)
        .fromTo(".orb-label", { autoAlpha: 0 }, { autoAlpha: 1, duration: .8 }, 1.4);

    if (zod) {
        tl.fromTo(".orb-wheel", { rotation: -120 }, { rotation: 0, duration: 2.6, ease: "power4.out" }, .1)
            .fromTo(".orb-glyphs span", { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .9, stagger: { each: .05, from: "start" }, ease: "back.out(2.2)" }, .6)
            .fromTo(".orb-core", { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6, ease: "elastic.out(1, .6)" }, .5);
        if (arc) tl.fromTo(arc, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.8, ease: "power2.inOut" }, 1.1);
        // the sky keeps turning; signs counter-turn so they stay upright
        tl.add(() => {
            loop(".orb-wheel", { rotation: "+=360", duration: 240 });
            loop(".orb-glyphs span", { rotation: "-=360", duration: 240 });
            loop(".orb-nak", { rotation: "-=360", duration: 150 });
            loop(".orb-rays", { rotation: "+=360", svgOrigin: "100 100", duration: 50 });
        }, 2.2);
        g.to(".orb-corona", { scale: 1.12, svgOrigin: "100 100", duration: 3, yoyo: true, repeat: -1, ease: "sine.inOut" });
        g.to(".orb-dot", { opacity: .55, duration: 1.4, yoyo: true, repeat: -1, ease: "sine.inOut", stagger: .7 });
    }

    if (medal) {
        // the glyph turns in out of depth, the sign's arc draws itself, the ruling planet swings into orbit
        const mArc = medal.querySelector(".md-arc"), mLen = mArc.getTotalLength();
        tl.fromTo(".md-glyph", { scale: .3, rotationY: -120, autoAlpha: 0 }, { scale: 1, rotationY: 0, autoAlpha: 1, duration: 2, ease: "expo.out" }, .3)
            .fromTo(".md-scale", { rotation: -90 }, { rotation: 0, duration: 2.4, ease: "power4.out" }, .1)
            .fromTo(mArc, { strokeDasharray: mLen, strokeDashoffset: mLen }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, .9)
            .fromTo(".md-text", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, 1)
            .fromTo(".md-orbit", { rotation: -200 }, { rotation: 0, duration: 2.6, ease: "power3.out" }, .5)
            .fromTo(".md-lord", { scale: 0 }, { scale: 1, duration: 1.2, ease: "back.out(2.5)" }, 1.2);
        tl.add(() => {
            loop(".md-naks", { rotation: "-=360", duration: 120 });
            loop(".md-orbit", { rotation: "+=360", duration: 30 });
            loop(".md-lord", { rotation: "-=360", duration: 30 }); // the planet's glyph stays upright
        }, 2.6);
        g.to(".md-glyph", { y: -10, duration: 3.2, yoyo: true, repeat: -1, ease: "sine.inOut" });
        g.fromTo(".md-glyph", { backgroundPosition: "0% 50%" }, { backgroundPosition: "200% 50%", duration: 6, repeat: -1, ease: "none" }); // a sheen runs across the gold
        g.to(mArc, { opacity: .45, duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2.5 });
    }

    // the liquid runs on GSAP's ticker; it rests while the hero is off screen or the tab is hidden
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(hero);
    if (draw) g.ticker.add((time) => { fluid.t = time; if (visible && !document.hidden) draw(); });

    // ─── Touch ──────────────────────────────────────────────────────────────────────────
    const tilt = hero.querySelector(".orb-tilt");
    const noop = () => {}; // pages with only the liquid sky have nothing to tilt
    const rx = tilt ? g.quickTo(tilt, "rotationX", { duration: 1.1, ease: "power3" }) : noop, ry = tilt ? g.quickTo(tilt, "rotationY", { duration: 1.1, ease: "power3" }) : noop;
    const fx = g.quickTo(fluid, "mx", { duration: .9, ease: "power3" }), fy = g.quickTo(fluid, "my", { duration: .9, ease: "power3" });
    const glyphs = [...hero.querySelectorAll(".orb-glyphs span")];
    const grow = glyphs.map(s => g.quickTo(s, "scale", { duration: .5, ease: "power3" }));
    let rect = hero.getBoundingClientRect();
    hero.addEventListener("pointerenter", () => { rect = hero.getBoundingClientRect(); g.to(fluid, { inf: 1, duration: 1.2, ease: "power2.out", overwrite: true }); });
    hero.addEventListener("pointermove", (e) => {
        const x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height;
        fx(x); fy(1 - y);
        if (!finePointer) return;
        ry((x - .5) * 22); rx((.5 - y) * 18);
        // signs near the pointer swell, like a lens passing over the wheel
        glyphs.forEach((s, i) => {
            const b = s.getBoundingClientRect();
            const dist = Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2));
            grow[i](1 + .7 * Math.max(0, 1 - dist / 140));
        });
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
        rx(0); ry(0); grow.forEach(f => f(1));
        g.to(fluid, { inf: 0, duration: 1.6, ease: "power2.out", overwrite: true });
    });
    // a tap or click sends a ripple through the liquid
    hero.addEventListener("pointerdown", (e) => {
        rect = hero.getBoundingClientRect();
        const r = { x: (e.clientX - rect.left) / rect.width, y: 1 - (e.clientY - rect.top) / rect.height, t: fluid.t, w: 1 };
        fluid.ripples = [r, ...fluid.ripples].slice(0, 4);
        if (tilt) g.fromTo(tilt, { scale: .97 }, { scale: 1, duration: 1.2, ease: "elastic.out(1, .4)" });
    });

    // magnetic buttons: they lean toward the pointer, and spring back
    if (finePointer) hero.querySelectorAll(".pc-jump a").forEach(a => {
        const mx = g.quickTo(a, "x", { duration: .5, ease: "power3" }), my = g.quickTo(a, "y", { duration: .5, ease: "power3" });
        a.addEventListener("pointermove", (e) => { const b = a.getBoundingClientRect(); mx((e.clientX - b.left - b.width / 2) * .35); my((e.clientY - b.top - b.height / 2) * .45); });
        a.addEventListener("pointerleave", () => { g.to(a, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, .35)", overwrite: true }); });
    });
})();
