// Portafolio CodeFix: animaciones y armador de mensaje. Si algo falla, el contenido se sigue viendo.

// OFERTA: cambia false por true SOLO cuando el cupón PRIMERACOMPRA ya funcione en las cinco apps.
const OFERTA_ACTIVA = false;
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
  // Los botones "Lo quiero" marcan su servicio antes de bajar al formulario.
  document.addEventListener('click', (e) => { const p = e.target.closest('[data-pide]'); if (!p) return; $$('[name=necesita]', f).forEach((i) => { i.checked = i.value === p.dataset.pide; }); armar(); });
  f.addEventListener('change', armar); f.addEventListener('submit', (e) => e.preventDefault()); armar();
}

/* 1b. Oferta: mostrar y copiar el código */
if (OFERTA_ACTIVA) {
  $$('[data-oferta]').forEach((e) => { e.hidden = false; });
  const b = $('#copiar'), cod = $('#codigo'); let id = 0;
  b.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(cod.textContent); } catch { getSelection().selectAllChildren(cod); try { ok = document.execCommand('copy'); } catch { ok = false; } }
    b.textContent = ok ? 'Código copiado' : 'Mantén apretado el código para copiarlo'; $('#copiado').textContent = b.textContent;
    clearTimeout(id); id = setTimeout(() => { b.textContent = 'Copiar código'; }, 2600);
  });
}

/* 1c. Tarjetas que giran: el lado oculto no recibe foco */
document.documentElement.classList.add('js');
$$('.volteo').forEach((t) => { const [fr, ds] = $$('.cara', t), b = $('.gira', fr), v = $('.volver', ds); ds.inert = true;
  const gira = (si) => { t.classList.toggle('vuelta', si); fr.inert = si; ds.inert = !si; b.setAttribute('aria-expanded', si); (si ? $('.boton', ds) : b).focus({ preventScroll: true }); };
  b.addEventListener('click', () => gira(true)); v.addEventListener('click', () => gira(false)); });

/* 1d. Galería: filtros y visor */
{
  const ps = $$('.pieza'), fl = $$('.filtros button'), visor = $('#visor'), cuerpo = $('.modal-body', visor); let abre = null;
  fl.forEach((b) => b.addEventListener('click', () => {
    fl.forEach((x) => x.setAttribute('aria-pressed', x === b));
    ps.forEach((p) => { p.hidden = b.dataset.ver !== 'todo' && p.dataset.tipo !== b.dataset.ver; if (!p.hidden && !quieto) p.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' }); });
    window.ScrollTrigger?.refresh();
  }));
  ps.forEach((p) => p.addEventListener('click', (e) => {
    if (!window.bootstrap) return; e.preventDefault(); abre = p;
    const im = $('img', p), m = document.createElement(p.dataset.tipo === 'reel' ? 'video' : 'img');
    if (m.tagName === 'VIDEO') { m.controls = m.autoplay = m.playsInline = true; m.poster = im.src; } else m.alt = im.alt;
    m.src = p.href; m.style.aspectRatio = getComputedStyle(p).getPropertyValue('--r'); cuerpo.replaceChildren(m); $('#visor-t').textContent = im.alt; bootstrap.Modal.getOrCreateInstance(visor).show();
  }));
  visor.addEventListener('hide.bs.modal', () => $('video', cuerpo)?.pause());
  visor.addEventListener('hidden.bs.modal', () => { cuerpo.replaceChildren(); abre?.focus({ preventScroll: true }); });
}
for (const s of ['shown.bs.collapse', 'hidden.bs.collapse', 'shown.bs.tab']) document.addEventListener(s, (e) => { if (!e.target.closest('.navbar')) window.ScrollTrigger?.refresh(); });

/* 2. Menú: se cierra al elegir y baja suave */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('.ruta')) return;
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

/* 3. Cosmos: nebulosa, estrellas y planetas (js/cosmos.js) */
if (window.Cosmos) {
  Cosmos.nebulosa($('#nebulosa')); Cosmos.estrellas($('#estrellas'));
  $$('.planeta').forEach((c, i) => {
    const pinta = Cosmos.planeta(c); if (!pinta) return;
    let giro = i * 1.3, antes = 0, lentos = 0, hecho = false;
    const una = () => { if (!hecho) { hecho = true; pinta(giro); } };
    if (quieto) { new IntersectionObserver(([x], o) => { if (x.isIntersecting) { una(); o.disconnect(); } }, { rootMargin: '300px' }).observe(c); return; }
    new IntersectionObserver(([x], o) => { if (x.isIntersecting) { una(); o.disconnect(); } }, { rootMargin: '300px' }).observe(c);
    // Si el teléfono no alcanza a dibujar fluido, el planeta se queda quieto.
    bucle(c, (t) => { const dt = t - antes; if (dt < 40 || lentos > 12) return; if (dt < 400) lentos = dt > 85 ? lentos + 1 : Math.max(0, lentos - 1); antes = t; giro += Math.min(dt, 100) * .00011; pinta(giro); });
  });
}

/* 4. Celulares en órbita alrededor del planeta: giran solos y se arrastran */
{
  const aro = $('.aro'), fs = $$('figure', aro), n = fs.length; let g = .3, v = 0, x0 = null, ult = 0;
  const pone = () => { const R = aro.clientWidth < 460 ? 205 : Math.min(330, aro.clientWidth * .52);
    fs.forEach((f, i) => { const a = (i / n) * 2 * Math.PI + g, z = Math.cos(a), k = 1150 / (1150 + (1 - z) * R * 1.75);
      f.style.transform = `translate3d(${(Math.sin(a) * R * 1.25 * k).toFixed(1)}px,${((1 - z) * -34 + Math.sin(a) * -46 * k).toFixed(1)}px,0) scale(${k.toFixed(3)}) perspective(900px) rotateY(${(Math.sin(a) * 34).toFixed(1)}deg)`;
      f.style.opacity = 1; f.style.setProperty('--sombra', ((1 - z) * .36).toFixed(2)); f.style.zIndex = Math.round(z * 90) + 100 + (z > 0 ? 1 : -1); }); };
  pone(); addEventListener('resize', pone);
  aro.addEventListener('pointerdown', (e) => { x0 = e.clientX; v = 0; aro.setPointerCapture(e.pointerId); });
  aro.addEventListener('pointermove', (e) => { if (x0 === null) return; v = (e.clientX - x0) * .006; g += v; x0 = e.clientX; if (quieto) pone(); });
  for (const s of ['pointerup', 'pointercancel']) aro.addEventListener(s, () => { x0 = null; });
  if (!quieto) bucle(aro, (t) => { const dt = Math.min(50, t - ult); ult = t; if (x0 === null) { v *= .94; g += v - dt * .00022; } pone(); });
}

/* 5. Barra y botón fijo */
{
  const nav = $('.navbar'), fijo = $('.fijo'); let fin = false, ini = true, ap = false;
  const ver = () => { nav.classList.toggle('baja', !ini); fijo.classList.toggle('sale', !ini && !fin && !ap); };
  new IntersectionObserver(([x]) => { ini = x.isIntersecting; ver(); }).observe($('.portada'));
  new IntersectionObserver(([x]) => { ap = x.isIntersecting; ver(); }, { rootMargin: '-40% 0px -40%' }).observe($('#apps'));
  // Desde el contacto hacia abajo, el botón ya no hace falta.
  new IntersectionObserver(([x]) => { fin = x.isIntersecting || x.boundingClientRect.top < 0; ver(); }).observe($('#contacto'));
}

/* 5b. Viaje entre apps: los planetas chicos llevan a cada app */
const apps = $$('.app'), rutas = $$('.ruta a'), riel = $('.riel');
const marca = (i) => rutas.forEach((r, k) => { const si = k === i; if (si === r.classList.contains('aqui')) return; r.classList.toggle('aqui', si); si ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current');
  if (si) { const p = r.parentElement; p.scrollTo({ left: r.offsetLeft - p.clientWidth / 2 + r.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); } });
let irApp = (i) => riel.scrollTo({ left: apps[i].offsetLeft - (riel.clientWidth - apps[i].offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' });
rutas.forEach((r, i) => r.addEventListener('click', (e) => { e.preventDefault(); irApp(i); }));
{ let espera = 0; riel.addEventListener('scroll', () => { if (espera) return; espera = requestAnimationFrame(() => { espera = 0; const m = riel.scrollLeft + riel.clientWidth / 2; let c = 0, d = 1e9; apps.forEach((a, i) => { const k = Math.abs(a.offsetLeft + a.offsetWidth / 2 - m); if (k < d) { d = k; c = i; } }); marca(c); }); }, { passive: true }); }
marca(0);

/* 5c. Chispas al tocar un botón */
if (!quieto && Element.prototype.animate) document.addEventListener('click', (e) => {
  if (!e.target.closest('.boton') || !e.clientX) return;
  for (let i = 0; i < 12; i++) { const s = document.createElement('i'), a = i / 12 * 6.283 + Math.random() * .4, d = 46 + Math.random() * 60; s.className = 'chispa'; s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; if (i % 3 === 0) s.style.background = '#ff6b3d';
    document.body.append(s); s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.1)`, opacity: 0 }], { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => s.remove(); }
});

/* 6. Animaciones con GSAP */
if (!quieto && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.from('.linea>span', { yPercent: 110, duration: 1, stagger: .1, ease: 'power4.out' });
  gsap.from('.entra', { y: 26, opacity: 0, duration: .8, delay: .35, stagger: .1, ease: 'power3.out' });
  gsap.from('.aro', { opacity: 0, duration: 1.2, delay: .1, ease: 'power2.out' });
  gsap.to('#avance', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
  $$('.sube').forEach((e) => gsap.from(e, { y: 46, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 88%', once: true } }));
  gsap.fromTo('.camino', { '--l': 0 }, { '--l': 1, ease: 'none', scrollTrigger: { trigger: '.camino', start: 'top 80%', end: 'bottom 55%', scrub: .4 } });
  const mm = gsap.matchMedia();
  gsap.timeline({ scrollTrigger: { trigger: '.escena', start: 'top 95%', end: 'top 20%', scrub: .5 } })
    .from('.ventana', { rotateX: 48, scale: .84, ease: 'none' }).from('.movil', { yPercent: 55, rotate: 9, ease: 'none' }, 0);
  gsap.to('#nebulosa', { yPercent: -7, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
  gsap.to('#nebulosa', { opacity: .5, ease: 'none', scrollTrigger: { trigger: '#web', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.to('.aro', { scale: 1.12, yPercent: 14, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.contacto', { y: 110, ease: 'none', scrollTrigger: { trigger: '.contacto', start: 'top bottom', end: 'top 45%', scrub: .4 } });
  // Computador alto y ancho: la sección se fija y se viaja de lado de un planeta al siguiente.
  mm.add('(min-width: 992px) and (min-height: 620px)', () => {
    const cont = $('#apps .container-xl'), n = apps.length, caja = () => cont.clientWidth - parseFloat(getComputedStyle(cont).paddingLeft) * 2, paso = () => document.documentElement.clientWidth, base = () => paso() * (n - 1);
    const ancho = () => { riel.style.setProperty('--ancho', caja() + 'px'); riel.style.setProperty('--hueco', paso() - caja() + 'px'); };  ancho(); riel.classList.add('viaja'); ScrollTrigger.addEventListener('refreshInit', ancho);
    const viaje = gsap.to(riel, { x: () => -base(), ease: 'none', scrollTrigger: { trigger: '#apps', start: 'top top', end: () => '+=' + base() * .55, pin: true, scrub: .7, invalidateOnRefresh: true, anticipatePin: 1,
      snap: { snapTo: 1 / (n - 1), duration: { min: .2, max: .6 }, delay: .12, directional: false, ease: 'power2.inOut' }, onUpdate: (s) => marca(Math.round(s.progress * (n - 1))) } });
    apps.forEach((a, i) => { if (!i) return; gsap.from($('.pantalla,.icono', a), { y: 90, rotate: 12, ease: 'none', scrollTrigger: { trigger: a, containerAnimation: viaje, start: 'left 100%', end: 'left 12%', scrub: true } });
      gsap.from($('.planeta', a), { scale: .45, ease: 'none', scrollTrigger: { trigger: a, containerAnimation: viaje, start: 'left 100%', end: 'left 12%', scrub: true } }); });
    const antes = irApp; irApp = (i) => { const s = viaje.scrollTrigger; scrollTo({ top: s.start + (s.end - s.start) * i / (n - 1), behavior: 'smooth' }); };
    // Con el teclado: al llegar a un botón, la app se pone a la vista.
    const foco = (e) => { const i = apps.indexOf(e.target.closest('.app')); if (i >= 0 && e.target.matches(':focus-visible')) { riel.parentElement.scrollLeft = 0; $('#apps').scrollLeft = 0; irApp(i); } };
    riel.addEventListener('focusin', foco);
    return () => { irApp = antes; riel.classList.remove('viaja'); riel.removeEventListener('focusin', foco); ScrollTrigger.removeEventListener('refreshInit', ancho); };
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* 7. Piezas inclinadas y botones imantados, solo con mouse */
if (raton && !quieto && window.gsap) {
  $$('.pieza').forEach((p) => { const rx = gsap.quickTo(p, 'rotationX', { duration: .5 }), ry = gsap.quickTo(p, 'rotationY', { duration: .5 }); gsap.set(p, { transformPerspective: 900 });
    p.addEventListener('pointermove', (e) => { const r = p.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 12); rx(((e.clientY - r.top) / r.height - .5) * -12); });
    p.addEventListener('pointerleave', () => { rx(0); ry(0); }); });
  $$('.iman').forEach((b) => { const x = gsap.quickTo(b, 'x', { duration: .4 }), y = gsap.quickTo(b, 'y', { duration: .4 });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .22); y((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', () => { x(0); y(0); }); });
}
}
