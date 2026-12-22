// Portafolio CodeFix: animaciones y armador de mensaje. Si algo falla, el contenido se sigue viendo.
{
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raton = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* 1. Contacto: arma el mensaje de WhatsApp */
{
  const f = $('#pedido'), salida = $('#texto'), boton = $('#enviar');
  const armar = () => {
    const rubro = f.elements.rubro.value, necesita = $$('[name=necesita]:checked', f).map((i) => i.value);
    const lista = new Intl.ListFormat('es', { type: 'conjunction' }).format(necesita);
    const t = `Hola Josué, vi tu portafolio. Tengo ${rubro}` + (lista ? ` y me interesa ${lista}.` : '.') + ' ¿Conversamos?';
    salida.textContent = t; boton.href = 'https://wa.me/56950868263?text=' + encodeURIComponent(t);
  };
  f.addEventListener('change', armar); f.addEventListener('submit', (e) => e.preventDefault()); armar();
}

/* 2. Menú: se cierra al elegir y baja suave */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const d = $(a.getAttribute('href')); if (!d) return;
  e.preventDefault();
  const m = $('#menu'); if (m.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(m).hide();
  scrollTo({ top: d.getBoundingClientRect().top + scrollY - (d.id === 'inicio' ? 0 : 56), behavior: quieto ? 'auto' : 'smooth' });
  history.replaceState(null, '', a.getAttribute('href'));
});

/* Dibuja solo cuando se ve en pantalla y la pestaña está activa */
const bucle = (el, paso) => {
  let ve = false, id = 0;
  const tic = (t) => { id = requestAnimationFrame(tic); paso(t); };
  const rev = () => { cancelAnimationFrame(id); id = 0; if (ve && !document.hidden) id = requestAnimationFrame(tic); };
  new IntersectionObserver(([x]) => { ve = x.isIntersecting; rev(); }).observe(el);
  document.addEventListener('visibilitychange', rev);
};

/* 3. Fondo WebGL: cintas de luz a baja resolución y 30 cuadros por segundo */
{
  const c = $('#fondo'), gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (gl) {
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r,m;uniform float t;
    void main(){vec2 u=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);u+=m*.12;vec3 c=vec3(.022,.035,.042);
      for(int i=0;i<5;i++){float k=float(i);
        float y=sin(u.x*(.75+k*.17)+t*(.22+k*.05)+k*1.35)*(.42+k*.07)+sin(u.x*2.1-t*.31+k)*.09;
        float d=abs(u.y-y+.15);float g=.011/(d+.012)+.05/(d*3.+.35);
        vec3 h=mix(vec3(.12,.85,.72),vec3(1.,.36,.16),smoothstep(.55,1.,sin(k*1.9+u.x*.7+t*.12)*.5+.5));
        c+=h*g*(.4-k*.034);}
      c*=1.-.35*dot(u*.45,u*.45);gl_FragColor=vec4(c,1.);}`;
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const U = (n) => gl.getUniformLocation(pr, n), ur = U('r'), ut = U('t'), um = U('m');
      let mx = 0, my = 0, x = 0, y = 0, antes = 0;
      const medir = () => { const e = Math.min(.6, 900 / c.clientWidth); c.width = c.clientWidth * e; c.height = c.clientHeight * e; gl.viewport(0, 0, c.width, c.height); };
      const pinta = (t) => { x += (mx - x) * .06; y += (my - y) * .06; gl.uniform2f(ur, c.width, c.height); gl.uniform2f(um, x, y); gl.uniform1f(ut, t / 1000 + 8); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      medir(); pinta(0); new ResizeObserver(() => { medir(); pinta(antes); }).observe(c);
      if (raton) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
      if (!quieto) bucle(c, (t) => { if (t - antes < 32) return; antes = t; pinta(t); });
    }
  }
}

/* 4. Aro 3D de celulares: gira solo y se arrastra */
{
  const aro = $('.aro'), fs = $$('figure', aro), n = fs.length; let g = .3, v = 0, x0 = null, ult = 0;
  const pone = () => { const R = aro.clientWidth < 460 ? 190 : 290;
    fs.forEach((f, i) => { const a = (i / n) * 2 * Math.PI + g, z = Math.cos(a);
      f.style.transform = `translate3d(${(Math.sin(a) * R).toFixed(1)}px,${((1 - z) * -14).toFixed(1)}px,${((z - 1) * R).toFixed(1)}px) rotateY(${(Math.sin(a) * 38).toFixed(1)}deg)`;
      f.style.opacity = Math.max(0, Math.min(1, (z + .55) * 1.5)).toFixed(2); f.style.zIndex = Math.round(z * 100) + 100; }); };
  pone(); addEventListener('resize', pone);
  aro.addEventListener('pointerdown', (e) => { x0 = e.clientX; v = 0; aro.setPointerCapture(e.pointerId); });
  aro.addEventListener('pointermove', (e) => { if (x0 === null) return; v = (e.clientX - x0) * .006; g += v; x0 = e.clientX; if (quieto) pone(); });
  for (const s of ['pointerup', 'pointercancel']) aro.addEventListener(s, () => { x0 = null; });
  if (!quieto) bucle(aro, (t) => { const dt = Math.min(50, t - ult); ult = t; if (x0 === null) { v *= .94; g += v - dt * .00028; } pone(); });
}

/* 5. Barra y botón fijo */
{
  const nav = $('.navbar'), fijo = $('.fijo'); let fin = false, ini = true;
  const ver = () => { nav.classList.toggle('baja', !ini); fijo.classList.toggle('sale', !ini && !fin); };
  new IntersectionObserver(([x]) => { ini = x.isIntersecting; ver(); }).observe($('.portada'));
  new IntersectionObserver(([x]) => { fin = x.isIntersecting; ver(); }).observe($('#contacto'));
}

/* 6. Animaciones con GSAP */
if (!quieto && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.from('.linea>span', { yPercent: 110, duration: 1, stagger: .1, ease: 'power4.out' });
  gsap.from('.entra', { y: 26, opacity: 0, duration: .8, delay: .35, stagger: .1, ease: 'power3.out' });
  gsap.from('.aro', { scale: .8, opacity: 0, duration: 1.2, delay: .1, ease: 'expo.out' });
  gsap.to('#avance', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
  $$('.sube').forEach((e) => gsap.from(e, { y: 46, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 88%', once: true } }));
  const mm = gsap.matchMedia();
  gsap.timeline({ scrollTrigger: { trigger: '.escena', start: 'top 95%', end: 'top 20%', scrub: .5 } })
    .from('.ventana', { rotateX: 48, scale: .84, ease: 'none' }).from('.movil', { yPercent: 55, rotate: 9, ease: 'none' }, 0);
  mm.add('(min-width: 992px)', () => {
    const riel = $('.riel');
    const base = () => Math.max(0, riel.scrollWidth - $('#apps .container-xl').clientWidth + 40);
    const viaje = gsap.to(riel, { x: () => -base(), ease: 'none', scrollTrigger: { trigger: '#apps', start: 'top top', end: () => '+=' + base(), pin: true, scrub: .6, invalidateOnRefresh: true } });
    $$('.app').forEach((a) => gsap.from($('.pantalla,.icono', a), { y: 60, rotate: 5, ease: 'none', scrollTrigger: { trigger: a, containerAnimation: viaje, start: 'left 100%', end: 'left 45%', scrub: true } }));
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* 7. Afiche inclinado y botones imantados, solo con mouse */
if (raton && !quieto && window.gsap) {
  const p = $('.poster'), rx = gsap.quickTo(p, 'rotationX', { duration: .5 }), ry = gsap.quickTo(p, 'rotationY', { duration: .5 });
  gsap.set(p, { transformPerspective: 900 });
  p.addEventListener('pointermove', (e) => { const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    ry(x * 20); rx(-y * 20); p.style.setProperty('--gx', x * 50 + '%'); p.style.setProperty('--gy', y * 50 + '%'); });
  p.addEventListener('pointerleave', () => { rx(0); ry(0); });
  $$('.iman').forEach((b) => { const x = gsap.quickTo(b, 'x', { duration: .4 }), y = gsap.quickTo(b, 'y', { duration: .4 });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .22); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { x(0); y(0); }); });
}
}
