/* Der Mond — WebGL 2, Kugel in Parallelprojektion, beleuchtet aus echter Karte und echtem Relief.
   Karte: USGS/Clementine (gemeinfrei), Relief: Stellarium; aufbereitet mit werkzeug/mond-karte.py (siehe README).
   Sterne: Yale Bright Star Catalogue (9096 Sterne, Lage, Helligkeit und Farbe echt).
   Schatten: Von jedem Punkt läuft ein Strahl Richtung Sonne über das Höhenfeld; so liegen Krater an der Lichtgrenze im Schatten. */
'use strict';
const MOND_VS = `#version 300 es
in vec2 p; uniform vec4 uBox; uniform vec2 uRes; out vec2 px;
void main(){ vec2 q = mix(uBox.xy, uBox.zw, p); px = q; gl_Position = vec4(q.x / uRes.x * 2. - 1., 1. - q.y / uRes.y * 2., 0., 1.); }`;
const MOND_FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 px; out vec4 o;
uniform vec2 uC; uniform float uR; uniform vec3 uSun; uniform mat3 uRot; uniform float uExp, uEarth, uGold, uRel, uAlpha, uSoft, uKontrast;
uniform vec3 uTint; uniform vec2 uH; uniform float uRand;
uniform sampler2D tC, tN, tH;
const float PI = 3.14159265;
vec2 uvOf(vec2 ll){ return vec2(0.5 + ll.x / (2. * uRand), 0.5 - ll.y / PI); }
float hoehe(vec2 uv){
  vec2 s = vec2(textureSize(tH, 0)), q = uv * s - 0.5, f = fract(q); ivec2 i = ivec2(floor(q));
  #define HP(a,b) dot(texelFetch(tH, clamp(i + ivec2(a,b), ivec2(0), ivec2(s) - 1), 0).rg, vec2(255. * 256., 255.) / 65535.)
  return mix(mix(HP(0,0), HP(1,0), f.x), mix(HP(0,1), HP(1,1), f.x), f.y) * (uH.y - uH.x) + uH.x;
}
/* Schneller, für die Mehrfachabtastung: nächster Höhenpunkt statt Interpolation (die Mittelung glättet) */
float hoeheN(vec2 uv){ vec2 s = vec2(textureSize(tH, 0)); return dot(texelFetch(tH, clamp(ivec2(floor(uv * s)), ivec2(0), ivec2(s) - 1), 0).rg, vec2(255. * 256., 255.) / 65535.) * (uH.y - uH.x) + uH.x; }
vec4 punkt(vec2 px, float weich, int ns){
  vec2 d = vec2(px.x - uC.x, uC.y - px.y) / uR; float r2 = dot(d, d), r = sqrt(r2);
  float aa = weich / uR; float cov = 1. - smoothstep(1. - aa, 1. + aa, r);
  if (cov <= 0.) return vec4(0.);
  float rr = min(r2, 0.99999); vec3 v = vec3(d * (r > 0.99999 ? 0.99999 / r : 1.), sqrt(1. - rr));
  vec3 b = uRot * v, L = uRot * uSun;
  float lat = asin(clamp(b.y, -1., 1.)), lon = atan(b.x, b.z), cl = max(cos(lat), 0.12);
  vec2 ll = vec2(lon, lat), uv = uvOf(ll);
  /* Ableitungen von Hand: Mip-Stufe nach der Neigung der Fläche zum Blick */
  float lod = log2(max(1., (float(textureSize(tN, 0).x) / (2. * uRand)) / uR / max(v.z, 0.12)));
  vec3 rel = textureLod(tN, uv, lod).rgb; vec2 sl = (rel.xy * 2. - 1.) * uRel;
  vec3 up = b, E = normalize(cross(vec3(0,1,0), b)), N = cross(b, E);
  vec3 n = normalize(up - E * sl.x * 2. * 0.5 - N * sl.y * 2. * 0.5);
  float se = dot(up, L), mu0 = max(dot(n, L), 0.), mu = max(dot(n, uRot * vec3(0,0,1)), 0.06);
  /* Schlagschatten: Horizonthöhe Richtung Sonne */
  float sh = 1., voll = smoothstep(0.35, 0.86, uSun.z); /* Vollmond: Die Schatten liegen hinter den Kratern, von hier aus unsichtbar */
  if (se <= -0.075) sh = 0.;
  else if (se < 0.42 && voll < 1.) {
    vec3 t = L - up * se; float tl = length(t); t /= max(tl, 1e-4); float ce = max(sqrt(1. - se * se), 1e-3), te = se / ce;
    vec2 az = vec2(dot(t, E), dot(t, N)); float h0 = hoehe(uv) * uRel, T = -1.;
    float jit = fract(sin(dot(px, vec2(12.9898, 78.233))) * 43758.5453);
    for (int i = 0; i < ns; i++) {
      float k = (float(i) + 0.35 + 0.5 * jit) / float(ns), dl = 0.0011 + 0.125 * k * k;
      vec2 l2 = ll + vec2(az.x / cl, az.y) * dl;
      T = max(T, ((ns < 30 ? hoeheN(uvOf(l2)) : hoehe(uvOf(l2))) * uRel - h0) / dl - dl * 0.5);
    }
    float so = uSoft + 0.016 * smoothstep(0.30, 0.04, v.z); /* flach gesehen: Schattenkanten kleiner als ein Pixel weich nehmen */
    sh = mix(smoothstep(T - so, T + so, te), 1., voll);
  }
  vec3 c = textureLod(tC, uv, max(lod - 1., 0.)).rgb; float lum = dot(c, vec3(.3, .59, .11));
  float alb = pow(clamp(lum / 0.72, 0., 1.4), uKontrast) * 0.92; vec3 hue = c / max(lum, 1e-3);
  /* Mondboden: Lommel-Seeliger mit etwas Lambert — kaum Randabdunklung, wie in Wirklichkeit */
  float br = mix(mu0, 2. * mu0 / (mu0 + mu) * 0.72, 0.62) * sh;
  vec3 col = alb * hue * br * uTint * uExp;
  /* Gold (2017): die beleuchtete Fläche wird zu Metall — die Karte bleibt sichtbar. Farbe aus einer Rampe, damit die Lichter warm bleiben
     (sonst laufen Rot und Grün beide voll und das Gold kippt ins Zitronengelbe) */
  vec3 gd = vec3(0.);
  if (uGold > 0.) {
    vec3 hv = normalize(L + uRot * vec3(0,0,1)); float hn = max(dot(n, hv), 0.), sp = (pow(hn, 30.) + 0.45 * pow(hn, 7.)) * sh * smoothstep(-.02, .25, se);
    float e = 1. - exp(-(0.42 + 0.95 * alb) * br * uExp * 2.1);
    gd = e < 0.45 ? mix(vec3(0.), vec3(.58, .35, .09), e / 0.45) : mix(vec3(.58, .35, .09), vec3(1., .80, .40), (e - 0.45) / 0.55);
    gd += (vec3(1., .94, .74) - gd) * clamp(sp * 0.72 * uExp, 0., 0.92);
  }
  /* Erdschein auf der Nachtseite */
  col += alb * hue * vec3(0.55, 0.74, 1.0) * uEarth * (0.35 + 0.65 * v.z);
  col = 1. - exp(-col * 1.55);
  if (uGold > 0.) col = mix(col, max(gd, (1. - exp(-alb * hue * vec3(0.55, 0.74, 1.0) * uEarth * (0.35 + 0.65 * v.z) * 1.55))), uGold);
  return vec4(pow(col, vec3(1. / 1.12)), 1.) * cov * uAlpha;
}
/* Mehrfach abtasten, wo es sonst flimmert: je flacher der beleuchtete Rand gesehen wird, desto öfter (3×, 6×, 12×) */
void main(){
  vec2 d = vec2(px.x - uC.x, uC.y - px.y) / uR; float r2 = dot(d, d), g = 1.5 / uR; if (r2 > (1. + g) * (1. + g)) discard;
  float z = sqrt(max(1. - r2, 0.)), se = dot(vec3(d, z), uSun); int n = 1;
  if (se > -0.09) n = z < 0.16 ? 12 : z < 0.30 ? 6 : z < 0.46 && se < 0.30 ? 3 : 1;
  if (n == 1) { o = punkt(px, 1., 30); if (o.a <= 0.) discard; return; }
  vec4 s = vec4(0.); for (int i = 0; i < n; i++) s += punkt(px + fract(vec2(0.5) + float(i) * vec2(0.7548776662, 0.5698402910)) - 0.5, 0.6, n > 6 ? 10 : n > 3 ? 13 : 18);
  if (s.a <= 0.) discard; o = s / float(n);
}`;
const STERN_VS = `#version 300 es
in vec3 a; in float m; in vec3 c; uniform mat3 uCam; uniform float uZoom, uPx, uLim; uniform vec2 uRes; out vec4 vC;
void main(){ vec3 v = uCam * normalize(a); float mag = m * 255. / 255. * (7.96 + 1.46) - 1.46;
  float f = pow(10., -0.4 * (mag - uLim)); vC = vec4(c, clamp(f, 0., 6.));
  gl_Position = v.z > 0.02 ? vec4(v.xy / v.z * uZoom / vec2(uRes.x / uRes.y, 1.), 0., 1.) : vec4(9., 9., 9., 1.);
  gl_PointSize = uPx * (2.6 + 2.2 * smoothstep(1., 6., f) + 5. * smoothstep(5., 30., f)); }`;
const STERN_FS = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; uniform float uA;
void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r2 = dot(q, q), g = exp(-r2 * 5.5) + 0.10 * exp(-r2 * 1.6) * step(1.2, vC.a); vec3 k = mix(vec3(1.), vC.rgb / max(max(vC.r, max(vC.g, vC.b)), .01), 0.75) * g * min(vC.a, 2.2) * uA; o = vec4(k, max(k.r, max(k.g, k.b))); }`;

class Mond {
  constructor(w, h) {
    this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.w = w; this.h = h;
    const gl = (this.gl = this.cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }));
    if (!gl) throw new Error('WebGL 2 fehlt');
    const prog = (vs, fs) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh);
      }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    };
    this.pm = prog(MOND_VS, MOND_FS); this.ps = prog(STERN_VS, STERN_FS);
    this.vq = gl.createVertexArray(); gl.bindVertexArray(this.vq); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(this.pm.p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  }
  async load(dir = 'assets/') {
    const gl = this.gl; const bmp = async (u) => createImageBitmap(await (await fetch(dir + u)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const M = await (await fetch(dir + 'mond-masse.json')).json(); this.M = M;
    const tex = (img, mip) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
      else { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
      return t;
    };
    const [c, n, h] = await Promise.all([bmp('mond-farbe.jpg'), bmp('mond-relief.png'), bmp('mond-hoehe.png')]);
    this.tC = tex(c, true); this.tN = tex(n, true); this.tH = tex(h, false);
    const st = await (await fetch(dir + 'sterne.bin')).arrayBuffer(); this.ns = st.byteLength / 10;
    this.vs = gl.createVertexArray(); gl.bindVertexArray(this.vs); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, st, gl.STATIC_DRAW);
    const at = (name, size, type, off) => { const l = gl.getAttribLocation(this.ps.p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type, true, 10, off); };
    at('a', 3, gl.SHORT, 0); at('m', 1, gl.UNSIGNED_BYTE, 6); at('c', 3, gl.UNSIGNED_BYTE, 7); gl.bindVertexArray(null);
  }
  clear() { const gl = this.gl; gl.viewport(0, 0, this.w, this.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
  /* Sterne: ra/dec = Blickrichtung (Grad), roll, zoom (1 = 90° hoch), a = Helligkeit */
  sterne(o = {}) {
    const gl = this.gl, { p, u } = this.ps, D = Math.PI / 180, ra = (o.ra ?? 60) * D, de = (o.dec ?? 18) * D, ro = (o.roll ?? 0) * D;
    const f = [Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)], r = [Math.sin(ra), -Math.cos(ra), 0], up = [-Math.sin(de) * Math.cos(ra), -Math.sin(de) * Math.sin(ra), Math.cos(de)];
    const c = Math.cos(ro), s = Math.sin(ro), R = r.map((x, i) => c * x + s * up[i]), U = up.map((x, i) => -s * r[i] + c * x);
    gl.useProgram(p); gl.uniformMatrix3fv(u.uCam, false, [R[0], U[0], f[0], R[1], U[1], f[1], R[2], U[2], f[2]]);
    gl.uniform1f(u.uZoom, o.zoom ?? 1.6); gl.uniform1f(u.uPx, (this.h / 1080) * (o.px ?? 1)); gl.uniform1f(u.uLim, o.lim ?? 4.6); gl.uniform2f(u.uRes, this.w, this.h); gl.uniform1f(u.uA, o.a ?? 1);
    gl.bindVertexArray(this.vs); gl.drawArrays(gl.POINTS, 0, this.ns); gl.bindVertexArray(null);
  }
  /* Mond: x, y, r in Pixeln. phase 0 = neu, 0,5 = Halbmond (rechts hell), 1 = voll, 1…2 abnehmend. tilt = Drehung der Lichtrichtung (Grad, + = gegen den Uhrzeiger).
     lon/lat = Mitte der sichtbaren Seite (Grad), roll = Drehung der Mondachse (Grad). */
  mond(o) {
    const gl = this.gl, { p, u } = this.pm, D = Math.PI / 180, ph = (o.phase ?? 0.5) * Math.PI, ti = (o.tilt ?? 0) * D;
    const sx = Math.sin(ph), sz = -Math.cos(ph), sun = [sx * Math.cos(ti), sx * Math.sin(ti), sz];
    const lo = (o.lon ?? 0) * D, la = (o.lat ?? 0) * D, ro = (o.roll ?? 0) * D;
    /* Blick → Körper: erst Rollen um z, dann Breite um x, dann Länge um y */
    const cr = Math.cos(ro), sr = Math.sin(ro), ca = Math.cos(la), sa = Math.sin(la), cl = Math.cos(lo), sl = Math.sin(lo);
    const A = [[cr, sr, 0], [-sr, cr, 0], [0, 0, 1]], B = [[1, 0, 0], [0, ca, sa], [0, -sa, ca]], C = [[cl, 0, sl], [0, 1, 0], [-sl, 0, cl]];
    const mul = (X, Y) => X.map((_, i) => Y[0].map((_, j) => X[i][0] * Y[0][j] + X[i][1] * Y[1][j] + X[i][2] * Y[2][j]));
    const R = mul(C, mul(B, A));
    gl.useProgram(p);
    gl.uniformMatrix3fv(u.uRot, false, [R[0][0], R[1][0], R[2][0], R[0][1], R[1][1], R[2][1], R[0][2], R[1][2], R[2][2]]);
    const x = o.x, y = o.y, r = o.r, m = 2;
    gl.uniform4f(u.uBox, Math.max(0, x - r - m), Math.max(0, y - r - m), Math.min(this.w, x + r + m), Math.min(this.h, y + r + m));
    gl.uniform2f(u.uRes, this.w, this.h); gl.uniform2f(u.uC, x, y); gl.uniform1f(u.uR, r); gl.uniform3f(u.uSun, ...sun);
    gl.uniform1f(u.uExp, o.exp ?? 1); gl.uniform1f(u.uEarth, o.erd ?? 0.02); gl.uniform1f(u.uGold, o.gold ?? 0); gl.uniform1f(u.uRel, o.rel ?? 1); gl.uniform1f(u.uAlpha, o.alpha ?? 1);
    gl.uniform1f(u.uSoft, o.soft ?? 0.012); gl.uniform1f(u.uKontrast, o.kontrast ?? 1.7); gl.uniform3f(u.uTint, ...(o.tint ?? [1, 0.985, 0.95])); gl.uniform2f(u.uH, this.M.lo, this.M.hi); gl.uniform1f(u.uRand, this.M.rand * D);
    [[this.tC, u.tC], [this.tN, u.tN], [this.tH, u.tH]].forEach(([t, l], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i); });
    gl.bindVertexArray(this.vq); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
  }
}
