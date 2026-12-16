/* 水月: the picture itself, one fragment shader. Textures are in media/art:
   moon.jpg (2 x 2 panels, NASA LOLA relief and Clementine reflectance), water.webp (slopes), cloud.jpg, paper.jpg, corona.jpg. */
window.LR_FS = `uniform vec2 uRes; uniform float uPx; uniform float uTime; uniform float uWl;
uniform vec3 uMoon; uniform float uPhase; uniform float uMoonA; uniform float uMoonH; uniform float uMask;
uniform sampler2D uCity; uniform vec4 uShore;   /* how far the two cities have come up, where each stands, how wide */
uniform sampler2D uCardT; uniform vec4 uCard; uniform float uInk; uniform vec2 uCut;   /* card: size, swing, lamp height, lamp light */
uniform vec4 uTone; uniform vec2 uWipe;
uniform sampler2D uText; uniform vec2 uTextP;
uniform vec4 uAccent; uniform vec4 uDrops[8]; uniform float uCalm; uniform float uTaps; uniform sampler2D uMir; uniform vec2 uMirR;   /* the sky as the water sees it, and its size */
uniform vec4 uGm[4]; uniform float uGa[4]; uniform float uGon;
uniform vec4 uMT; uniform vec4 uHero;
uniform vec4 uZoom; uniform vec4 uWash;
uniform vec4 uGrade; uniform vec4 uFx;
uniform sampler2D uArt; uniform float uArtA;
uniform sampler2D uArt2; uniform float uArtB;
uniform sampler2D uArt3; uniform float uArtC;
uniform sampler2D uArt4; uniform float uArtD;
uniform sampler2D uMap; uniform float uMapK; uniform float uMapS;
uniform sampler2D uWat; uniform sampler2D uCld; uniform sampler2D uPap; uniform sampler2D uCor;
uniform vec4 uSink; uniform sampler2D uFilm; uniform vec4 uFilmR; uniform vec4 uFilmP; uniform vec2 uFilmC;
float gDim, gSoft, gEdge, gTx;   /* in the water: how far the picture is already blurred (mip levels, css px, title mip) */
float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm3(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s / 0.875; }
float log2s(float x){ return log(max(x, 0.0001)) * 1.442695; }
/* The moon is the real one: reflectance from the Clementine mosaic and relief from the LOLA altimeter, seen from the Earth.
   Four grey panels: reflectance, slope toward the east, and how high the ground stands to the east and to the west.
   The sun always lies in the plane of the moon's equator here, so those two horizons give true shadows along the terminator. */
vec3 moonCol(vec3 col, vec2 md, float R, float ph, float A, vec3 dy, float tone, vec4 tint, float veil){
  float dm = length(md), rz = R * uZoom.z;
  vec2 d = vec2(md.x, -md.y); float r2 = min(dot(d, d), 0.9994); float z = sqrt(1.0 - r2);
  float f = 0.5 - 0.5 * cos(ph);
  float lod = clamp(log2s(622.0 / (rz * uPx)) + gSoft - uMapS, 0.0, 3.6) + 1.5 * veil;
  vec2 pu = 0.5 + md / max(dm, 0.0001) * min(dm, 0.999) * 0.48594;
  float al = mix(0.55, LOD(uMap, pu * 0.5, lod).r, uMapK);
  float sv = LOD(uMap, pu * 0.5 + vec2(0.5, 0.0), lod).r * 2.0 - 1.0;
  float hE = LOD(uMap, pu * 0.5 + vec2(0.0, 0.5), lod).r, hW = LOD(uMap, pu * 0.5 + vec2(0.5, 0.5), lod).r;
  float k = uMapK * (1.0 - 0.94 * smoothstep(0.90, 1.0, f)) * (1.0 - 0.6 * smoothstep(0.93, 1.0, dm));
  vec3 L = vec3(sin(ph), 0.0, -cos(ph));
  float nl = d.x * L.x + z * L.z, c = max(sqrt(d.x * d.x + z * z), 0.0001), el = (z * L.x - d.x * L.z) / c;
  float hz = el > 0.0 ? hE : hW; hz = (hz * hz * 0.52 - 0.02) * k;
  float mu = max(nl - 0.8 * sv * abs(sv) * el * k, 0.0), w = 0.016 + 0.010 * lod;
  float sh = smoothstep(hz - w, hz + w, nl);
  float refl = 0.15 + 0.85 * pow(al, 0.85);
  float lum = refl * sh * min(mu / (mu + 0.35 * z + 0.12) * 1.42, 1.2);
  float v = pow(clamp(lum, 0.0, 1.2), 0.90); v = v / (1.0 + 0.26 * v * v);
  vec3 lit = v * mix(vec3(0.89, 0.94, 1.0), vec3(1.0, 0.985, 0.955), smoothstep(0.06, 0.70, v)) * mix(vec3(1.0), tint.rgb * 1.30 + 0.14, tint.a);
  /* earthlight on the night side, strongest when the moon is thin */
  vec3 mn = col * 0.97 + vec3(0.040, 0.058, 0.082) * (0.25 + 0.95 * al) * (0.35 + 0.65 * (1.0 - f)) + lit;
  /* by day the moon is a drawing in pale ink: shadows and maria dark, and the ink thins out toward the night side */
  float ink = clamp(smoothstep(-0.03, 0.30, nl) * (0.14 + 0.92 * (1.0 - min(v * 1.12, 1.0)) * (0.55 + 0.45 * smoothstep(0.0, 0.5, nl))) + 0.04 * (1.0 - al), 0.0, 1.0);
  vec3 lk = mix(vec3(0.40, 0.56, 0.665), tint.rgb * 0.80, tint.a * 0.7);
  vec3 mdy = mix(dy, lk, ink * 0.94);
  mdy = mix(mdy, lk, 0.11 * smoothstep(0.965, 0.990, dm) * (1.0 - sh));
  float cov = (1.0 - smoothstep(1.0 - 1.5 / (rz * uPx) - 0.12 * veil - gEdge / rz, 1.0 + 0.04 * veil + gEdge / rz, dm)) * A;
  return mix(col, mix(mn, mdy, tone), cov);
}
/* thin high cloud, two sheets drifting at their own pace */
float cloud(vec2 q){
  float a = texture2D(uCld, vec2(q.x / 1750.0 + uTime * 0.0011, q.y / 900.0 + 0.13)).r;
  float b = texture2D(uCld, vec2(q.x / 760.0 + uTime * 0.0021 + 0.37, q.y / 430.0 + 0.61)).r;
  return a * (0.45 + 0.85 * b);
}
vec3 scene(vec2 q, float tone){
  float W = uRes.x / uPx, H = uRes.y / uPx;
  float t = clamp(q.y / uWl, 0.0, 1.0);
  float f = 0.5 - 0.5 * cos(uPhase);
  vec2 md = (q - uMoon.xy) / uMoon.z; float dm = length(md);
  float c = cloud(q) * min(uFx.y, 1.5);
  vec3 nt = mix(vec3(0.020, 0.031, 0.048), vec3(0.060, 0.090, 0.122), pow(t, 1.7));
  nt += vec3(0.016, 0.028, 0.040) * exp(-(1.0 - t) * 7.0) * (0.4 + 0.6 * f);
  /* moonlight in the air: a tight aureole, then a long faint fall, and the cloud that catches it */
  float e0 = max(dm - 1.0, 0.0), ml = uMoonH * (0.10 + 0.90 * f);
  float au = ml / pow(1.0 + e0 * 1.9, 2.6), wide = ml * exp(-e0 * 0.36);
  nt += vec3(0.74, 0.82, 0.88) * au * 0.125 + vec3(0.36, 0.50, 0.64) * wide * 0.105;
  float hf = 1.0e4, hb = 0.0, cl = ml * exp(-e0 * 0.50);
  if (uGon > 0.5) {
    for (int i = 0; i < 4; i++) {
      float dd = length(q - uGm[i].xy) / uGm[i].z, fi = 0.5 - 0.5 * cos(uGm[i].w), hr = 1.0 - step(0.5, abs(float(i) - uHero.x));
      hf = min(hf, dd + (1.0 - uGa[i]) * 100.0); hb = max(hb, uGa[i] * fi * exp(-dd * 0.25));
      cl += uGa[i] * fi * exp(-max(dd - 1.0, 0.0) * (0.50 + 0.5 * hr)) * (1.0 - uHero.y * hr) * (0.55 + 0.45 * hr);
    }
  }
  nt += mix(vec3(0.50, 0.60, 0.70), uAccent.rgb, 0.6 * uAccent.a) * c * cl * 0.23 + vec3(0.040, 0.056, 0.074) * c * (0.30 + 0.45 * t);
  float sd = uFx.z * (1.0 - 0.72 * max(f * uMoonH, hb)) * smoothstep(1.02, 1.9, min(dm + (1.0 - uMoonA) * 100.0, hf)) * (1.0 - 0.7 * c) * (1.0 - 0.9 * smoothstep(0.60, 1.0, t));
  if (sd > 0.002) {
    /* few bright stars, many faint ones, each with its own temperature; a finer dust gathers along one band */
    vec2 g = floor(q / 44.0); float h = hash(g);
    if (h > 0.83) {
      vec2 sc = (g + 0.15 + 0.7 * vec2(hash(g + 3.1), hash(g + 7.7))) * 44.0, s0 = q - sc; float m = pow((h - 0.83) / 0.17, 3.2);
      float tw = 0.78 + 0.22 * sin(uTime * (0.4 + 1.3 * hash(g + 5.5)) + h * 90.0), r0 = dot(s0, s0);
      vec3 tc = mix(vec3(0.70, 0.82, 1.0), vec3(1.0, 0.90, 0.78), hash(g + 9.9));
      nt += tc * (exp(-r0 / 0.42) * (0.14 + 0.95 * m) + exp(-r0 / 5.0) * 0.16 * m * m) * tw * sd;
    }
    float band = exp(-pow((q.y - uWl * 0.46 + (q.x - W * 0.5) * 0.30) / (uWl * 0.30), 2.0));
    vec2 g2 = floor(q / 11.0); float h2 = hash(g2 + 91.7), th = 0.968 - 0.060 * band;
    if (h2 > th) {
      vec2 c2 = (g2 + 0.2 + 0.6 * vec2(hash(g2 + 13.1), hash(g2 + 17.7))) * 11.0, s2 = q - c2; float m2 = (h2 - th) / (1.0 - th);
      nt += vec3(0.78, 0.86, 1.0) * exp(-dot(s2, s2) / 0.30) * (0.05 + 0.20 * m2 * m2) * sd;
    }
  }
  vec3 dy = mix(vec3(0.957, 0.967, 0.974), vec3(0.902, 0.929, 0.945), pow(t, 2.2));
  dy = mix(dy, vec3(0.715, 0.798, 0.842), 0.26 * exp(-(1.0 - t) * 6.0));
  dy -= vec3(0.032, 0.025, 0.021) * (c - 0.22) * (1.0 - uArtA);
  if (uArtA > 0.002) { float pf = texture2D(uPap, q / 620.0).r - 0.5; dy *= 1.0 + pf * 0.080 * uArtA * (0.45 + 0.55 * tone); }
  vec3 col = mix(nt, dy, tone);
  if (uShore.x > 0.002) {
    /* the far shore of the studio: Toronto with its tower to the west, Montreal under its mountain to the east, drawn to one scale */
    for (int i = 0; i < 2; i++) {
      vec2 cq = (q - vec2(i == 0 ? uShore.y : uShore.z, uWl)) / uShore.w;
      if (abs(cq.x) < 0.5 && cq.y > -0.249) {
        vec3 ct = LOD(uCity, vec2((cq.x + 0.5) * 0.5 + 0.5 * float(i), 1.0 + cq.y * 4.0), max(log2s(1024.0 / (uShore.w * uPx)), 0.0) + gSoft).rgb * uShore.x;
        col = mix(col, mix(nt * 0.42 + vec3(0.004, 0.008, 0.014), dy * vec3(0.800, 0.870, 0.905), tone), ct.r * 0.92);
        col += (1.0 - tone) * (mix(vec3(1.35, 1.06, 0.70), vec3(0.62, 0.60, 0.56), min(gEdge, 1.0)) * ct.g * (0.80 + 0.20 * sin(uTime * 0.7 + cq.x * 90.0)) + vec3(1.0, 0.26, 0.20) * ct.b * (0.55 + 0.45 * sin(uTime * 2.1)));
      }
      col += (1.0 - tone) * uShore.x * vec3(0.026, 0.032, 0.038) * exp(-dot(cq * vec2(2.6, 7.0), cq * vec2(2.6, 7.0)));
    }
  }
  if (dm < 1.03 + gEdge / uMoon.z && uMoonA > 0.002) { float ma = uMoonA * mix(1.0, (1.0 - clamp((md.y + 0.95) / 1.25, 0.0, 1.0)) * (gEdge > 0.0 ? 0.38 : 1.0), uMask); col = moonCol(col, md, uMoon.z, uPhase, ma, dy, tone, vec4(0.0), 0.0); col = mix(col, vec3(0.30, 0.36, 0.43) * (1.0 - tone) + dy * tone, c * 0.10 * uMoonA * (1.0 - smoothstep(0.98, 1.0, dm))); }
  if (uGon > 0.5) {
    for (int i = 0; i < 4; i++) {
      vec4 M = uGm[i]; float al = uGa[i];
      if (al > 0.002) {
        vec3 c0 = col;
        vec2 m2 = (q - M.xy) / M.z; float d2 = length(m2), f2 = 0.5 - 0.5 * cos(M.w);
        float hero = 1.0 - step(0.5, abs(float(i) - uHero.x));
        vec4 tn = uMT * hero; float vd = uHero.y * hero, vl = uHero.z * hero;
        vec3 gc = mix(vec3(0.58, 0.70, 0.80), uAccent.rgb, uAccent.a * hero);
        float e2 = max(d2 - 1.0, 0.0);
        float gw = (0.135 / pow(1.0 + e2 * mix(1.9, 1.0, vl), 2.5) * (1.0 + 0.6 * vl) + 0.075 * exp(-e2 * 0.42)) * (0.06 + 0.94 * f2);
        col += (1.0 - tone) * gc * al * gw * (1.0 - vd);
        float lodA = log2s(700.0 / (M.z * uZoom.z * uPx)) + gSoft; lodA = max(lodA, 0.0);
        if (d2 < 1.15) {
          vec3 sky = col;
          vec3 mc = d2 < 1.06 ? moonCol(col, m2, M.z, M.w, al, dy, tone, tn, vl) : col;
          if (vl > 0.002) {
            /* seen through weather: dim, out of focus, cloud going across it */
            float vg = cloud(q * 0.86 + vec2(uTime * 2.0, 40.0));
            mc = mix(sky, mc, mix(1.0, 0.27, vl));
            mc = mix(mc, sky + vec3(0.085, 0.092, 0.100) * al, vl * 0.75 * smoothstep(0.15, 0.95, vg) * smoothstep(1.06, 0.80, d2));
          }
          float a3 = uArtC * hero, aa = uArtA * hero, a4 = uArtD * hero, ab = uArtB * hero;
          if (aa > 0.002) {
            vec4 ic = LOD(uArt, 0.5 + m2 * 0.43860, lodA);
            if (uInk < 0.999) {
              /* the ink runs out through the paper, a little faster along the fibres; the letters are the paper left dry */
              float ra = d2 + (texture2D(uPap, m2 * 0.8).r - 0.5) * 0.30 + (fbm3(m2 * 2.7 + 4.0) - 0.5) * 0.42, gk = uInk * 1.62;
              float body = 1.0 - smoothstep(gk - 0.20, gk - 0.02, ra), wet = (1.0 - smoothstep(gk - 0.10, gk + 0.16, ra)) * 0.20 * step(d2, 1.0 + 0.1 * gk);
              ic = ic * body + vec4(vec3(0.30, 0.32, 0.34), 1.0) * wet * (1.0 - body) * (1.0 - smoothstep(0.97, 1.02, d2)) * smoothstep(0.0, 0.1, uInk);
            }
            mc = mix(mc, sky * (1.0 - ic.a * al) + ic.rgb * al, aa);
          }
          if (a3 > 0.002) {
            vec3 ac = LOD(uArt3, 0.5 + m2 * 0.49020, lodA).rgb;
            /* the hand looks at the one red card through its ring; the farther away you stand, the larger the card */
            float sc = uCard.x, an2 = 0.14 + uCard.y, cs = cos(an2), sn = sin(an2), far = (sc - 1.0) * 0.66, fs = 0.190 * sc; vec2 pv = m2 - vec2(-0.117, 0.381) - vec2(0.030, -0.050) * far, cp = vec2(cs * pv.x + sn * pv.y, cs * pv.y - sn * pv.x) / fs;
            vec2 so = vec2(0.016, 0.026) * (1.0 + 1.7 * far) / fs; float bl = 0.07 + 0.030 * far, sh2 = 0.0;
            for (int k = 0; k < 4; k++) { vec2 kk = vec2(k == 0 || k == 2 ? -1.0 : 1.0, k < 2 ? -1.0 : 1.0) * bl; vec2 cu = abs(cp - so + kk); sh2 += LOD(uCardT, 0.5 + cp - so + kk, 4.3).a * (1.0 - smoothstep(0.40, 0.50, max(cu.x, cu.y))); }
            ac *= mix(vec3(1.0), vec3(0.20, 0.20, 0.34), 0.82 * 0.25 * sh2);
            vec4 cd = LOD(uCardT, 0.5 + cp, max(log2s(640.0 / (fs * M.z * uZoom.z * uPx)) - 0.35 + gSoft, 0.0)) * (1.0 - smoothstep(0.44, 0.50, max(abs(cp.x), abs(cp.y)))); ac = ac * (1.0 - cd.a) + cd.rgb;
            float cv2 = (1.0 - smoothstep(1.0 - 1.5 / (M.z * uZoom.z * uPx) - gEdge / M.z, 1.0 + gEdge / M.z, d2)) * al;
            ac += vec3(0.50, 0.46, 0.40) * 0.30 * smoothstep(1.0 - 2.2 / (M.z * uZoom.z), 1.0, d2) * clamp(0.5 - 0.6 * (m2.x + m2.y), 0.0, 1.0);
            mc = mix(mc, mix(sky, ac, cv2), a3);
          }
          if (a4 > 0.002) { vec4 lz = LOD(uArt4, 0.5 + m2 * 0.5, lodA) * al * a4; mc = mc * (1.0 - lz.a) + lz.rgb * vec3(1.24, 1.14, 0.97);
            /* the lamp between the two leaves is lit */
            float ld = length(m2 - vec2(0.0, uCard.z)); mc += vec3(1.0, 0.66, 0.30) * uCard.w * a4 * al * (0.85 * exp(-ld * ld / 0.00022) + 0.30 * exp(-ld / 0.045) + 0.07 * exp(-ld / 0.22)); }
          if (vd > 0.002) {
            float cov = (1.0 - smoothstep(1.0 - 1.5 / (M.z * uZoom.z * uPx) - gEdge / M.z, 1.0 + gEdge / M.z, d2)) * al;
            vec3 vc = vec3(0.004, 0.005, 0.008) + vec3(0.030, 0.026, 0.030) * LOD(uMap, (0.5 + m2 * 0.48) * 0.5, clamp(lodA, 0.0, 3.0)).r * uMapK * smoothstep(1.02, 0.55, d2);
            if (ab > 0.002) {
              /* the name in bone white, then one red stroke through it */
              vec4 nm = LOD(uArt2, 0.5 + m2 * 0.5, lodA); float cut = (1.0 - nm.a) * 2.0 * (1.0 - smoothstep(uCut.x * 1.90 - 0.99, uCut.x * 1.90 - 0.95, m2.x + 0.03 * sin(m2.y * 160.0)));
              vc = mix(vc + nm.rgb * vec3(1.02, 1.04, 1.12), vec3(0.78, 0.245, 0.155) * (1.0 + 0.5 * uCut.y), clamp(cut, 0.0, 1.0) * step(0.001, uCut.x)) * ab + vc * (1.0 - ab);
            }
            mc = mix(mc, mix(sky, vc, cov), vd);
          }
          col = mc;
        }
        if (vd > 0.002 && d2 < 3.2) {
          float px1 = (d2 - 1.0) * M.z, an = atan(m2.y, m2.x);
          float cr = LOD(uCor, 0.5 + m2 / 6.4, max(log2s(200.0 / (M.z * uZoom.z * uPx)) + gSoft, 0.0)).r; cr = pow(cr, 2.05) * (0.88 + 0.12 * sin(an * 3.0 + uTime * 0.17) * sin(an * 2.0 - uTime * 0.11));
          float out1 = smoothstep(0.996, 1.002, d2), rim = exp(-px1 * px1 / 0.9);
          vec3 cc = mix(vec3(1.0, 0.955, 0.89), mix(uAccent.rgb, vec3(0.88, 0.64, 0.54), 0.55), smoothstep(0.0, 0.85, d2 - 1.0));
          col += (1.0 - tone) * vd * al * (cc * cr * (1.02 + 0.55 * uCut.y) * out1 + vec3(1.0, 0.76, 0.64) * rim * 0.42 + uAccent.rgb * 0.10 * exp(-e2 * 1.5) * out1);
        }
        col = mix(col, c0, gDim * hero);
      }
    }
  }
  vec2 uv = vec2(q.x / W, (q.y - uTextP.y) / uWl);
  if (uTextP.x > 0.002 && uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
    vec4 tx = LOD(uText, uv, gTx);
    float a = tx.a * tx.r * uTextP.x, gw2 = tx.a * (1.0 - tx.r) * uTextP.x;
    col += mix(vec3(0.50, 0.64, 0.75), uAccent.rgb, uAccent.a * 0.4) * gw2 * 0.10 * (1.0 - tone);
    col = mix(col, vec3(0.42, 0.576, 0.671), gw2 * 0.05 * tone);
    col = mix(col, mix(vec3(0.953, 0.965, 0.973), vec3(0.106, 0.137, 0.161), tone), a);
  }
  return col;
}
/* fine rain seen against the light */
float drizzle(vec2 p, float t){
  float s = 0.0;
  for (int L = 0; L < 3; L++) {
    float fl = float(L), w = 7.0 + fl * 5.0, len = 150.0 + fl * 110.0, x = (p.x + p.y * (0.05 + 0.012 * fl)) / w, id = floor(x), h = hash(vec2(id, fl * 7.0 + 1.0));
    float y = p.y / len - t * (4.6 + 0.8 * h) + h * 31.0, c = floor(y), h2 = hash(vec2(id, c + fl * 57.0)), fy = fract(y), fx = (fract(x) - 0.2 - 0.6 * h2) * w;
    s += step(0.72, h2) * exp(-fx * fx / (0.16 + 0.10 * fl)) * smoothstep(0.0, 0.30, fy) * (1.0 - smoothstep(0.30, 0.36, fy)) * (0.5 + 0.35 * fl);
  }
  return s;
}
float toneAt(float from, float to, float wipe, float dist, float nz){
  float e = wipe * 1.3; return mix(to, from, smoothstep(e - 0.24, e, dist + nz * 0.08));
}
vec2 rain(vec2 wp, float t){
  vec2 acc = vec2(0.0);
  for (int L = 0; L < 3; L++) {
    float fl = float(L), n = 2.3 + fl * 2.3;
    vec2 gp = wp * n + fl * 13.7, gi = floor(gp), gf = fract(gp);
    float h = hash(gi + 3.3 * fl + 1.0), period = 2.2 + 2.4 * h, tt = t / period + h * 9.0, cyc = floor(tt), age = fract(tt);
    vec2 c = 0.32 + 0.36 * vec2(hash(gi + cyc * 1.7 + 5.1), hash(gi + cyc * 2.3 + 8.7));
    float on = step(0.40, hash(gi + cyc * 3.1 + 2.2));
    vec2 v = gf - c; float dist = length(v), R = age * 0.30, e = (dist - R) / 0.030;
    float env = exp(-e * e) * (1.0 - age) * (1.0 - age) * smoothstep(0.0, 0.05, age) * on;
    acc += v / max(dist, 0.001) * sin((dist - R) * 110.0) * env / (1.0 + 0.5 * fl);
  }
  return acc;
}
vec2 wave(vec2 p, float b){ return (texture2D(uWat, p, b).rg * 2.0 - 1.0) * 3.5; }
/* light of one moon thrown back by the small faces of the water that happen to lean the right way */
float glitter(vec2 q, vec2 s, vec2 thr, vec2 m, float r){ vec2 e = (q + s * thr - m) / (r * 1.25); return exp(-dot(e, e)); }
#ifdef MIRROR
/* first pass: the mirrored sky, drawn once, with the softness it will have at that depth */
void main(){
  float W = uRes.x / uPx, H = uRes.y / uPx;
  vec2 mq = vec2((gl_FragCoord.x / uMirR.x * 1.06 - 0.03) * W, gl_FragCoord.y / uMirR.y * uWl);
  float md = (uWl - mq.y) / (H - uWl), mt = toneAt(uTone.z, uTone.w, uWipe.y, min(md, 1.0), fbm3(vec2(mq.x * 0.008, uTime * 0.12)));
  gDim = uSink.z; gEdge = (H * 0.0024 * (0.10 + 2.0 * md) * 0.975 + 0.25) * 0.75; gSoft = log2s(1.0 + gEdge * uPx); gTx = min(gSoft, 3.5);
  gl_FragColor = vec4(sqrt(clamp(scene(mq, mt) * 0.625, 0.0, 1.0)), 1.0);
}
#else
void main(){
  gDim = 0.0; gSoft = 0.0; gEdge = 0.0; gTx = 0.0;
  float W = uRes.x / uPx, H = uRes.y / uPx;
  vec2 ps = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uPx;
  vec2 pw = vec2(ps.x, ps.y + uSink.y);
  vec2 p = uZoom.xy + (pw - uZoom.xy) / uZoom.z;
  float nz = fbm3(vec2(p.x * 0.008, uTime * 0.12));
  float f = 0.5 - 0.5 * cos(uPhase);
  float tone; vec3 col;
  float fog = texture2D(uCld, vec2(p.x / 3100.0 + uTime * 0.0016, p.y / 1500.0 + 0.42)).r * 0.6 + texture2D(uCld, vec2(p.x / 1900.0 - uTime * 0.0010, p.y / 1100.0 + 0.08)).r * 0.6;
  /* the light that lies along the waterline under each moon */
  float shore = exp(-pow((p.x - uMoon.x) / (uMoon.z * 2.6), 2.0)) * f * uMoonH;
  if (uGon > 0.5) for (int i = 0; i < 4; i++) shore += exp(-pow((p.x - uGm[i].x) / (uGm[i].z * 2.2), 2.0)) * uGa[i] * (0.5 - 0.5 * cos(uGm[i].w)) * (1.0 - 0.5 * uHero.y);
  shore = min(shore, 1.0);
  if (p.y < uWl) {
    tone = toneAt(uTone.x, uTone.y, uWipe.x, (uWl - p.y) / uWl, nz);
    col = scene(p, tone);
    if (uFx.x > 0.002 && uCalm > 0.5) col += vec3(0.52, 0.58, 0.64) * drizzle(p, uTime) * uFx.x * (0.030 + 0.17 * exp(-max(length(p - uGm[0].xy) / uGm[0].z - 0.7, 0.0) * 1.1));
    float hh = (uWl - p.y) / H;
    float band = exp(-hh / (0.070 * (0.6 + 0.4 * uFx.y))) * (0.35 + 0.95 * fog) * uFx.y;
    col = mix(col, mix(vec3(0.165, 0.230, 0.290) + vec3(0.10, 0.11, 0.11) * shore, vec3(0.770, 0.842, 0.880), tone), min(band * mix(0.40, 0.26, tone), 0.9));
  } else {
    float d = (p.y - uWl) / (H - uWl), dc = min(d, 1.0);
    tone = toneAt(uTone.z, uTone.w, uWipe.y, dc, nz);
    float Z = 1.0 / (0.17 + d), X = (p.x - W * 0.5) / H * Z, t = uTime * uCalm, near = smoothstep(0.0, 0.55, d);
    /* the lake: a slow swell, wind ripple over it, and breath marks where the air touches down */
    vec2 g = vec2(X, Z);
    float breath = smoothstep(0.30, 0.74, fbm3(vec2(X * 0.75 + t * 0.018, Z * 0.95 + t * 0.040))), air = mix(0.42, 1.18, breath);
    vec2 s1 = wave(g * vec2(0.34, 0.42) + vec2(t * 0.0040, t * 0.0130), 1.6);
    vec2 s2 = wave(vec2(g.x * 0.98 + g.y * 0.14, g.y * 1.12 - g.x * 0.10) + vec2(-t * 0.0070, t * 0.0240) + 0.31, 1.1);
    vec2 s3 = wave(vec2(g.x * 2.90 - g.y * 0.35, g.y * 3.20 + g.x * 0.28) + vec2(t * 0.0190, t * 0.0560) + 0.67, 1.1);
    vec2 sl = s1 * 0.50 + (s2 * 0.32 + s3 * 0.12) * air;
    /* the broad swell bends the picture; the small ripples only soften it */
    vec2 sw = wave(g * vec2(0.36, 0.20) + vec2(t * 0.0050, t * 0.0110) + 0.19, 4.2) * 1.5, sf = s1 * 0.30 + s2 * 0.16 * air;
    /* long low crests cut the picture into level strips, finer toward the far shore */
    vec2 s4 = wave(vec2(g.x * 0.34, g.y * 0.95 + g.x * 0.05) + vec2(t * 0.0060, t * 0.0310) + 0.43, 2.0) * 1.15;
    vec2 off = vec2((sw.x * 0.55 + sf.x * 0.35) * H * 0.0013 * (0.10 + 1.9 * d) + (s4.y * 0.62 + s2.x * 0.45) * H * 0.0036 * (0.05 + d) * (0.30 + 0.75 * breath), (sw.y * 0.62 + sf.y * 0.5) * H * 0.0068 * d + s4.x * H * 0.0030 * d);
    vec2 rp = vec2(0.0);
    for (int i = 0; i < 8; i++) {
      vec4 D = uDrops[i]; float age = uTime - D.z;
      if (D.w > 0.0 && age > 0.0 && age < 7.0) {
        vec2 v = (p - D.xy) * vec2(1.0, 2.7); float dist = length(v); float R = age * 84.0;
        float e1 = (dist - R) / 30.0; float env = exp(-e1 * e1) * exp(-age * 0.62) * D.w * smoothstep(0.0, 0.25, age);
        rp += v / max(dist, 1.0) * sin((dist - R) * 0.20) * env;
      }
    }
    if (uFx.x > 0.002) rp += rain(vec2(X, Z * 1.6), t) * uFx.x * 0.50;
    off += rp * vec2(5.0, 14.0) * smoothstep(-0.06, 0.55, d);
    vec2 q = vec2(p.x + off.x, uWl - (p.y - uWl) + off.y);
    float br = H * 0.0024 * (0.10 + 2.0 * d) * (0.65 + 0.65 * breath) + 0.25;
    vec3 refl = vec3(0.0); gDim = uSink.z; gEdge = br * 0.75; gSoft = log2s(1.0 + gEdge * uPx); gTx = min(gSoft, 3.5);
    float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
    float ws = 0.0;
    /* nothing of the mirror is left once the view is under water */
#ifdef LOOKUP
    /* a ripple is never one clean facet: the light fans out between this one and its neighbour, so edges fray softly instead of stepping */
    vec2 s5 = wave(vec2(g.x * 0.34, g.y * 0.95 + g.x * 0.05) + vec2(t * 0.0060 + 0.013, t * 0.0310 + 0.021) + 0.43, 2.0) * 1.15;
    float fan = clamp((s5.y - s4.y) * 0.62 * H * 0.0036 * (0.05 + d) * (0.30 + 0.75 * breath), -H * 0.006, H * 0.006);
    for (int i = 0; i < 9; i++) {
      float o = float(i) - 4.0 + jit, w = exp(-o * o * 0.15); ws += w;
      float fk = fract(float(i) * 0.618 + 0.31 + jit * 0.11);
      vec3 ms = LOD(uMir, vec2(((q.x + o * br * 0.16 + fan * fk) / W + 0.03) / 1.06, clamp(q.y + o * br, 0.5, uWl - 0.5) / uWl), 0.0).rgb;
      refl += ms * ms * 1.6 * w;
    }
#else
    if (uSink.x < 0.62) for (int i = 0; i < 9; i++) {
      if (float(i) >= uTaps) break;
      float o = (float(i) - (uTaps - 1.0) * 0.5 + jit) * 9.0 / uTaps, w = exp(-o * o * 0.15); ws += w;
      refl += scene(vec2(q.x + o * br * 0.16, clamp(q.y + o * br, 0.0, uWl - 0.5)), tone) * w;
    }
#endif
    refl /= max(ws, 0.001);
    vec2 q0 = vec2(p.x, 2.0 * uWl - p.y), thr = vec2(H * 0.030, H * 0.205) * (0.10 + 1.05 * d), sg = sl * 0.9 + s3 * 0.36 * air + rp * 1.2;
    float spk = glitter(q0, sg, thr, uMoon.xy, uMoon.z) * f * uMoonH;
    if (uGon > 0.5) {
      for (int i = 0; i < 4; i++) {
        float hero = 1.0 - step(0.5, abs(float(i) - uHero.x));
        spk += glitter(q0, sg, thr, uGm[i].xy, uGm[i].z) * uGa[i] * (0.5 - 0.5 * cos(uGm[i].w)) * (1.0 - 0.75 * uHero.y * hero);
      }
    }
    /* where the moon's own image already lies, the glitter must not wash it out */
    float face = clamp(dot(sg, sg) * 0.55, 0.0, 1.0);
    spk = min(spk, 1.3) * face * uFx.w * (0.35 + 0.65 * near) * (1.0 - 0.45 * dc * dc);
    vec3 lc = mix(vec3(0.80, 0.88, 0.94), uAccent.rgb * 1.15, uAccent.a * 0.7);
    vec3 nw = mix(refl, vec3(0.012, 0.021, 0.033), 0.10 + 0.52 * dc);
    nw *= 1.0 + 0.085 * sl.y * (0.35 + near);
    nw += vec3(0.020, 0.029, 0.038) * smoothstep(0.5, 2.2, sl.y) * (0.5 + 0.5 * breath) * (1.0 - 0.6 * dc);
    nw += lc * spk * 0.42;
    nw += vec3(0.05, 0.07, 0.09) * length(rp) * 0.6;
    vec3 dw = mix(refl, vec3(0.560, 0.688, 0.762), 0.05 + 0.46 * pow(dc, 1.45));
    float dl = dot(refl, vec3(0.333));
    dw *= 1.0 + sl.y * mix(0.006, 0.020, near) - 0.020 * (breath - 0.5);
    dw += vec3(0.036, 0.034, 0.032) * smoothstep(0.7, 2.4, sl.y) * (0.30 + 0.70 * near) * dl * dl;
    dw *= 1.0 - 0.05 * length(rp);
    dw = mix(dw, vec3(0.988, 0.992, 0.994), min(spk * 0.42, 0.8));
    col = mix(nw, dw, tone);
    float hz = exp(-(p.y - uWl) / (H * 0.016));
    col = mix(col, mix(vec3(0.115, 0.170, 0.220) + vec3(0.12, 0.13, 0.13) * shore, vec3(0.85, 0.895, 0.918), tone), hz * 0.34);
    if (uSink.w > 0.001) {
      float rdp = (p.y - uWl) / H;
      vec3 pc = mix(vec3(0.036, 0.052, 0.070), vec3(0.940, 0.953, 0.961), tone);
      pc += (fog - 0.4) * mix(0.010, -0.012, tone);
      col = mix(col, pc, uSink.w * 0.90 * smoothstep(0.0, 0.115, rdp));
    }
    if (uSink.x > 0.001) {
      float dep = (p.y - uWl) / H;
      vec3 un = mix(vec3(0.046, 0.072, 0.098), vec3(0.008, 0.014, 0.022), smoothstep(0.0, 1.05, dep));
      vec3 ud = mix(vec3(0.31, 0.355, 0.385), vec3(0.060, 0.074, 0.088), smoothstep(0.0, 0.95, dep));
      vec3 uc = mix(un, ud, tone);
      /* light coming down through the surface in slow shafts */
      float gx = (p.x - uGm[0].x) / (W * 0.30), sx = (p.x - uGm[0].x) / (0.55 + dep);
      float shaft = 0.55 + 0.75 * fbm3(vec2(sx * 0.0105 + uTime * 0.035, uTime * 0.05)) * fbm3(vec2(sx * 0.027 - uTime * 0.028, 3.7)) * 2.0;
      uc += mix(vec3(0.60, 0.73, 0.82), uAccent.rgb, uAccent.a * 0.5 * (1.0 - tone)) * exp(-gx * gx) * exp(-dep * 2.4) * shaft * mix(0.062, 0.105, tone);
      uc *= 1.0 + 0.10 * (fog - 0.4);
      col = mix(col, uc, smoothstep(0.0, 0.62, uSink.x));
    }
  }
  float ln = 1.0 - smoothstep(0.0, 0.75, abs(p.y - uWl) * uZoom.z);
  col = mix(col, mix(vec3(0.42, 0.54, 0.62) + 0.40 * shore, vec3(0.36, 0.46, 0.53), tone), ln * (0.34 + 0.30 * shore));
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, uGrade.a) * uGrade.rgb;
  col = mix(col, uWash.rgb, uWash.a);
  vec2 vc = (ps / vec2(W, H) - 0.5) * vec2(1.05, 1.0);
  col *= 1.0 - mix(0.30, 0.05, tone) * (1.0 - 0.7 * uWash.a) * pow(clamp(length(vc) * 1.25, 0.0, 1.0), 2.6);
  float fa = uFilmP.y * (1.0 - uWash.a);
  if (fa > 0.002) {
    vec2 fd = ps - uFilmR.xy;
    vec2 qd = abs(fd) - uFilmR.zw + uFilmP.x;
    float sdf = max(length(max(qd, 0.0)) + min(max(qd.x, qd.y), 0.0) - uFilmP.x, length(fd) - uFilmP.w);
    float cov = 1.0 - smoothstep(-0.6, 0.6, sdf);
    vec2 wob = vec2(fbm3(vec2(ps.y * 0.021, uTime * 0.45)), fbm3(vec2(ps.x * 0.013 + 7.0, uTime * 0.38))) - 0.5;
    vec2 fuv = (fd + wob * uFilmP.z) / (2.0 * uFilmC) + 0.5;
    vec3 fc = texture2D(uFilm, clamp(fuv, 0.002, 0.998)).rgb;
    col += vec3(0.50, 0.62, 0.72) * 0.030 * exp(-max(sdf, 0.0) / (H * 0.07)) * fa * (1.0 - cov);
    col = mix(col, fc, cov * fa);
  }
  /* just enough grain to keep the long gradients from banding */
  vec2 gs = gl_FragCoord.xy + mod(floor(uTime * 12.0), 64.0) * vec2(37.0, 91.0);
  col += (hash(gs) + hash(gs + 19.19) - 1.0) * mix(0.0105, 0.0070, tone);
  gl_FragColor = vec4(col, 1.0);
}
#endif
`;
