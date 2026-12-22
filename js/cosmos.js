// Cosmos: nebulosa, estrellas y planetas con WebGL propio, sin librerías. Si el teléfono no puede, quedan los colores de styles.css.
window.Cosmos = (() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const modesto = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  const programa = (gl, vs, fs) => {
    const p = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
  };

  const PLANO = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const RUIDO = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<OCT;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;

  /* Un solo lienzo oculto pinta la nebulosa y todos los planetas; el resultado se copia a cada <canvas> */
  const taller = document.createElement('canvas');
  const gl = taller.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  let pPlaneta = null, pNebula = null;
  if (gl) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    pNebula = programa(gl, PLANO, '#define OCT 6\n' + RUIDO + `
    uniform vec2 r;
    void main(){vec2 u=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);vec3 q=vec3(u*.62,3.7);
      vec3 w=vec3(fbm(q),fbm(q+4.3),0.);float f=fbm(q+w*2.6),g=fbm(q*1.7+w*3.4+9.);
      float banda=exp(-pow((u.x*.55-u.y*.62+.12+(w.x-.5)*.9),2.)*1.7);
      vec3 c=vec3(.013,.021,.047);
      c+=vec3(.03,.13,.36)*pow(f,1.6)*1.1*(.35+banda);
      c+=vec3(.05,.56,.52)*pow(smoothstep(.42,.85,f),1.5)*banda*1.15;
      c+=vec3(1.,.33,.13)*pow(smoothstep(.5,.82,g),1.7)*banda*.95;
      c+=vec3(1.,.78,.6)*pow(smoothstep(.55,.85,f*g*2.),3.)*banda*.5;
      c*=1.-.62*smoothstep(.46,.74,fbm(q*2.6+w*2.+20.));
      c+=(h(vec3(gl_FragCoord.xy,1.))-.5)*.012;
      gl_FragColor=vec4(c,1.);}`);
    pPlaneta = programa(gl, PLANO, '#define OCT 4\n' + RUIDO + `
    uniform float r,t,tipo,aro;uniform vec3 a,b,e;
    vec2 rot(vec2 v,float k){float s=sin(k),c=cos(k);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
    vec4 anillo(vec2 u){vec2 q=rot(u,.36);q.y/=.24;float d=length(q);
      float m=smoothstep(1.32,1.38,d)*(1.-smoothstep(2.02,2.12,d));if(m<=0.)return vec4(0.);
      float k=n(vec3(d*26.,2.,3.))*.75+n(vec3(d*70.,5.,1.))*.35;k*=1.-.85*smoothstep(.035,.0,abs(d-1.76));
      vec3 c=mix(b,e,smoothstep(1.4,2.,d))*(.55+.6*k);float o=m*clamp(k,0.,1.)*.85;
      return vec4(c*o,o);}
    void main(){float ext=mix(1.22,2.2,aro);vec2 u=(gl_FragCoord.xy/r*2.-1.)*ext;float d=length(u),px=2.4*ext/r;
      vec3 L=normalize(vec3(-.62,.58,.55));vec4 col=vec4(0.);vec4 an=aro>.5?anillo(u):vec4(0.);bool frente=rot(u,.36).y<0.;
      if(!frente)col=an*.8;
      float lado=dot(normalize(u+1e-4),L.xy)*.5+.5;
      if(d>=1.-px){float g=exp(-(d-1.)*11.)*pow(lado,1.6)*.6*(1.-smoothstep(1.12,1.21,d));col=vec4(e*g,g*.6)+col*(1.-g*.6);}
      if(d<1.+px){float z=sqrt(max(0.,1.-d*d));vec3 N=vec3(u,z),q=N;q.xy=rot(q.xy,.36);q.xz=rot(q.xz,t);
        vec3 c;float D=max(dot(N,L),0.),luz=.025+1.18*pow(D,.85),brillo=0.;vec3 extra=vec3(0.);
        if(tipo<.5){float v=q.y*4.6+(fbm(q*vec3(1.6,5.,1.6))-.5)*2.6;c=mix(a,b,smoothstep(.12,.95,sin(v*2.1)*.5+.5));
          c*=.72+.6*fbm(q*vec3(4.,16.,4.));c=mix(c,e,smoothstep(.55,.72,fbm(q*vec3(2.2,4.4,2.2)+11.))*.85);}
        else if(tipo<1.5){float f=fbm(q*2.5),k=abs(fbm(q*5.+3.)-.47)*4.;c=mix(a,b,smoothstep(.32,.66,f));c*=.42+.75*smoothstep(0.,.55,k);
          c=mix(c,e,smoothstep(.62,.78,fbm(q*3.4+8.))*.7);}
        else if(tipo<2.5){float f=fbm(q*2.1+1.),m=smoothstep(.49,.53,f);c=mix(a*(.6+.8*f),mix(b,e,smoothstep(.6,.75,f)),m);
          brillo=(1.-m)*pow(max(dot(reflect(-L,N),vec3(0.,0.,1.)),0.),26.)*.8;
          float nu=smoothstep(.5,.72,fbm(q*vec3(2.6,4.4,2.6)+vec3(t*.35,0.,5.)));c=mix(c,vec3(1.),nu*.82);}
        else if(tipo<3.5){float f=fbm(q*2.4+2.),m=smoothstep(.42,.6,f);c=mix(a*.7,b,m)*(.7+.5*fbm(q*9.));
          float s=smoothstep(.61,.8,n(q*30.))*smoothstep(.42,.62,fbm(q*5.+6.));extra=e*s*m*1.7*(1.-smoothstep(.0,.45,D));extra+=e*m*.05;
          c=mix(c,e,s*m*.55);}
        else{vec3 k=abs(fract(q*vec3(3.,5.,3.))-.5);float s=smoothstep(.035,.0,min(k.y,min(k.x,k.z)));c=mix(a,b,fbm(floor(q*vec3(6.,10.,6.)))+.1);c*=1.-.6*s;
          extra=e*s*step(.5,n(floor(q*4.)+2.))*.75;}
        c=c*luz+extra+brillo;c+=e*pow(1.-z,2.6)*(D*1.5+.05);
        if(aro>.5){vec2 w=rot(u+L.xy*.42,.36);float sd=length(vec2(w.x,w.y/.24));c*=1.-.45*smoothstep(1.3,1.4,sd)*(1.-smoothstep(2.,2.1,sd))*step(0.,w.y)*step(u.y,.55);}
        float o=1.-smoothstep(1.-px,1.+px,d);col=vec4(c*o,o)+col*(1.-o);}
      if(frente)col=an+col*(1.-an.a);
      gl_FragColor=vec4(min(col.rgb,vec3(1.)),col.a);}`);
  }
  const lienzo = (w, h) => { if (taller.width !== w || taller.height !== h) { taller.width = w; taller.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };

  const nebulosa = (c) => {
    if (!pNebula) return;
    const pinta = () => {
      const vertical = innerHeight > innerWidth, w = vertical ? 340 : 760, h = Math.round(w * c.clientHeight / c.clientWidth);
      lienzo(w, h); gl.useProgram(pNebula.p); gl.uniform2f(pNebula.u('r'), w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      c.width = w; c.height = h; c.getContext('2d').drawImage(taller, 0, 0);
    };
    let ancho = innerWidth; pinta(); addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; pinta(); } });
  };

  /* Devuelve pinta(giro). El planeta gira mientras se ve; en teléfonos lentos queda quieto */
  const planeta = (c) => {
    if (!pPlaneta) return null;
    const [a, b, e] = c.dataset.colores.split(',').map(hex), tipo = +c.dataset.tipo, aro = +c.dataset.aro, x = c.getContext('2d');
    return (giro) => {
      const lado = Math.max(120, Math.min(modesto ? 420 : aro ? 860 : 620, Math.round(c.clientWidth * Math.min(devicePixelRatio, 1.5))));
      if (c.width !== lado) c.width = c.height = lado;
      lienzo(lado, lado); gl.useProgram(pPlaneta.p); const u = pPlaneta.u;
      gl.uniform1f(u('r'), lado); gl.uniform1f(u('t'), giro); gl.uniform1f(u('tipo'), tipo); gl.uniform1f(u('aro'), aro);
      gl.uniform3fv(u('a'), a); gl.uniform3fv(u('b'), b); gl.uniform3fv(u('e'), e); gl.drawArrays(gl.TRIANGLES, 0, 3);
      x.clearRect(0, 0, lado, lado); x.drawImage(taller, 0, 0); c.classList.add('listo');
    };
  };

  /* Estrellas en 3D: al bajar por la página se avanza entre ellas y se estiran */
  const estrellas = (c) => {
    const g = c.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' }); if (!g) return;
    const P = programa(g, `attribute vec4 p;attribute float lado;uniform vec2 r,m;uniform float viaje,cola,punto,dpr;varying vec4 v;
      void main(){float z=fract(p.z-viaje),zz=z+lado*(cola+.0015);vec2 q=(p.xy+m*(1.-z)*.05)/(zz*1.6+.06);q.x*=r.y/r.x;
        gl_Position=vec4(q,0.,1.);float br=smoothstep(1.,.75,z)*smoothstep(.0,.06,z);
        gl_PointSize=(1.5+p.w*p.w*2.4+(1.-z)*(1.-z)*(2.+p.w*4.5)+step(.975,p.w)*2.6)*dpr*punto;
        vec3 k=p.w>.86?vec3(1.,.72,.55):p.w>.6?vec3(.62,.95,1.):vec3(1.);v=vec4(k,br*(.5+.5*p.w)*(1.-lado));}`,
      `precision mediump float;varying vec4 v;uniform highp float punto;void main(){float o=v.a;if(punto>0.){float d=length(gl_PointCoord-.5)*2.;o*=smoothstep(1.,.15,d);}gl_FragColor=vec4(v.rgb*o,o);}`);
    if (!P) return;
    const N = modesto || innerWidth < 700 ? 520 : 1100, d = [];
    for (let i = 0; i < N; i++) { const s = [Math.random() * 3.4 - 1.7, Math.random() * 3.4 - 1.7, Math.random(), Math.random()]; d.push(...s, 0, ...s, 1); }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW);
    const l = g.getAttribLocation(P.p, 'lado'); g.enableVertexAttribArray(0); g.enableVertexAttribArray(l);
    g.useProgram(P.p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    const dpr = Math.min(devicePixelRatio, modesto ? 1 : 1.5);
    const medir = () => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; g.viewport(0, 0, c.width, c.height); };
    let viaje = 0, vel = 0, y0 = scrollY, antes = 0, mx = 0, my = 0, x = 0, y = 0, id = 0;
    const pinta = () => {
      g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(P.u('r'), c.width, c.height); g.uniform2f(P.u('m'), x, y); g.uniform1f(P.u('dpr'), dpr); g.uniform1f(P.u('viaje'), viaje); g.uniform1f(P.u('cola'), Math.min(.16, Math.abs(vel) * 6));
      if (Math.abs(vel) > .0012) { g.uniform1f(P.u('punto'), 0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 20, 0); g.vertexAttribPointer(l, 1, g.FLOAT, false, 20, 16); g.drawArrays(g.LINES, 0, N * 2); }
      g.uniform1f(P.u('punto'), 1); g.vertexAttribPointer(0, 4, g.FLOAT, false, 40, 0); g.vertexAttribPointer(l, 1, g.FLOAT, false, 40, 16); g.drawArrays(g.POINTS, 0, N);
    };
    medir(); pinta(); let w = innerWidth; new ResizeObserver(() => { if (innerWidth === w && c.height >= c.clientHeight * dpr - 2) return; w = innerWidth; medir(); pinta(); }).observe(c);
    if (quieto) return;
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
    const tic = (t) => {
      id = requestAnimationFrame(tic); const dt = t - antes; if (dt < (Math.abs(vel) > .0005 ? 14 : 31)) return; antes = t;
      const dy = scrollY - y0; y0 = scrollY; vel += (Math.max(-.022, Math.min(.022, dy * .00009)) - vel) * .16; viaje += vel + Math.min(dt, 60) * .0000065;
      if (viaje > 50 || viaje < -50) viaje = 0;
      x += (mx - x) * .05; y += (my - y) * .05; pinta();
    };
    const rev = () => { cancelAnimationFrame(id); if (!document.hidden) id = requestAnimationFrame(tic); };
    rev(); document.addEventListener('visibilitychange', rev);
  };
  return { nebulosa, planeta, estrellas, quieto, modesto };
})();
