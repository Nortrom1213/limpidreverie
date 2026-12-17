/* Limpid Reverie first-screen prototype, "水月" (Water Moon):
   the moon writes the text, the moon's phase picks the section, the waterline flips the two faces.
   The games section hangs four moons over one water; going into a moon opens that game's own page. */
(function () {
  'use strict';
  var LR = window.LR, clamp = LR.clamp, lerp = LR.lerp, seg = LR.seg, ease = LR.ease, G = LR.GAMES;

  /* ---------- text ---------- */
  var ADD = {
    zh: {
      c_shuiyue: '水月', h_shuiyue: '',
      w_s0: '游戏', w_s1: '新闻', w_s2: '工作室', w_s3: '联系',
      w_t0: '欢迎，旅者\n祝你终抵彼岸，得偿所愿',
      w_dream: '梦', w_clear: '清', w_flip: '翻转水线',
      w_sound: '水声', w_on: '开', w_off: '关', w_back: '返回',
      w_shots: '截图', w_trailer: '预告片', w_real: '实机演示', w_up: '上浮', w_mail: '邮箱',
      a_play: '播放或暂停', a_snd: '声音', a_seek: '进度', a_full: '全屏', a_shot: '截图',
      t1: '位于多伦多与蒙特利尔的|独立游戏工作室。'
    },
    en: {
      c_shuiyue: 'Water Moon', h_shuiyue: '',
      w_s0: 'Games', w_s1: 'News', w_s2: 'Studio', w_s3: 'Contact',
      w_t0: 'Welcome, traveller.\nMay you reach the far shore\nand find what you seek.',
      w_dream: 'Reverie', w_clear: 'Limpid', w_flip: 'Flip the waterline',
      w_sound: 'Sound', w_on: 'on', w_off: 'off', w_back: 'Back',
      w_shots: 'Screenshots', w_trailer: 'Trailer', w_real: 'In-engine footage', w_up: 'Surface', w_mail: 'Email',
      a_play: 'Play or pause', a_snd: 'Sound', a_seek: 'Position', a_full: 'Full screen', a_shot: 'Screenshot',
      t1: 'An independent game studio based in Toronto and Montréal.'
    },
    fr: {
      c_shuiyue: 'Lune d’eau', h_shuiyue: '',
      w_s0: 'Jeux', w_s1: 'Nouvelles', w_s2: 'Studio', w_s3: 'Contact',
      w_t0: 'Bienvenue, voyageur.\nPuissiez-vous gagner l’autre rive\net voir vos vœux exaucés.',
      w_dream: 'Rêverie', w_clear: 'Limpide', w_flip: 'Inverser la ligne d’eau',
      w_sound: 'Son', w_on: 'activé', w_off: 'coupé', w_back: 'Retour',
      w_shots: 'Captures d’écran', w_trailer: 'Bande-annonce', w_real: 'Images du jeu', w_up: 'Remonter', w_mail: 'Courriel',
      a_play: 'Lecture ou pause', a_snd: 'Son', a_seek: 'Position', a_full: 'Plein écran', a_shot: 'Capture d’écran',
      t1: 'Un studio de jeux indépendant établi à Toronto et à Montréal.'
    }
  };
  (function () { var L, k; for (L in ADD) for (k in ADD[L]) LR.STR[L][k] = ADD[L][k]; })();

  /* stops along the moon's path: section, phase angle (0 = new, PI = full), body text key */
  var STOPS = [
    { s: 'w_s0', p: 'p0', a: Math.PI * 0.20, t: 'w_t0' },
    { s: 'w_s1', p: 'p1', a: Math.PI * 0.50, t: 't2' },
    { s: 'w_s2', p: 'p2', a: Math.PI * 1.00, t: 't1' },
    { s: 'w_s3', p: 'p3', a: Math.PI * 1.50, t: 't3' }
  ];
  /* news, newest first */
  var NEWS = [
    { d: '2026.12', moons: true,
      t: { zh: '四款游戏进入试玩版制作', en: 'Four games enter demo production', fr: 'Quatre jeux entrent en production de démo' },
      b: {
        zh: ['《被遗忘者宣言》《梁·祝》《还施》与《我要验牌》都已进入试玩版的制作阶段。', '之后每一款有新的进展，都会先写在这里。'],
        en: ['Forsaken Manifesto, Liang · Zhu, In Kind and One Big Card are all in demo production.', 'News on each of them will appear here first.'],
        fr: ['Forsaken Manifesto, Liang · Zhu, In Kind et One Big Card sont tous en production de démo.', 'Les nouvelles de chacun paraîtront d’abord ici.']
      } },
    { d: '2026.12',
      t: { zh: '官网搭建中', en: 'The website is taking shape', fr: 'Le site prend forme' },
      b: {
        zh: ['梦清工作室的官网正在搭建，会有中文、英文和法文三个版本。', '上线之后，游戏的消息和开发日志都会发布在这里。'],
        en: ['The studio’s website is being built, in Chinese, English and French.', 'Once it is online, game news and development logs will be published here.'],
        fr: ['Le site du studio est en construction, en chinois, en anglais et en français.', 'Une fois en ligne, les nouvelles des jeux et le journal de développement y seront publiés.']
      } },
    { d: '2026.11',
      t: { zh: '梦清工作室成立', en: 'Limpid Reverie is founded', fr: 'Fondation de Rêverie Limpide' },
      b: {
        zh: ['梦清工作室成立，英文名 Limpid Reverie，法文名 Rêverie Limpide。', '这是工作室的第一条消息。'],
        en: ['Limpid Reverie is founded. Its Chinese name is 梦清工作室, and its French name is Rêverie Limpide.', 'This is the studio’s first piece of news.'],
        fr: ['Rêverie Limpide est fondé. Son nom chinois est 梦清工作室, et son nom anglais est Limpid Reverie.', 'C’est la première nouvelle du studio.']
      } }
  ];
  /* contact: the address itself, then where else the studio can be found */
  var MAIL = 'hello@limpidreverie.com', LINKS = [
    { n: 'X', u: 'https://x.com/limpidreverie' },
    { n: 'Bluesky', u: 'https://bsky.app/profile/limpidreverie.com' },
    { n: 'YouTube', u: 'https://www.youtube.com/@LimpidReverie' },
    { n: 'Instagram', u: 'https://www.instagram.com/limpidreverie/' },
    { n: 'LinkedIn', u: 'https://www.linkedin.com/company/limpidreverie/' },
    { n: 'itch.io', u: 'https://limpidreverie.itch.io/' },
    { n: 'Bilibili', zh: '哔哩哔哩', u: 'https://space.bilibili.com/2119227309' }
  ];
  var SERIF = '"Noto Serif SC", "Songti SC", "SimSun", serif', SANS = '"Jost", "Noto Sans SC", sans-serif';
  var HAN = /[㐀-鿿]/;
  /* what waits under the water of each game's page: its trailer (Chinese cut, English cut), or a set of chosen screenshots */
  var ART = 'media/art/';
  var FILM = [
    { shots: 'media/shots/forsaken-', n: 6, poster: 'media/shots/forsaken-1.jpg', asp: 16 / 9, k: 'w_shots' },
    { src: ['liangzhu-zh', 'liangzhu-en'], poster: 'media/liangzhu-poster.jpg', asp: 16 / 9, k: 'w_trailer' },
    { src: ['inkind-trailer', 'inkind-trailer'], poster: 'media/inkind-poster.jpg', asp: 16 / 9, k: 'w_trailer' },
    { shots: 'media/shots/onebigcard-', n: 6, poster: 'media/shots/onebigcard-1.jpg', asp: 16 / 9, k: 'w_shots' }
  ];

  /* ---------- shaders ---------- */
  var VS = 'attribute vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }';

  /* ---------- small dom helpers ---------- */
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function pt(root, e) { var r = root.getBoundingClientRect(); var k = LR.K || 1; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; }
  function look(i) { return i >= 0 ? G[i].look : -1; }   /* which picture a game wears, whatever its place in the list */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function mixA(a, b, k) { var o = [], i; for (i = 0; i < a.length; i++) o[i] = lerp(a[i], b[i], k); return o; }

  LR.scenes.shuiyue = (function () {
    var s = { id: 'shuiyue' }, root, cv, gl = null, prog = null, U = {}, tex = null, ctx2 = null,
      tcv, tctx, tScale = 1, tDirty = true,
      logoEl, logoN, logoD, introLogo, info, textEl, srTitle, stopsEl, stopBtn = [], flipBtn, flipTop, flipBot, soundBtn, skipBtn, cursor,
      glEl, gBtn = [], gName = [],
      gpEl, gpSr, gpIdx, gpGenre, gpHook, gpBlurb, gpStatus, gpBack, gnavEl, gnBtn = [], gpTimer = 0,
      infoG = -1, infoTimer = 0, ptrX = 0, ptrY = 0,
      gkA = 0, hov = [0, 0, 0, 0], GM = [],
      gmU = new Float32Array(16), gaU = new Float32Array(4),
      GP = -1, gpFrom = 0, sk = 1, navR = 0, dimK = 0, dv = { st: 0, t: 0, i: 0 }, cardK = 0.4, artTex = null, artOK = [0, 0, 0, 0], artK = [0, 0, 0, 0], artTex2 = null, artTex3 = null, artTex4 = null, inkT = 0, cutT = 0, pics = {}, cityOK = 0, shoreK = 0, mapOK = false, mapK = 0, GL2 = false, aniso = null, beatT = 0, beatN = 0, titleK = 1,
      lastOn = [0, 0, 0, 0], lastPT = 'mouse',
      W = 0, H = 0, wl = 0, px = 1, moonR = 80, x0 = 0, x1 = 0, arcBase = 0, arcH = 0, cRect = null, corner = null, left = 0,
      T0 = 0, time = 0, introT = 0, done = false, built = false, qk = 1, fine = true, fineBad = 0, taps = 9, mir = null, mirTex, mirW = 0, mirH = 0, mirS = 1, slowT = 0, slowN = 0,
      u = 0, uTarget = 0, cur = 0, dragging = false, dragDx = 0, riseK = 0, moonA = 0,
      topTone = 0, tone = [0, 0, 0, 0], wipeTop = 1, wipeBot = 1, wiping = false,
      txt = { idx: 0, state: 'idle', t: 0, n: 0, dur: 0 }, textA = 0, textDy = 0, title = null,
      hoverGame = -1,
      drops = new Float32Array(32), dropI = 0, lastWake = null, lastWheel = 0,
      cx = -100, cy = -100, ccx = -100, ccy = -100, cursorOn = false, swapTimer = 0,
      audio = null, soundOn = false,
      gpCtl, gpDown, gpUp, filmEl, filmTex = null, filmTexG = -1, filmSrcG = -1, filmA = 0, filmOn = false, posterIm = [],
      stage, stMedia, stCtl, stPlay, stReal, stSeek, stSnd, stFull, stThumbs, shotEl = [], shotF = 0, shotG = -1, shotI = 0, shotOK = false, shotTok = 0, swipedAt = 0, idleTimer = 0,
      filmUrl = '', mute = false, held = false, filmEnd = false, blocked = false,
      sinkT = 0, sinkS = 0, sinkDir = 1, sinkSnapAt = 0, sinkHold = null, sunk = false, panNow = 0,
      listEl, artEl, artDate, artTitle, artBody, rdBack, rdT = 0, rdS = 0, rdI = -1, rdNow = -1, wlTop = 0;
    var HOME = { tint: [0, 0, 0, 0], vd: 0, veil: 0, tone: 0, acc: [0.6, 0.73, 0.82, 0], grade: [1, 1, 1, 1], rain: 0, haze: 1, stars: 1, glint: 1 };

    /* ----- WebGL ----- */
    function compile(type, src) {
      var sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(sh));
      return sh;
    }
    var NAMES = ['uTaps', 'uMirR', 'uRes', 'uPx', 'uTime', 'uWl', 'uMoon', 'uPhase', 'uMoonA', 'uTone', 'uWipe', 'uText', 'uTextP', 'uAccent', 'uCalm', 'uMoonH', 'uGon', 'uMT', 'uHero', 'uZoom', 'uWash', 'uGrade', 'uFx', 'uArt', 'uArtA', 'uArt2', 'uArtB', 'uArt3', 'uArtC', 'uArt4', 'uArtD', 'uSink', 'uFilm', 'uFilmR', 'uFilmP', 'uFilmC', 'uMap', 'uMapK', 'uMapS', 'uMask', 'uCardT', 'uCard', 'uInk', 'uCut', 'uCity', 'uShore', 'uWat', 'uCld', 'uPap', 'uCor', 'uMir', 'uDrops', 'uGm', 'uGa'], vals = {}, sky;
    function program(head) {
      var p = gl.createProgram(), loc = {}, i, n;
      gl.attachShader(p, compile(gl.VERTEX_SHADER, GL2 ? '#version 300 es\nin vec2 aP; void main(){ gl_Position = vec4(aP, 0.0, 1.0); }' : VS)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, head + window.LR_FS));
      gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
      for (i = 0; i < NAMES.length; i++) { n = NAMES[i]; loc[n] = gl.getUniformLocation(p, n) || gl.getUniformLocation(p, n + '[0]'); }
      return { p: p, loc: loc };
    }
    /* values are noted once a frame and handed to whichever program is about to draw */
    function put(kind, name, a, b, c, d) { var v = vals[name] || (vals[name] = {}); v.k = 'uniform' + kind; v.n = arguments.length - 2; v.a = a; v.b = b; v.c = c; v.d = d; }
    function draw(pr) {
      var n, v, l; gl.useProgram(pr.p);
      for (n in vals) {
        v = vals[n]; l = pr.loc[n]; if (!l) continue;
        if (v.n === 1) gl[v.k](l, v.a); else if (v.n === 2) gl[v.k](l, v.a, v.b); else if (v.n === 3) gl[v.k](l, v.a, v.b, v.c); else gl[v.k](l, v.a, v.b, v.c, v.d);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function mirrorOK() {
      var x = gl.createTexture(), b = gl.createFramebuffer(), ok;
      gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, 4, 4, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
      ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(b); gl.deleteTexture(x); return ok;
    }
    function initGL() {
      var i, buf, loc;
      try {
        var o = { antialias: false, alpha: false, powerPreference: 'high-performance' }, g2 = true, lod, head;
        gl = cv.getContext('webgl2', o);
        if (!gl) { g2 = false; gl = cv.getContext('webgl', o) || cv.getContext('experimental-webgl', o); }
        if (!gl) return false;
        GL2 = g2; aniso = gl.getExtension('EXT_texture_filter_anisotropic'); lod = !g2 && gl.getExtension('EXT_shader_texture_lod');
        head = g2 ? '#version 300 es\nprecision highp float;\nout vec4 fragC;\n#define gl_FragColor fragC\n#define texture2D texture\n#define LOD(s,p,l) textureLod(s,p,l)\n'
          : (lod ? '#extension GL_EXT_shader_texture_lod : enable\n' : '') + '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n#define LOD(s,p,l) ' + (lod ? 'texture2DLodEXT(s,p,l)\n' : 'texture2D(s,p)\n');
        /* two programs where the browser can draw into a picture: the mirrored sky, then the page that looks it up */
        mir = g2 && mirrorOK() ? gl.createFramebuffer() : null;
        prog = program(head + (mir ? '#define LOOKUP\n' : '')); if (mir) sky = program(head + '#define MIRROR\n');
        buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        tex = unit(0, 'uText', [0, 0, 0, 0]);
        artTex = unit(1, 'uArt', [0, 0, 0, 0]); artTex2 = unit(2, 'uArt2', [0, 0, 0, 255]); artTex3 = unit(3, 'uArt3', [30, 34, 60, 255]); artTex4 = unit(4, 'uArt4', [0, 0, 0, 0]);
        filmTex = unit(5, 'uFilm', [6, 9, 13, 255]);
        picture(unit(6, 'uMap', [140, 140, 140, 255]), 6, window.LR_SMALL ? 'moon-s.jpg' : 'moon.jpg', { grey: 1, mip: 1 }, function () { mapOK = true; });
        picture(unit(7, 'uWat', [128, 128, 128, 255]), 7, 'water.webp', { mip: 1, rep: 1, an: 8 });
        picture(unit(8, 'uCld', [60, 60, 60, 255]), 8, 'cloud.jpg', { grey: 1, mip: 1, rep: 1 });
        picture(unit(9, 'uPap', [128, 128, 128, 255]), 9, 'paper.jpg', { grey: 1, mip: 1, rep: 1 });
        picture(unit(10, 'uCor', [0, 0, 0, 255]), 10, 'corona.jpg', { grey: 1, mip: 1 });
        picture(unit(11, 'uCardT', [0, 0, 0, 0]), 11, 'red.webp', { mip: 1, pre: 1 });
        picture(unit(12, 'uCity', [0, 0, 0, 0]), 12, 'city.webp', { mip: 1 }, function () { cityOK = 1; });
        picture(artTex, 1, 'ink.webp', { mip: 1, pre: 1 }, function () { artOK[0] = 1; });
        langArt();
        mirTex = unit(13, 'uMir', [0, 0, 0, 255]);
        gl.activeTexture(gl.TEXTURE0);
        return true;
      } catch (e) { console.error(e); gl = null; return false; }
    }

    /* what the water mirrors is drawn once into its own picture; the water then only looks it up */
    function mirrorSize() {
      var w = Math.max(1, Math.round(cv.width * 1.06 * mirS)), h = Math.max(1, Math.round(wl * px * mirS));
      if (!mir || (w === mirW && h === mirH)) return;
      mirW = w; mirH = h;
      gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, mirTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, w, h, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, mir); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mirTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
    }
    function unit(n, name, c) {
      var x = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(c));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      put('1i', name, n); return x;
    }
    /* a picture from media/art, decoded before it is handed to the card so the opening does not stumble */
    function picture(x, n, file, o, then) {
      var im = new Image(), tries = 0;
      function put() {
        var T = gl && gl.TEXTURE_2D, f, pot = im.width && !(im.width & (im.width - 1)) && !(im.height & (im.height - 1));
        if (!gl || (n >= 2 && n <= 4 && file !== artFile(n))) return;
        try {
          f = o.grey ? gl.LUMINANCE : gl.RGBA;
          gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(T, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
          gl.texImage2D(T, 0, f, f, gl.UNSIGNED_BYTE, im);
          if (o.rep && (GL2 || pot)) { gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.REPEAT); }
          if (o.mip && (GL2 || pot)) { gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
          if (o.an && aniso) gl.texParameterf(T, aniso.TEXTURE_MAX_ANISOTROPY_EXT, o.an);
          if (then) then();
        } catch (e) { console.error(e); }
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.activeTexture(gl.TEXTURE0);
      }
      im.onload = function () { if (im.decode) im.decode().then(put, put); else put(); };
      im.onerror = function () { if (tries++ < 4) setTimeout(function () { im.src = ART + file + '?' + tries; }, 900 * tries); };
      im.src = ART + file;
    }

    /* Each game's own mark is the face of its moon: the brush wordmark of 还施 in a round of wet ink, the mark and name of 梁·祝
       before a moon seen through weather, the paper letters and the hand of 我要验牌 in a little theatre, the struck-out name of 被遗忘者宣言 in an eclipse. */
    /* three of the marks have a Chinese and a Latin form */
    function artFile(n) { return ['fk', 'theatre', 'lz'][n - 2] + (LR.lang === 'zh' ? '-zh' : '-en') + '.webp'; }
    function langArt() {
      picture(artTex2, 2, artFile(2), { mip: 1 }, function () { artOK[3] = 1; }); picture(artTex3, 3, artFile(3), { mip: 1 }, function () { artOK[2] = 1; });
      picture(artTex4, 4, artFile(4), { mip: 1, pre: 1 }, function () { artOK[1] = 1; });
    }
    /* the frame the reflection opens onto */
    function setFilmTex(i, src) {
      if (!gl || (!src && !posterIm[i])) return false;
      try {
        gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, filmTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src || posterIm[i]);
        gl.activeTexture(gl.TEXTURE0); if (!src) filmTexG = i; return true;
      } catch (e) { gl.activeTexture(gl.TEXTURE0); return false; }
    }
    /* ----- geometry of the moon's path ----- */
    function moonAt(uu) {
      var k = uu / 3, x = lerp(x0, x1, k), y = wl - arcBase - arcH * Math.sin(Math.PI * (0.14 + 0.72 * k));
      return { x: x, y: y };
    }
    function phaseAt(uu) {
      var i = clamp(Math.floor(uu), 0, 2), k = clamp(uu - i, 0, 1);
      return lerp(STOPS[i].a, STOPS[i + 1].a, k);
    }

    /* ----- each game's own page: the same moon and the same water, in that game's weather -----
       还施: an ink moon on paper, the water keeps a beat. 梁·祝: a veiled copper moon, rain on black water.
       一张牌: a great gold moon half out of the water, larger the farther the pointer stands. Forsaken: a black moon, a thin crown of light. */
    function preset(i) {
      var nar = W < 900, land = nar && H < 560, r = land ? H * 0.19 : nar ? Math.min(H * 0.14, W * 0.36) : clamp(H * 0.21, 90, 250), x = W * (land ? 0.70 : nar ? 0.5 : 0.60), gap = Math.max(20, H * 0.035), y;
      y = wl - r - gap;
      i = G[i].look;
      if (i === 0) return { x: x, y: y, r: r, ph: Math.PI, tint: [0.15, 0.17, 0.19, 1], vd: 0, veil: 0, tone: 1, art: artK[0],
        acc: [0.30, 0.33, 0.36, 0], grade: [1.0, 0.99, 0.965, 0.42], rain: 0, haze: 1.6, stars: 0, glint: 0.5 };
      if (i === 1) return { x: x, y: y, r: r, ph: Math.PI, tint: [0, 0, 0, 0], vd: 0, veil: 1, tone: 0, art4: artK[1],
        acc: [1.0, 0.77, 0.47, 0.55], grade: [0.80, 0.86, 0.95, 0.85], rain: 1, haze: 1.8, stars: 0, glint: 0.5 };
      if (i === 2) return { x: x, y: y, r: r, ph: Math.PI, tint: [0.99, 0.85, 0.60, 0.55], vd: 0, veil: 0, tone: 0, art3: artK[2],
        acc: [0.88, 0.66, 0.46, 0.62], grade: [1.04, 0.985, 0.935, 1], rain: 0, haze: 1.0, stars: 0.7, glint: 0.8 };
      return { x: x, y: y, r: r, ph: Math.PI * 0.25, tint: [0, 0, 0, 0], vd: 1, veil: 0, tone: 0, art2: artK[3],
        acc: [0.64, 0.26, 0.19, 0.85], grade: [0.94, 0.885, 0.87, 0.9], rain: 0, haze: 0.8, stars: 1, glint: 0.3 };
    }
    /* where the film comes to rest, under the water */
    function filmRect(i) {
      var asp = FILM[i].asp, nar = W < 900, land = nar && H < 560, fw = nar && !land ? Math.min(W, (H - 330) * asp) : land ? Math.min(W - left * 2 - 150, (H - (FILM[i].n ? 88 : 70)) * asp) : Math.min(Math.min(W * 0.64, 1180), (H - (FILM[i].n ? 296 : 250)) * asp), fh = fw / asp;
      return { x: W / 2, y: land ? Math.round(16 + fh / 2) : Math.round(H * (nar ? (FILM[i].n ? 0.40 : 0.45) : 0.5)) - (!nar && FILM[i].n ? 16 : 0), w: Math.round(fw), h: Math.round(fh) };
    }
    /* kind and status share a line when there is room for both */
    function genreLine() { navR = left + gnavEl.offsetWidth;
      var p = gpGenre && gpGenre.parentNode;
      if (!p) return;
      p.classList.remove('two'); if (gpStatus.offsetTop > gpGenre.offsetTop + 5 || gpGenre.offsetHeight > 30) p.classList.add('two');
    }
    function placeFilm() {
      var F, i, g = GP >= 0 ? GP : 0;
      if (!filmEl || !W) return;
      F = filmRect(g);
      stage.style.left = (F.x - F.w / 2) + 'px'; stage.style.top = (F.y - F.h / 2) + 'px'; stage.style.width = F.w + 'px'; stage.style.height = F.h + 'px';
      i = W < 900 && H < 560; gpUp.style.left = (i ? (F.x - F.w / 2) / 2 + 4 : F.x) + 'px'; gpUp.style.top = (i ? F.y - 31 : F.y - F.h / 2 - 82) + 'px'; stage.classList.toggle('wide', W < 900 && !i);
      gpDown.style.left = (left + (gpBack.offsetWidth || (LR.lang === 'zh' ? 46 : LR.lang === 'en' ? 58 : 76)) + 26) + 'px'; gpDown.style.top = wl + 'px';
    }
    /* the film itself is only asked for once someone starts down toward it: the cut for the page's language, smaller on a small screen or a slow line */
    function filmFile(i) {
      var c = navigator.connection || {}, lo = Math.min(screen.width, screen.height) < 700 || c.saveData || /2g|3g/.test(c.effectiveType || '');
      return 'media/' + FILM[i].src[LR.lang === 'zh' ? 0 : 1] + (lo ? '-720' : '') + '.mp4';
    }
    function wantFilm(i) {
      var url, at;
      if (i < 0) return;
      stage.classList.toggle('shots', !FILM[i].src);
      if (!FILM[i].src) { if (shotG !== i) showShot(i, 0); return; }
      url = filmFile(i);
      if (filmSrcG === i && filmUrl === url) return;
      at = filmSrcG === i ? filmEl.currentTime || 0 : 0;
      filmSrcG = i; filmUrl = url; filmOn = held = filmEnd = blocked = false; filmA = 0; seekShow(0);
      try {
        filmEl.src = url; filmEl.load();
        if (at > 0.5) filmEl.addEventListener('loadedmetadata', function () { if (filmUrl === url) filmEl.currentTime = Math.min(at, filmEl.duration - 1); }, { once: true });
      } catch (e) { }
    }
    /* with its sound; where the browser will not allow that unasked, silently, and the sound is one press away */
    function startFilm() {
      var pr, url = filmUrl;
      held = blocked = false;
      if (filmEnd) { filmEnd = false; filmEl.currentTime = 0; }
      filmEl.muted = mute;
      function no(e) {
        if (!e || e.name !== 'NotAllowedError' || url !== filmUrl || !filmOn) return;
        if (filmEl.muted) { blocked = true; filmState(); return; }
        filmEl.muted = true; pr = filmEl.play(); if (pr && pr.catch) pr.catch(no);
      }
      pr = filmEl.play(); if (pr && pr.catch) pr.catch(no);
      filmState();
    }
    function filmPlay(on) {
      if (on === filmOn) return;
      filmOn = on;
      try { if (on) startFilm(); else { held = blocked = false; filmEl.pause(); } } catch (e) { }
      filmState();
    }
    function toggleFilm() {
      if (!filmOn) return;
      if (filmEl.paused || filmEnd) startFilm(); else { held = true; filmEl.pause(); filmState(); }
    }
    function toggleMute() { mute = !filmEl.muted; filmEl.muted = mute; filmState(); }
    function filmState() {
      stage.classList.toggle('still', filmOn && (held || filmEnd || blocked));
      stSnd.setAttribute('aria-pressed', filmEl.muted ? 'false' : 'true');
      /* the water keeps quiet while a film is speaking */
      if (audio && soundOn) try { audio.g.gain.setTargetAtTime(filmOn && !filmEl.paused && !filmEl.muted ? 0.004 : 0.05, audio.ac.currentTime, 0.5); } catch (e) { }
    }
    function seekShow(k) {
      var s = Math.round(k * (filmEl.duration || 0));
      stSeek.value = Math.round(k * 1000); stSeek.style.setProperty('--p', (k * 100).toFixed(2) + '%');
      stSeek.setAttribute('aria-valuetext', Math.floor(s / 60) + ':' + pad2(s % 60));
    }
    function seekTo(sec) {
      var d = filmEl.duration;
      if (!d) return;
      sec = clamp(sec, 0, d - 0.1); filmEl.currentTime = sec; seekShow(sec / d);
      if (filmEnd) { filmEnd = false; startFilm(); }
    }
    /* the chosen screenshots: one large, the rest in a row beneath it */
    function showShot(i, k) {
      var n = FILM[i].n, im, tok = ++shotTok, b, j;
      function thumb(j) {
        var b = el('button', '', stThumbs), th = el('img', '', b);
        b.type = 'button'; th.alt = ''; th.draggable = false; th.src = FILM[i].shots + (j + 1) + '-s.jpg';
        b.addEventListener('click', function () { showShot(i, j); });
      }
      if (shotG !== i) {
        shotG = i; shotOK = false; shotEl[0].className = shotEl[1].className = '';
        while (stThumbs.firstChild) stThumbs.removeChild(stThumbs.firstChild);
        for (j = 0; j < n; j++) thumb(j);
      }
      shotI = k = (k + n) % n;
      for (j = 0; j < n; j++) { b = stThumbs.children[j]; if (j === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
      labelShots();
      im = shotEl[1 - shotF];
      im.onload = function () {
        if (tok !== shotTok) return;
        shotEl[shotF].className = ''; shotF = 1 - shotF; im.className = 'on'; shotOK = true;
        new Image().src = FILM[i].shots + ((k + 1) % n + 1) + '.jpg';
      };
      im.src = FILM[i].shots + (k + 1) + '.jpg';
    }
    function labelShots() {
      var j;
      if (shotG < 0) return;
      for (j = 0; j < stThumbs.children.length; j++) stThumbs.children[j].setAttribute('aria-label', LR.t('a_shot') + ' ' + (j + 1));
      shotEl[0].alt = shotEl[1].alt = LR.gameName(G[shotG]) + ' · ' + LR.t('a_shot') + ' ' + (shotI + 1);
    }
    function stepShot(d) { if (shotG >= 0 && shotG === GP) showShot(GP, shotI + d); }
    /* what the stage is showing right now, for the water to take back */
    function stageFrame() { return FILM[GP].src ? filmEl : shotEl[shotF]; }
    function fsNow() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
    function toggleFull() {
      var f = stage.requestFullscreen || stage.webkitRequestFullscreen, pr;
      try {
        if (fsNow()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else if (f) { pr = f.call(stage); if (pr && pr.catch) pr.catch(function () { }); }
        else if (GP >= 0 && FILM[GP].src && filmEl.webkitEnterFullscreen) filmEl.webkitEnterFullscreen();
      } catch (e) { }
    }
    function wakeStage() {
      stage.classList.remove('idle'); clearTimeout(idleTimer);
      if (fsNow()) idleTimer = setTimeout(function () { stage.classList.add('idle'); }, 2200);
    }
    function setSink(v) { if (GP < 0 || dv.st) return; sinkT = v; sinkDir = v ? 1 : -1; sinkSnapAt = 0; if (v) wantFilm(GP); }
    function nudgeSink(d) {
      if (GP < 0 || dv.st || sk < 1 || !d) return;
      sinkDir = d > 0 ? 1 : -1; sinkT = clamp(sinkT + d, 0, 1); sinkSnapAt = time + 0.2; if (d > 0) wantFilm(GP);
    }
    function mixP(a, b, k) {
      return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k), ph: lerp(a.ph, b.ph, k), tint: mixA(a.tint, b.tint, k), vd: lerp(a.vd, b.vd, k), veil: lerp(a.veil, b.veil, k), tone: b.tone,
        acc: mixA(a.acc, b.acc, k), grade: mixA(a.grade, b.grade, k), rain: lerp(a.rain, b.rain, k), haze: lerp(a.haze, b.haze, k), stars: lerp(a.stars, b.stars, k), glint: lerp(a.glint, b.glint, k), art: lerp(a.art || 0, b.art || 0, k), art2: lerp(a.art2 || 0, b.art2 || 0, k), art3: lerp(a.art3 || 0, b.art3 || 0, k), art4: lerp(a.art4 || 0, b.art4 || 0, k) };
    }

    /* ----- the big title, drawn into a texture so the water can reflect it ----- */
    function titleName() { return GP >= 0 ? LR.gameName(G[GP]) : LR.t(STOPS[cur].s); }
    function layoutTitle() {
      var name = titleName(), k, top = 96, room, fs, n, i, xc, bottom, g = [], total, w, adv = [], y;
      xc = W - Math.max(58, W * 0.115);
      if (W < 700) xc = W - 44;
      xc -= (LR.sa || 0).r || 0;
      tctx.setTransform(tScale, 0, 0, tScale, 0, 0);
      if (HAN.test(name)) {
        n = name.length; room = wl - top - 30; total = 0;
        for (i = 0; i < n; i++) { adv[i] = name.charAt(i) === '·' ? 0.46 : 1.14; total += adv[i]; }
        fs = clamp(Math.min(room / (total + 0.3), W * 0.105, 132), 40, 132);
        bottom = wl - Math.max(22, fs * 0.30) + fs * 0.07; y = bottom - total * fs;
        for (i = 0; i < n; i++) { g.push({ ch: name.charAt(i), x: xc, y: y + adv[i] * fs / 2 }); y += adv[i] * fs; }
        title = { zh: true, fs: fs, g: g, font: '400 ' + fs + 'px ' + SERIF, top: bottom - total * fs, xc: xc };
      } else {
        name = name.toUpperCase(); n = name.length; room = wl - top - 30;
        fs = clamp(Math.min(W * 0.072, 104), 34, 104);
        for (k = 0; k < 2; k++) {
          tctx.font = '300 ' + fs + 'px ' + SANS; total = 0; g = [];
          for (i = 0; i < n; i++) { w = tctx.measureText(name.charAt(i)).width; g.push({ ch: name.charAt(i), o: total + w / 2 }); total += w + fs * 0.10; }
          total -= fs * 0.10;
          if (total > room) fs = fs * room / total; else break;
        }
        bottom = wl - Math.max(22, fs * 0.30);
        title = { zh: false, fs: fs, g: g, font: '300 ' + fs + 'px ' + SANS, top: bottom - total, xc: xc, total: total };
      }
      title.n = n;
      txt.n = n; txt.dur = (n - 1) * (title.zh ? 0.26 : 0.09) + 1.75;
    }
    function drawTitle(T) {
      var i, g, s0, e, k, sa, Ld, step, sx, a;
      if (!title) return;
      tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, tcv.width, tcv.height);
      tctx.setTransform(tScale, 0, 0, tScale, 0, 0);
      tctx.fillStyle = '#fff'; tctx.strokeStyle = '#fff'; tctx.lineJoin = 'round';
      tctx.textAlign = 'center'; tctx.textBaseline = 'middle'; tctx.font = title.font;
      step = title.zh ? 0.26 : 0.09; Ld = title.fs * 14;
      if (!title.zh) { tctx.save(); tctx.translate(title.xc, title.top); tctx.rotate(Math.PI / 2); }
      for (i = 0; i < title.g.length; i++) {
        g = title.g[i]; s0 = i * step;
        e = ease.inOut(seg(T, s0, s0 + 0.95)); k = ease.out(seg(T, s0 + 0.55, s0 + 1.45)); sa = e > 0 ? 1 - seg(T, s0 + 1.0, s0 + 1.6) : 0;
        if (sa > 0.004) {
          tctx.globalAlpha = sa * 0.95; tctx.lineWidth = Math.max(1.8, title.fs * 0.020);
          if (e < 0.999) { tctx.setLineDash([Ld, Ld]); tctx.lineDashOffset = Ld * (1 - e); } else tctx.setLineDash([]);
          if (title.zh) tctx.strokeText(g.ch, g.x, g.y); else tctx.strokeText(g.ch, g.o, 0);
          tctx.globalAlpha = 1; tctx.globalCompositeOperation = 'destination-out';
          if (title.zh) tctx.fillText(g.ch, g.x, g.y); else tctx.fillText(g.ch, g.o, 0);
          tctx.globalCompositeOperation = 'source-over';
        }
        if (k > 0.004) {
          tctx.globalAlpha = k;
          if (title.zh) tctx.fillText(g.ch, g.x, g.y); else tctx.fillText(g.ch, g.o, 0);
        }
      }
      tctx.setLineDash([]);
      if (!title.zh) tctx.restore();
      tctx.globalAlpha = 1;
      /* a soft halo around the glyphs, kept in a separate channel (black) so the shader can light it */
      try {
        var gx = Math.max(0, Math.floor((title.xc - title.fs * 0.9 - 70) * tScale)), gw = tcv.width - gx;
        if (gw > 0) {
          tctx.save(); tctx.setTransform(1, 0, 0, 1, 0, 0);
          tctx.globalCompositeOperation = 'destination-over';
          tctx.shadowColor = 'rgba(0,0,0,0.85)'; tctx.shadowBlur = Math.max(8, title.fs * 0.16) * tScale;
          tctx.drawImage(tcv, gx, 0, gw, tcv.height, gx, 0, gw, tcv.height);
          tctx.restore();
        }
      } catch (e) {}
      tDirty = true;
    }
    function spaced(str, x, y, gap) {
      var i, ch;
      for (i = 0; i < str.length; i++) { ch = str.charAt(i); tctx.fillText(ch, x, y); x += tctx.measureText(ch).width + gap; }
    }
    function uploadText() {
      if (!gl || !tDirty) return;
      tDirty = false;
      try {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tcv);
        /* smaller copies of the title, for the parts of the water that only show it softly */
        if (GL2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      } catch (e) { if (!s.texErr) { s.texErr = true; console.error(e); } }
    }

    /* ----- content ----- */
    /* Chinese breaks between words, never inside one */
    var segr = null;
    function say(e, str) {
      e.textContent = '';
      if (LR.lang === 'fr') str = str.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1');   /* French marks stay with their word */
      if (LR.lang !== 'zh' || !window.Intl || !Intl.Segmenter) { e.textContent = str; return; }
      segr = segr || new Intl.Segmenter('zh', { granularity: 'word' });
      Array.from(segr.segment(str)).forEach(function (g) {
        if (g.isWordLike && g.segment.length > 1) el('span', 'wd', e).textContent = g.segment; else e.appendChild(document.createTextNode(g.segment));
      });
    }
    /* a line may say where it would rather break */
    function setText(str) {
      textEl.textContent = '';
      if (str.indexOf('|') < 0) say(textEl, str);
      else str.split('|').forEach(function (ph) { el('span', 'ph', textEl).textContent = ph; });
    }
    function fillInfo() {
      var st = STOPS[cur], i;
      srTitle.textContent = LR.t(st.s);
      clearTimeout(infoTimer); infoG = -1;
      setText(cur === 1 || cur === 3 ? '' : LR.t(st.t));
      info.classList.toggle('big', cur === 2);
      fillList();
      root.classList.toggle('g0', cur === 0);
      for (i = 0; i < stopBtn.length; i++) {
        if (i === cur) stopBtn[i].setAttribute('aria-current', 'true'); else stopBtn[i].removeAttribute('aria-current');
      }
    }
    /* news is a column of rows, newest first; contact is a column of names */
    function fillList() {
      var L = LR.lang;
      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      if (cur === 1) NEWS.forEach(function (n, i) {
        var b = el('button', '', listEl); b.type = 'button';
        el('span', 'rd', b).textContent = n.d; el('span', 'rt', b).textContent = n.t[L];
        b.addEventListener('click', function () { openNews(i); });
      });
      else if (cur === 3) {
        row(MAIL, 'mailto:' + MAIL).setAttribute('aria-label', LR.t('w_mail') + ' ' + MAIL);
        LINKS.forEach(function (n) { var a = row(L === 'zh' && n.zh || n.n, n.u); a.target = '_blank'; a.rel = 'noopener'; });
      }
      listEl.classList.toggle('links', cur === 3);
      function row(name, url) {
        var a = el('a', 'lk', listEl); a.href = url; a.draggable = false;
        el('span', 'rt', a).textContent = name;
        a.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') touchWater(a); }); a.addEventListener('focus', function () { touchWater(a); });
        a.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><path d="M2 8L8 2M3.2 2H8V6.8"/></svg>');
        return a;
      }
    }
    /* a link touched is a fingertip on the water */
    function touchWater(a) {
      var r = a.getBoundingClientRect(), c = root.getBoundingClientRect(), k;
      if (done && !dv.st && GP < 0) k = LR.K || 1; drop((r.right - c.left) / k - 12, Math.max(wl + 20, (r.top - c.top + r.height / 2) / k), 0.26);
    }
    /* one piece of news: the waterline is drawn up toward the top, and the piece is read on the water under it */
    function fillArt() {
      var n = NEWS[rdI], L = LR.lang, i;
      if (!n) return;
      artDate.textContent = n.d; artTitle.textContent = n.t[L];
      while (artBody.firstChild) artBody.removeChild(artBody.firstChild);
      for (i = 0; i < n.b[L].length; i++) say(el('p', '', artBody), n.b[L][i]);
      if (n.moons) {
        var ms = el('div', 'art-moons', artBody);
        G.forEach(function (g, j) {
          var b = el('button', '', ms), im = el('img', '', b); b.type = 'button';
          im.alt = ''; im.width = im.height = 88; im.draggable = false; im.src = ART + 'face-' + (G[j].look + 1) + (G[j].look && L !== 'zh' ? '-en' : '') + '.webp';
          el('span', HAN.test(LR.gameName(g)) ? '' : 'lat', b).textContent = LR.gameName(g);
          b.addEventListener('click', function () { toGame(j); });
        });
      }
      var nx = (rdI + 1) % NEWS.length, nb = el('button', 'art-next', artBody); nb.type = 'button';
      el('span', 'rd', nb).textContent = NEWS[nx].d; el('span', 'rt', nb).textContent = NEWS[nx].t[L];
      nb.addEventListener('click', function () { turnNews(nx); });
      artEl.scrollTop = 0;
    }
    function openNews(i) {
      if (!done || GP >= 0 || dv.st || cur !== 1 || dragging || rdT) return;
      rdI = i; fillArt(); rdT = 1; hoverOff(-1); bell(-1);
      root.classList.add('reading'); root.classList.remove('near');
      try { rdBack.focus({ preventScroll: true }); } catch (e) { }
    }
    function turnNews(i) {
      if (!rdT || artEl.classList.contains('chg')) return;
      artEl.classList.add('chg'); drop(W * 0.5, wl + 40, 0.3); bell(-1);
      setTimeout(function () { rdI = i; fillArt(); void artEl.offsetWidth; artEl.classList.remove('chg'); try { rdBack.focus({ preventScroll: true }); } catch (e) { } }, LR.reduced ? 0 : 420);
    }
    /* from a piece of news to a game: the water comes down, the four moons return, and the one asked for is entered */
    function toGame(i) {
      if (!rdT) return;
      closeNews(); go(0);
      setTimeout(function () { enterGame(i); }, LR.reduced ? 0 : 1900);
    }
    function closeNews() {
      if (!rdT) return;
      rdT = 0; bell(-1); root.classList.remove('reading');
      try { if (listEl.children[rdI]) listEl.children[rdI].focus({ preventScroll: true }); } catch (e) { }
    }
    /* the lines on the left give way to one sentence of the game being looked at */
    function infoGame(i) {
      if (infoG === i) return;
      infoG = i; clearTimeout(infoTimer);
      info.classList.add('chg');
      infoTimer = setTimeout(function () {
        setText(infoG >= 0 ? G[infoG].hook[LR.lang] : LR.t(STOPS[cur].t));
        void info.offsetWidth; info.classList.remove('chg');
      }, LR.reduced ? 0 : 300);
    }
    function fillGame() {
      var g, i, L = LR.lang;
      if (GP < 0) return;
      g = G[GP];
      gpSr.textContent = LR.gameName(g);
      gpIdx.firstChild.textContent = pad2(GP + 1); gpIdx.lastChild.textContent = pad2(G.length);
      gpGenre.textContent = g.genre[L]; say(gpHook, g.hook[L]); say(gpBlurb, g.blurb[L]);
      gpStatus.textContent = LR.t('status') + (g.working ? ' · ' + LR.t('working') : '');
      genreLine();
      gpEl.style.setProperty('--acc', 'rgb(' + g.accent.join(',') + ')');
      for (i = 0; i < 4; i++) { if (i === GP) gnBtn[i].setAttribute('aria-current', 'true'); else gnBtn[i].removeAttribute('aria-current'); }
      gpDown.querySelector('span').textContent = LR.t(FILM[GP].k); stReal.textContent = LR.t('w_real');
      placeFilm();
    }
    function fillStatic() {
      var i, b;
      for (i = 0; i < stopBtn.length; i++) stopBtn[i].querySelector('.s').textContent = LR.t(STOPS[i].s);
      for (i = 0; i < 4; i++) {
        b = LR.gameName(G[i]);
        gName[i].textContent = b; gBtn[i].setAttribute('aria-label', b);
        gName[i].classList.toggle('lat', !HAN.test(b));
        gnBtn[i].querySelector('.s').textContent = b;
      }
      gpBack.querySelector('span').textContent = LR.t('w_back'); gpUp.querySelector('span').textContent = LR.t('w_up');
      rdBack.querySelector('span').textContent = LR.t('w_back');
      stPlay.setAttribute('aria-label', LR.t('a_play')); stSnd.setAttribute('aria-label', LR.t('a_snd'));
      stSeek.setAttribute('aria-label', LR.t('a_seek')); stFull.setAttribute('aria-label', LR.t('a_full'));
      labelShots();
      flipBtn.setAttribute('aria-label', LR.t('w_flip'));
      flipTop.textContent = LR.t(topTone ? 'w_clear' : 'w_dream');
      flipBot.textContent = LR.t(topTone ? 'w_dream' : 'w_clear');
      soundBtn.setAttribute('aria-label', LR.t('w_sound') + ' · ' + LR.t(soundOn ? 'w_on' : 'w_off')); soundBtn.title = LR.t('w_sound');
      soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      skipBtn.textContent = LR.t('skip');
    }
    function faces() {
      var top = GP >= 0 ? preset(GP).tone > 0.5 && !sunk : !!topTone, bot = GP >= 0 ? top : tone[3] > 0.5;
      root.classList.toggle('top-day', top);
      root.classList.toggle('bot-day', bot);
      logoN.el.style.opacity = top ? 0 : 1; logoD.el.style.opacity = top ? 1 : 0;
      if (LR.app.cur === s) LR.app.chrome(top ? 'ink' : 'mist', bot ? 'ink' : 'mist');
    }

    /* ----- the games: four moons over one water ----- */
    function hoverOn(i, quiet) {
      var k;
      if (hoverGame === i || GP >= 0 || dv.st) return;
      hoverGame = i; lastOn[i] = Date.now();
      for (k = 0; k < 4; k++) gBtn[k].classList.toggle('on', k === i);
      glEl.classList.add('hov');
      if (!quiet && GM[i]) drop(GM[i].x, wl + 18, 0.30);
      if (done && cur === 0) infoGame(i);
    }
    function hoverOff(i) {
      if (i >= 0 && hoverGame !== i) return;
      if (hoverGame >= 0) gBtn[hoverGame].classList.remove('on');
      hoverGame = -1; glEl.classList.remove('hov');
      if (infoG >= 0 && txt.state !== 'out' && GP < 0 && !dv.st) infoGame(-1); else if (infoG >= 0) { clearTimeout(infoTimer); infoG = -1; }
    }
    function placeGames() {
      var i, b, n, g, bw, top, narrow = W < 900;
      if (!glEl) return;
      glEl.classList.toggle('nar', narrow); glEl.classList.toggle('tight', !narrow && GM[3].y - GM[2].y < GM[2].r && GM[3].x - GM[2].x < 135);
      for (i = 0; i < 4; i++) {
        b = gBtn[i]; n = gName[i];
        g = GM[i]; bw = Math.max(g.r * 2 + 28, narrow ? 70 : 84); top = g.y - g.r - 12;
        b.style.left = (g.x - bw / 2) + 'px'; b.style.width = bw + 'px'; b.style.top = top + 'px'; b.style.height = (wl - 4 - top) + 'px';
        n.style.top = (g.r * 2 + 12 + (narrow ? 12 : 24)) + 'px';
      }
    }

    /* ----- going into a moon, and coming back out ----- */
    function setTones(a, b) { tone[0] = tone[1] = a; tone[2] = tone[3] = b; wipeTop = wipeBot = 1; wiping = false; }
    function startTitle() {
      if (LR.reduced) { txt.state = 'idle'; layoutTitle(); drawTitle(99); } else { txt.state = 'in'; txt.t = 0; layoutTitle(); drawTitle(0); }
      textA = 1; textDy = 0;
    }
    function arrive() {
      var p, i;
      GP = dv.i; gpFrom = GP; sk = 1; beatT = 0; beatN = 0; sinkT = sinkS = 0; sunk = false; sinkHold = null;
      p = preset(GP); setTones(p.tone, p.tone);
      for (i = 0; i < 32; i++) drops[i] = 0;
      hoverOff(-1); for (i = 0; i < 4; i++) hov[i] = 0;
      fillGame(); startTitle();
      root.classList.remove('diving'); root.classList.add('gp', 'arr');
      faces();
      dv.st = 2; dv.t = 0;
      try { gnBtn[GP].focus({ preventScroll: true }); } catch (e) { }
    }
    function surface() {
      var i = GP;
      GP = -1; setTones(topTone, 1 - topTone); sinkT = sinkS = 0; sunk = false; sinkHold = null; filmPlay(false);
      for (i = 0; i < 32; i++) drops[i] = 0;
      for (i = 0; i < 4; i++) hov[i] = i === dv.i ? 1 : 0;
      fillInfo(); startTitle();
      root.classList.remove('gp', 'leaving', 'arr');
      faces();
      dv.st = 4; dv.t = 0;
      try { gBtn[dv.i].focus({ preventScroll: true }); } catch (e) { }
    }
    function enterGame(i) {
      if (!done || dv.st || GP >= 0 || cur !== 0) return;
      dv.i = i; bell(i);
      clearTimeout(infoTimer); infoG = -1;
      if (LR.reduced) { arrive(); dv.st = 0; return; }
      dv.st = 1; dv.t = 0;
      root.classList.add('diving');
    }
    function leaveGame() {
      if (dv.st || GP < 0) return;
      dv.i = GP; bell(-1); clearTimeout(gpTimer); sinkT = 0; sinkSnapAt = 0;
      if (LR.reduced) { surface(); dv.st = 0; return; }
      dv.st = 3; dv.t = 0;
      root.classList.add('leaving');
    }
    function swapGame(j) {
      var a, b;
      j = clamp(j, 0, 3);
      if (dv.st || GP < 0 || j === GP || sk < 0.55) return;
      a = preset(GP); b = preset(j);
      /* leaving from under the water: the frame the film stopped on rises with the page */
      if (filmA > 0.5 && filmTexG === GP) setFilmTex(GP, stageFrame());
      filmPlay(false); filmA = 0;
      if (gnBtn.indexOf(document.activeElement) >= 0 || stage.contains(document.activeElement)) try { gnBtn[j].focus({ preventScroll: true }); } catch (e) { }
      gpFrom = GP; GP = j; sk = LR.reduced ? 1 : 0; beatT = 0; beatN = 0; bell(j); sinkT = 0; sinkSnapAt = 0; if (LR.reduced) sinkS = 0;
      if (a.tone !== b.tone && !LR.reduced) { tone[0] = tone[2] = a.tone; tone[1] = tone[3] = b.tone; wipeTop = wipeBot = 0; wiping = true; }
      else setTones(b.tone, b.tone);
      txt.state = 'out'; txt.t = 0;
      root.classList.remove('arr'); root.classList.add('gpchg');
      clearTimeout(gpTimer);
      gpTimer = setTimeout(function () { fillGame(); faces(); void gpEl.offsetWidth; root.classList.remove('gpchg'); }, LR.reduced ? 0 : 380);
      if (LR.reduced) { txt.state = 'idle'; layoutTitle(); drawTitle(99); textA = 1; textDy = 0; }
    }

    /* ----- the address: every section, game, film and piece of news has its own, and "back" goes one step up ----- */
    var SEC = ['', 'news', 'studio', 'contact'], SLUG = ['forsaken-manifesto', 'liang-zhu', 'in-kind', 'one-big-card'], addr = null, want = null, wantAt = 0, addrL = '';
    function where() {
      if (rdT) return 'news/' + (rdI + 1);
      if (dv.st === 1) return SLUG[dv.i];
      if (GP >= 0 && dv.st !== 3) return SLUG[GP] + (sunk && sinkT > 0.5 ? '/film' : '');
      return SEC[cur];
    }
    function readAddr() {
      var h = (location.hash || '').replace(/^#\/?/, '').split('/'), g = SLUG.indexOf(h[0]), c = Math.max(0, SEC.indexOf(h[0])), n = c === 1 ? parseInt(h[1], 10) : 0;
      if (g >= 0) return { sec: 0, g: g, film: h[1] === 'film', n: 0, a: SLUG[g] + (h[1] === 'film' ? '/film' : '') };
      n = n >= 1 && n <= NEWS.length ? n : 0;
      return { sec: c, g: -1, film: false, n: n, a: n ? 'news/' + n : SEC[c] };
    }
    function level(a) { return a.indexOf('/') > 0 ? (a.indexOf('news') === 0 ? 1 : 2) : SLUG.indexOf(a) >= 0 ? 1 : 0; }
    function nameTab() {
      var st = LR.lang === 'zh' ? '梦清工作室' : LR.lang === 'fr' ? 'Rêverie Limpide' : 'Limpid Reverie', g = SLUG.indexOf(addr.split('/')[0]), n = addr.indexOf('news/') === 0;
      addrL = LR.lang;
      document.title = g >= 0 ? LR.gameName(G[g]) + ' — ' + st : n && NEWS[rdI] ? NEWS[rdI].t[LR.lang] + ' — ' + st : addr ? LR.t(STOPS[cur].s) + ' — ' + st : LR.lang === 'zh' ? '梦清工作室 · Limpid Reverie' : st;
    }
    function keepAddr() {
      var w, o, h, l, p;
      if (!done) return;
      if (want) { stepTo(); return; }
      w = where();
      if (w === addr) { if (addrL !== LR.lang) nameTab(); return; }
      o = addr; addr = w; nameTab();
      if (o === null) return;
      try {
        h = history.state || {}; l = level(w); p = level(o); w = w ? '#' + w : location.pathname + location.search;
        if (l > p) history.pushState({ up: o, top: h.up }, '', w);
        else if (l < p && h.up === addr) history.back();
        else if (l < p && p === 2 && h.top === addr) history.go(-2);
        else history.replaceState(l === p ? h : {}, '', w);
      } catch (e) { }
    }
    /* walk to the page an address asks for, one step at a time, the way a hand would */
    function stepTo() {
      if (where() === want.a) { addr = want.a; nameTab(); want = null; return; }
      if (time > want.end) { want = null; return; }
      if (dv.st || time < wantAt) return;
      wantAt = time + (LR.reduced ? 0.05 : 0.5);
      if (rdT) { if (want.n) turnNews(want.n - 1); else { closeNews(); wantAt = time + (LR.reduced ? 0.05 : want.g >= 0 ? 1.6 : 0.9); } }
      else if (GP >= 0) { if (want.g === GP) setSink(want.film ? 1 : 0); else if (want.g >= 0) swapGame(want.g); else leaveGame(); }
      else if (cur !== want.sec) { go(want.sec); wantAt = time + (LR.reduced ? 0.05 : 1.3); }
      else if (want.g >= 0) enterGame(want.g);
      else if (want.n) openNews(want.n - 1);
    }
    function follow() { if (!done) return; want = readAddr(); want.end = time + 9; wantAt = 0; if (soundOn) wantAt = time + 0.05; }
    /* someone came by a link to one page: no opening, straight there */
    function landAt() {
      var a = readAddr();
      if (!a.a) return false;
      finishIntro(); cur = a.sec; u = uTarget = cur; fillInfo(); faces();
      txt.state = 'idle'; layoutTitle(); drawTitle(99); textA = 1; textDy = 0;
      if (a.g >= 0) { dv.i = a.g; arrive(); if (LR.reduced) dv.st = 0; }
      addr = where(); nameTab();
      if (addr !== a.a) { want = a; want.end = 12; wantAt = a.g >= 0 ? 2.2 : 0.9; }
      return true;
    }
    function drop(x, y, a) {
      var o = dropI * 4; dropI = (dropI + 1) % 8;
      drops[o] = x; drops[o + 1] = Math.max(y, wl + 2); drops[o + 2] = time; drops[o + 3] = LR.reduced ? 0 : a;
    }
    function go(i, quiet) {
      if (rdT) return;
      i = clamp(i, 0, 3); uTarget = i;
      if (i === cur) return;
      var af = document.activeElement;
      if (af && (stopsEl.contains(af) || glEl.contains(af) || listEl.contains(af))) try { stopBtn[i].focus({ preventScroll: true }); } catch (e) { }
      cur = i; hoverOff(-1);
      txt.state = 'out'; txt.t = 0;
      info.classList.add('chg');
      clearTimeout(swapTimer);
      swapTimer = setTimeout(function () { fillInfo(); void info.offsetWidth; info.classList.remove('chg'); }, LR.reduced ? 0 : 360);
      if (!quiet) { var m = moonAt(i); drop(m.x, wl + 14, 0.55); if (title) drop(title.xc, wl + 26, 0.32); }
      bell(i);
      if (LR.reduced) { txt.state = 'idle'; layoutTitle(); drawTitle(99); textA = 1; textDy = 0; }
    }
    function flip() {
      if (!done || GP >= 0 || dv.st || rdT) return;
      topTone = topTone ? 0 : 1;
      tone[0] = tone[1]; tone[1] = topTone; tone[2] = tone[3]; tone[3] = 1 - topTone;
      wipeTop = wipeBot = LR.reduced ? 1 : 0; wiping = !LR.reduced;
      if (LR.reduced) { tone[0] = tone[1]; tone[2] = tone[3]; }
      drop(W * 0.5, wl + 6, 0.5);
      fillStatic(); faces(); bell(-1);
    }

    /* ----- sound: off until asked for ----- */
    function startAudio() {
      try {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        var ac = new AC(), len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), i, last = 0, w;
        for (i = 0; i < len; i++) { w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
        for (i = 0; i < 4000; i++) { w = i / 4000; d[i] = d[i] * w + d[len - 4000 + i] * (1 - w); }
        var src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
        src.buffer = buf; src.loop = true; src.loopEnd = (len - 4000) / ac.sampleRate;
        lp.type = 'lowpass'; lp.frequency.value = 520; g.gain.value = 0;
        lfo.frequency.value = 0.09; lg.gain.value = 0.018; lfo.connect(lg); lg.connect(g.gain);
        src.connect(lp); lp.connect(g); g.connect(ac.destination); src.start(); lfo.start();
        audio = { ac: ac, g: g };
        return true;
      } catch (e) { audio = null; return false; }
    }
    function setSound(on) {
      if (on && !audio && !startAudio()) on = false;
      soundOn = on;
      if (audio) {
        try {
          if (on && audio.ac.state === 'suspended') audio.ac.resume();
          audio.g.gain.cancelScheduledValues(audio.ac.currentTime);
          audio.g.gain.setTargetAtTime(on ? 0.05 : 0, audio.ac.currentTime, 0.6);
        } catch (e) { }
      }
      fillStatic();
    }
    function bell(i) {
      if (!soundOn || !audio) return;
      try {
        var ac = audio.ac, t = ac.currentTime, f = i < 0 ? 196 : [293.66, 349.23, 440, 392][i], k, o, g;
        for (k = 0; k < 2; k++) {
          o = ac.createOscillator(); g = ac.createGain();
          o.type = 'sine'; o.frequency.value = f * (k ? 2.005 : 1);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k ? 0.012 : 0.04, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0004, t + 3.2);
          o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 3.3);
        }
      } catch (e) { }
    }

    /* ----- intro: the logo is drawn, then steps aside for the moon ----- */
    var I = { logoEnd: 3.6, glide0: 4.0, glide1: 5.3, rise0: 4.5, rise1: 7.0, wipe0: 5.2, wipe1: 6.9, text0: 5.8 };
    function placeLogo(k) {
      var e = ease.inOut(k), sc = lerp(1, corner.w / cRect.w, e);
      logoEl.style.transform = 'translate(' + lerp(0, corner.x - cRect.x, e).toFixed(2) + 'px,' + lerp(0, corner.y - cRect.y, e).toFixed(2) + 'px) scale(' + sc.toFixed(5) + ')';
      logoEl.classList.toggle('cmp', k > 0);   /* on its way to the corner the moon and the water marks fade: only the two names stay */
    }
    function finishIntro() {
      introLogo.finish();
      done = true; introT = 99; riseK = 1; moonA = 1;
      placeLogo(1);
      tone[0] = tone[1] = topTone; tone[2] = tone[3] = 1 - topTone; wipeTop = wipeBot = 1; wiping = false;
      if (txt.state === 'wait') { txt.state = 'idle'; layoutTitle(); drawTitle(99); textA = 1; textDy = 0; }
      root.classList.add('ready'); skipBtn.hidden = true;
      faces();
    }
    function introFrame(dt) {
      introT += dt;
      var T = introT;
      if (T < I.logoEnd + 0.05) introLogo.set(Math.min(4.8, T * 4.8 / I.logoEnd));
      else if (introLogo.prepared) introLogo.finish();
      placeLogo(seg(T, I.glide0, I.glide1));
      riseK = ease.out4(seg(T, I.rise0, I.rise1));
      moonA = seg(T, I.rise0, I.rise0 + 0.5);
      tone[2] = 0; tone[3] = 1 - topTone; wipeBot = ease.inOut(seg(T, I.wipe0, I.wipe1));
      if (wipeBot > 0.5 && !root.classList.contains('bot-day')) faces();
      if (txt.state === 'wait' && T >= I.text0) { txt.state = 'in'; txt.t = 0; layoutTitle(); textA = 1; textDy = 0; root.classList.add('ready'); }
      if (T >= I.rise1 && txt.state !== 'wait') finishIntro();
    }

    s.build = function (r) {
      root = r; built = true;
      cv = el('canvas', 'layer', root);
      if (!initGL()) {
        var c2 = el('canvas', 'layer', root); root.removeChild(cv); root.insertBefore(c2, root.firstChild); cv = c2; ctx2 = cv.getContext('2d');
      }
      FILM.forEach(function (f, i) { var im = new Image(); im.onload = function () { posterIm[i] = im; }; im.src = f.poster; });
      tcv = document.createElement('canvas'); tctx = tcv.getContext('2d');

      logoEl = el('div', 'sy-logo', root);
      root.classList.toggle('gl', !!gl);
      logoN = LR.mountLogo(el('div', 'sy-lg', logoEl), 'night');
      logoD = LR.mountLogo(el('div', 'sy-lg', logoEl), 'day');
      logoD.el.style.opacity = 0;
      introLogo = new LR.LogoIntro(logoN);

      info = el('div', 'sy-info', root);
      srTitle = el('h2', 'sy-sr', info);
      textEl = el('p', 'sy-text', info);
      listEl = el('div', 'sy-list', info);
      artEl = el('article', 'sy-art', root);
      var ah = el('div', 'art-head', artEl);
      artDate = el('p', 'art-date', ah); artTitle = el('h3', 'art-title', ah); artBody = el('div', 'art-body', artEl);
      rdBack = el('button', 'rd-back', root); rdBack.type = 'button'; el('i', '', rdBack); el('span', '', rdBack);
      rdBack.addEventListener('click', closeNews);

      /* the four games as moons: one button over each */
      glEl = el('div', 'sy-gl', root);
      G.forEach(function (g, i) {
        var b = el('button', '', glEl); b.type = 'button';
        gName[i] = el('span', 'gn', b);
        b.addEventListener('pointerenter', function () { hoverOn(i); }); b.addEventListener('focus', function () { hoverOn(i, true); });
        b.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hoverOff(i); }); b.addEventListener('blur', function () { hoverOff(i); });
        b.addEventListener('pointerdown', function (e) { lastPT = e.pointerType || 'mouse'; });
        b.addEventListener('click', function () {
          enterGame(i);
        });
        gBtn[i] = b;
      });

      /* a game's own page */
      gpEl = el('article', 'sy-gp', root);
      var top = el('div', 'gp-top', gpEl), bot = el('div', 'gp-bot', gpEl);
      gpSr = el('h2', 'sy-sr', top);
      gpIdx = el('p', 'gp-idx', top); el('b', '', gpIdx); el('i', '', gpIdx); el('span', '', gpIdx); gpIdx.setAttribute('aria-hidden', 'true');
      var gline = el('p', 'gp-genre', top);
      gpGenre = el('span', '', gline); gpStatus = el('span', 'st', gline);
      gpHook = el('p', 'gp-hook', top);
      gpBlurb = el('p', 'gp-blurb', bot);
      gpCtl = el('div', 'gp-pan', root);
      gpBack = el('button', 'gp-back', gpCtl); gpBack.type = 'button'; el('i', '', gpBack); el('span', '', gpBack);
      gpBack.addEventListener('click', leaveGame);
      /* under the moon, a thread into the water: down to the film; beside the film, one back up */
      gpDown = el('button', 'gp-down', gpCtl); gpDown.type = 'button'; el('i', '', gpDown); el('span', '', gpDown);
      gpDown.addEventListener('click', function () { setSink(1); });
      stage = el('div', 'sy-stage', root); stMedia = el('div', 'st-m', stage);
      filmEl = el('video', 'sy-film', stMedia); filmEl.playsInline = true;
      filmEl.setAttribute('playsinline', ''); filmEl.setAttribute('preload', 'none'); filmEl.tabIndex = -1;
      shotEl = [el('img', '', stMedia), el('img', '', stMedia)]; shotEl[0].draggable = shotEl[1].draggable = false;
      stPlay = el('button', 'st-play', stage); stPlay.type = 'button';
      stPlay.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><circle cx="20" cy="20" r="19.5"/><path d="M16.5 13.5L27 20L16.5 26.5Z"/></svg>';
      stCtl = el('div', 'st-c', stage);
      stReal = el('span', 'st-real', stCtl);
      stSeek = el('input', 'st-seek', stCtl); stSeek.type = 'range'; stSeek.min = 0; stSeek.max = 1000; stSeek.step = 1; stSeek.value = 0;
      stThumbs = el('div', 'st-th', stCtl);
      stSnd = el('button', 'st-b st-snd', stCtl); stSnd.type = 'button';
      stSnd.innerHTML = '<svg viewBox="0 0 22 10" width="22" height="10" aria-hidden="true"><path class="w0" d="M1 5H21"/><path class="w1" d="M1 5C3.5 5 3.5 1.5 6 1.5S8.5 8.5 11 8.5S13.5 1.5 16 1.5S18.5 5 21 5"/></svg>';
      stFull = el('button', 'st-b st-full', stCtl); stFull.type = 'button';
      stFull.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M.5 4V.5H4M8 .5H11.5V4M11.5 8V11.5H8M4 11.5H.5V8"/></svg>';
      stage.classList.toggle('nofs', !(stage.requestFullscreen || stage.webkitRequestFullscreen));
      stage.classList.toggle('nofsv', !filmEl.webkitEnterFullscreen);
      stPlay.addEventListener('click', toggleFilm); stSnd.addEventListener('click', toggleMute); stFull.addEventListener('click', toggleFull);
      /* a mouse click does not keep the focus here, so Space goes on meaning pause; the keyboard keeps its place */
      [stSnd, stFull].forEach(function (b) { b.addEventListener('click', function (e) { if (e.detail) b.blur(); }); });
      stSeek.addEventListener('input', function () { seekTo(stSeek.value / 1000 * (filmEl.duration || 0)); });
      stMedia.addEventListener('click', function (e) {
        var b;
        if (GP < 0 || Date.now() - swipedAt < 400) return;
        if (FILM[GP].src) toggleFilm();
        else { b = stMedia.getBoundingClientRect(); stepShot(e.clientX < b.left + b.width * 0.4 ? -1 : 1); }
      });
      filmEl.addEventListener('timeupdate', function () { if (filmEl.duration) seekShow(filmEl.currentTime / filmEl.duration); });
      filmEl.addEventListener('ended', function () { filmEnd = true; if (GP >= 0) setFilmTex(GP); filmState(); });
      ['play', 'pause', 'volumechange'].forEach(function (n) { filmEl.addEventListener(n, filmState); });
      stage.addEventListener('pointermove', wakeStage); stage.addEventListener('pointerdown', wakeStage);
      ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { document.addEventListener(n, function () { stage.classList.toggle('fs', !!fsNow()); wakeStage(); }); });
      gpUp = el('button', 'gp-up', root); gpUp.type = 'button'; el('i', '', gpUp); el('span', '', gpUp);
      gpUp.addEventListener('click', function () { setSink(0); });
      gnavEl = el('nav', 'sy-gnav', root);
      G.forEach(function (g, i) {
        var b = el('button', '', gnavEl); b.type = 'button';
        el('i', '', b); el('span', 's', b);
        b.addEventListener('click', function () { swapGame(i); });
        gnBtn[i] = b;
      });

      stopsEl = el('nav', 'sy-stops', root);
      STOPS.forEach(function (st, i) {
        var b = el('button', 'sy-stop', stopsEl); b.type = 'button';
        el('i', '', b);
        el('span', 'm', b).innerHTML = '<svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" stroke-width=".7" opacity=".55"/><path fill="currentColor" d="' +
          ['M5 1A4 4 0 0 1 5 9A2.5 4 0 0 0 5 1Z', 'M5 1A4 4 0 0 1 5 9Z', 'M5 1A4 4 0 0 1 5 9A4 4 0 0 1 5 1Z', 'M5 1A4 4 0 0 0 5 9Z'][i] + '"/></svg>';
        el('span', 's', b);
        b.addEventListener('click', function () { if (GP < 0 && !dv.st) go(i); });
        stopBtn.push(b);
      });

      flipBtn = el('button', 'sy-flip', root); flipBtn.type = 'button';
      flipTop = el('span', 'ft', flipBtn); flipBot = el('span', 'fb', flipBtn);
      flipBtn.addEventListener('click', flip);
      soundBtn = el('button', 'sy-sound', root); soundBtn.type = 'button';
      soundBtn.innerHTML = '<svg viewBox="0 0 22 10" width="22" height="10" aria-hidden="true"><path class="w0" d="M1 5H21"/><path class="w1" d="M1 5C3.5 5 3.5 1.5 6 1.5S8.5 8.5 11 8.5S13.5 1.5 16 1.5S18.5 5 21 5"/></svg>';
      soundBtn.addEventListener('click', function () { setSound(!soundOn); });
      skipBtn = el('button', 'sy-skip', root); skipBtn.type = 'button';
      skipBtn.addEventListener('click', function () { if (!done) finishIntro(); });
      cursor = el('div', 'sy-cursor', root); cursor.setAttribute('aria-hidden', 'true');

      /* a finger drawn across the screen turns the page: the four sections, or the four games */
      var sw = null;
      root.addEventListener('pointerdown', function (e) {
        var g = e.target;
        sw = e.pointerType === 'touch' && e.isPrimary && done && !dv.st && !rdT && !fsNow() && (sinkT < 0.02 || sinkT > 0.98) && g.tagName !== 'INPUT' ? { x: e.clientX, y: e.clientY, t: Date.now() } : null;
      }, true);
      root.addEventListener('pointerup', function (e) {
        var s0 = sw, dx, dy, ax, ay;
        sw = null;
        if (!s0 || e.pointerType !== 'touch' || dragging || rdT || dv.st || Date.now() - s0.t > 900) return;
        dx = e.clientX - s0.x; dy = e.clientY - s0.y; ax = Math.abs(dx); ay = Math.abs(dy);
        if (ax > 44 && ax > ay * 1.4) { if (GP >= 0) { if (sinkT > 0.5 && !FILM[GP].src && stage.contains(e.target)) stepShot(dx < 0 ? 1 : -1); else swapGame(GP + (dx < 0 ? 1 : -1)); } else go(cur + (dx < 0 ? 1 : -1)); }
        else if (GP < 0 && ay > 56 && ay > ax * 1.4) go(cur + (dy < 0 ? 1 : -1));
      }, true);
      root.addEventListener('pointercancel', function () { sw = null; }, true);
      root.addEventListener('pointerdown', function (e) {
        var p = pt(root, e), m, dx, dy;
        if (e.target.closest && e.target.closest('button, a, input')) return;
        if (!done) { finishIntro(); return; }
        if (dv.st || rdT) return;
        hoverOff(-1);
        if (GP >= 0 && sk >= 1) { sinkHold = { x: p.x, y: p.y, t: sinkT, id: e.pointerId, moved: false }; sinkSnapAt = 0; }
        m = moonAt(u); dx = p.x - m.x; dy = p.y - m.y;
        if (GP < 0 && dx * dx + dy * dy < Math.pow(moonR * 1.35 + 14, 2) && gkA < 0.3) {
          dragging = true; dragDx = dx; root.classList.add('drag');
          try { root.setPointerCapture(e.pointerId); } catch (er) { }
          e.preventDefault();
        } else if (p.y > wl && sinkS < 0.03 && rdS < 0.03) drop(p.x, p.y, 1);
      });
      root.addEventListener('pointermove', function (e) {
        var p = pt(root, e), uu, n, dx, dy;
        cx = p.x; cy = p.y; cursorOn = e.pointerType !== 'touch';
        if (sinkHold && e.pointerType === 'mouse' && e.buttons === 0) release();
        if (sinkHold && GP >= 0 && !dv.st) {
          dy = sinkHold.y - p.y; dx = p.x - sinkHold.x;
          /* sideways over the screenshots: the next one, or the one before */
          if (!sinkHold.moved && sinkT === 1 && FILM[GP].n && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) { stepShot(dx < 0 ? 1 : -1); swipedAt = Date.now(); sinkHold = null; return; }
          if (fsNow() || (!sinkHold.moved && Math.abs(dx) > Math.abs(dy))) return;
          if (sinkHold.moved || Math.abs(dy) > 6) {
            if (!sinkHold.moved) { sinkHold.moved = true; if (dy > 0) wantFilm(GP); try { root.setPointerCapture(e.pointerId); } catch (er) { } }
            n = clamp(sinkHold.t + dy / (H * 0.5), 0, 1); if (n !== sinkT) sinkDir = n > sinkT ? 1 : -1; sinkT = n;
          }
          return;
        }
        if (dragging) {
          uu = clamp((p.x - dragDx - x0) / (x1 - x0), 0, 1) * 3; u = uTarget = uu;
          n = Math.round(uu); if (n !== cur) go(n, true);
          return;
        }
        if (done) {
          var m = moonAt(u); dx = p.x - m.x; dy = p.y - m.y;
          root.classList.toggle('near', GP < 0 && !dv.st && !rdT && dx * dx + dy * dy < Math.pow(moonR * 1.35 + 14, 2) && gkA < 0.3);
        }
        if (p.y > wl + 4 && done && !dv.st && sinkS < 0.03 && rdS < 0.03) {
          if (!lastWake || Math.abs(p.x - lastWake.x) + Math.abs(p.y - lastWake.y) * 2 > 120) { drop(p.x, p.y, 0.26); lastWake = p; }
        }
      });
      function release() { if (sinkHold) { if (sinkHold.moved) sinkSnapAt = time; sinkHold = null; } if (!dragging) return; dragging = false; root.classList.remove('drag'); uTarget = Math.round(u); go(uTarget); var m = moonAt(uTarget); drop(m.x, wl + 14, 0.5); }
      root.addEventListener('pointerup', release);
      root.addEventListener('pointercancel', release);
      root.addEventListener('pointerleave', function () { cursorOn = false; lastWake = null; });
      root.addEventListener('wheel', function (e) {
        if (!done || dv.st || fsNow()) return;
        /* on a game's page the wheel goes down into the water and back up */
        if (GP >= 0) { nudgeSink(e.deltaY * (e.deltaMode === 1 ? 32 : 1) / 620); return; }
        if (rdT || Math.abs(e.deltaY) < 8 || time - lastWheel < 0.75) return;
        lastWheel = time;
        go(cur + (e.deltaY > 0 ? 1 : -1));
      }, { passive: true });
      document.addEventListener('keydown', function (e) {
        var k;
        if (LR.app.cur !== s) return;
        if (!done) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finishIntro(); return; }
        if (dv.st) return;
        if (GP >= 0) {
          k = e.target && e.target.tagName;
          if (k === 'INPUT' && /^(Arrow|Page|Home|End)/.test(e.key)) return;
          if (sinkT === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
            if (FILM[GP].n && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { stepShot(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); return; }
            if (FILM[GP].src && e.key === ' ' && (k !== 'BUTTON' || gnBtn.indexOf(e.target) === GP)) { toggleFilm(); e.preventDefault(); return; }
            if (FILM[GP].src && (e.key === 'm' || e.key === 'M')) { toggleMute(); return; }
            if (fsNow()) {
              if (FILM[GP].src && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { seekTo(filmEl.currentTime + (e.key === 'ArrowRight' ? 5 : -5)); e.preventDefault(); }
              wakeStage(); return;
            }
          }
          if (e.key === 'Escape') { if (sinkT > 0.5) setSink(0); else leaveGame(); }
          else if (e.key === 'ArrowDown' || e.key === 'PageDown') { setSink(1); e.preventDefault(); }
          else if (e.key === 'ArrowUp' || e.key === 'PageUp') { setSink(0); e.preventDefault(); }
          else if (e.key === 'ArrowRight') { swapGame(GP + 1); e.preventDefault(); }
          else if (e.key === 'ArrowLeft') { swapGame(GP - 1); e.preventDefault(); }
          return;
        }
        if (rdT) { if (e.key === 'Escape') closeNews(); return; }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { go(cur + 1); e.preventDefault(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { go(cur - 1); e.preventDefault(); }
        else if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey) flip();
      });
      window.addEventListener('popstate', follow);
      if (document.fonts && document.fonts.load) {
        ['400 80px "Noto Serif SC"', '300 80px "Jost"', '500 11px "Jost"'].forEach(function (f) {
          try { document.fonts.load(f, '游戏新闻工作室联系还施梁祝我要验牌GAMESJEUX').then(function () { if (txt.state === 'idle' && title) { layoutTitle(); drawTitle(99); } }); } catch (e) { }
        });
      }
      fillInfo();
    };

    s.setLang = function () {
      if (!built) return;
      fillStatic(); if (GP >= 0) fillGame(); else fillInfo();
      if (rdT) fillArt();
      if (gl) langArt();
      if (GP >= 0 && sinkT > 0.5) wantFilm(GP);
      if (W && W < 900) s.layout(W, H);
      if (W && txt.state !== 'wait') { txt.state = 'idle'; layoutTitle(); drawTitle(99); textA = 1; textDy = 0; }
    };

    s.layout = function (w, h) {
      W = w; H = h;
      var k, narrow = W < 900, dpr = Math.min((window.devicePixelRatio || 1) * (LR.K || 1), 2), sa = LR.sa || { t: 0, r: 0, b: 0, l: 0 }, i, Lw, m, ch, itop, gpw, land;
      wl = Math.round(H * (narrow ? 0.60 : 0.56));
      px = dpr; if (W * H * px * px > 8.3e6) px = Math.sqrt(8.3e6 / (W * H));
      /* ordinary screens: draw a little finer than the screen and let it settle, as long as the machine keeps up */
      if (fine && mir && px < 1.4) px = Math.max(px, Math.min(1.4, Math.sqrt(4.2e6 / (W * H))));
      px *= qk;
      cv.width = Math.max(1, Math.round(W * px)); cv.height = Math.max(1, Math.round(H * px));
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      if (gl) gl.viewport(0, 0, cv.width, cv.height);
      tScale = Math.min(Math.max(px / qk, 1), 2) * (W * wl > 9e5 ? 1 : 1.25);
      tcv.width = Math.max(1, Math.round(W * tScale)); tcv.height = Math.max(1, Math.round(wl * tScale));
      land = narrow && (H < 560 || W > H);
      moonR = clamp(Math.min(W * (narrow && !land ? 0.145 : narrow ? 0.115 : 0.088), H * 0.142), narrow ? 36 : 42, 150);
      left = Math.max(22, Math.round(W * 0.045), sa.l + 10); root.style.setProperty('--sab', Math.min(sa.b, 22) + 'px');
      wlTop = Math.round(clamp(H * 0.15, 96, 150)); root.style.setProperty('--wlt', wlTop + 'px'); rdNow = -1;
      if (land) { x0 = W * 0.50; x1 = W * 0.77; arcBase = moonR + H * 0.07; arcH = H * 0.06; }
      else if (narrow) { x0 = W * (LR.lang === 'zh' ? 0.20 : 0.255); x1 = W * (LR.lang === 'zh' ? 0.675 : 0.72); arcBase = moonR + H * clamp((H - 620) / 1500, 0.04, 0.100); arcH = H * 0.018; }
      else { x0 = W * 0.395; x1 = W * 0.705; arcBase = moonR + H * 0.07; arcH = H * 0.15; }
      /* logo: centered on the waterline for the opening, then small in the corner */
      Lw = Math.min(W * (W < 700 ? 0.86 : 0.52), (wl - 70) / 0.256, (H - wl - 120) / 0.184, 860); Lw = Math.max(Lw, 200);
      cRect = LR.logoRect(W, wl, Lw);
      /* corner mark: the letters (x 153.25 to 1294.75, top 485.6 in the logo's own units) set to a fixed width */
      ch = (narrow ? Math.min(190, W * 0.5) : 250) / 1141.5;
      corner = { x: left - (153.25 - LR.VB.x) * ch, y: (narrow ? 21 : 28) - (485.6 - LR.VB.y) * ch, w: LR.VB.w * ch, h: LR.VB.h * ch };
      logoEl.style.left = cRect.x + 'px'; logoEl.style.top = cRect.y + 'px'; logoEl.style.width = cRect.w + 'px'; logoEl.style.height = cRect.h + 'px';
      placeLogo(done ? 1 : seg(introT, I.glide0, I.glide1));
      itop = narrow ? (H < 701 ? 62 : 70) : (H < 741 ? 88 : 104); info.style.left = left + 'px'; info.style.top = itop + 'px';
      info.style.width = (land ? W * 0.40 : narrow ? W - left - 34 : Math.min(310, W * 0.25)) + 'px';
      root.classList.toggle('nar', narrow); root.style.setProperty('--lw', narrow && !land ? (H > 700 ? W - 78 : W - 130) + 'px' : 'none');
      info.style.maxHeight = (land ? wl - itop - 4 : narrow ? wl - arcBase - arcH - moonR - itop - 10 : wl - itop - 44) + 'px';
      if (narrow && !land) { arcBase = Math.max(moonR + H * 0.03, Math.min(arcBase, wl - arcH - moonR - 12 - itop - (W > 700 ? 226 : 200))); info.style.maxHeight = (wl - arcBase - arcH - moonR - itop - 8) + 'px'; }
      for (i = 0; i < 4; i++) { m = moonAt(i); stopBtn[i].style.left = m.x + 'px'; stopBtn[i].style.top = wl + 'px'; }
      /* where the four small moons hang */
      var gx0 = W * (narrow ? 0.14 : 0.375), gdx = W * (narrow ? 0.20 : 0.118), gr = clamp(moonR * 0.46, 21, 66),
        hs = land ? [0.22, 0.27, 0.20, 0.25] : narrow ? [0.105, 0.150, 0.085, 0.130] : [0.250, 0.335, 0.215, 0.295];
      if (narrow && !land) {
        k = itop + (H < 701 ? 52 : 68); m = wl - 52; gr = clamp(Math.min(W * 0.104, ((m - k) * 0.6 - 44) / 3.2), 28, 62); k += gr; m -= gr;
        for (i = 0; i < 4; i++) GM[i] = { x: W * [0.265, 0.690, 0.250, 0.600][i], y: lerp(k, m, [0.06, 0.30, 0.66, 0.96][i]), r: gr };
      } else for (i = 0; i < 4; i++) GM[i] = { x: gx0 + gdx * i, y: wl - H * hs[i], r: gr };
      placeGames();
      gpw = land ? W * 0.48 : narrow ? W - left * 2 : clamp(W * 0.29, 310, 420);
      root.style.setProperty('--left', left + 'px'); root.style.setProperty('--itop', itop + 'px'); root.style.setProperty('--gpw', Math.round(gpw) + 'px');
      flipBtn.style.left = left + 'px'; flipBtn.style.top = wl + 'px'; gpBack.style.left = left + 'px'; gpBack.style.top = wl + 'px';
      placeFilm(); genreLine();
      soundBtn.style.top = (wl + (narrow ? 82 : 16)) + 'px'; soundBtn.style.right = narrow ? 'auto' : ''; soundBtn.style.left = narrow ? left + 'px' : '';
      root.style.setProperty('--wl', wl + 'px');
      if (txt.state !== 'wait') { layoutTitle(); drawTitle(txt.state === 'in' ? txt.t : 99); }
      tDirty = true;
    };

    s.enter = function () {
      clearTimeout(swapTimer); clearTimeout(gpTimer); info.classList.remove('chg');
      if (introLogo.prepared) introLogo.finish();
      var i;
      for (i = 0; i < 32; i++) drops[i] = 0;
      T0 = 0; time = 0; lastWheel = 0;
      cur = 0; u = uTarget = 0; dragging = false; hoverOff(-1);
      gkA = 0; hov = [0, 0, 0, 0]; GP = -1; sk = 1; dv.st = 0; titleK = 1; sinkT = sinkS = 0; sunk = false; sinkHold = null; panNow = -1;
      rdT = rdS = 0; rdI = -1; rdNow = -1;
      root.classList.remove('gp', 'diving', 'leaving', 'gpchg', 'arr', 'reading'); glEl.classList.remove('on');
      clearTimeout(infoTimer); infoG = -1; ptrX = ptrY = 0;
      topTone = 0; tone = [0, 0, 0, 0]; wipeTop = wipeBot = 1; wiping = false;
      root.classList.remove('ready', 'top-day', 'bot-day', 'drag', 'near');
      logoN.el.style.opacity = 1; logoD.el.style.opacity = 0;
      fillStatic(); fillInfo();
      tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, tcv.width, tcv.height); tDirty = true;
      textA = 0; textDy = 0; txt.state = 'wait'; txt.t = 0;
      LR.app.chrome('mist', 'mist');
      addr = want = null; if (landAt()) return;
      if (LR.reduced) { finishIntro(); return; }
      done = false; introT = 0; riseK = 0; moonA = 0; skipBtn.hidden = false;
      introLogo.set(0); placeLogo(0);
    };
    s.leave = function () { filmPlay(false); if (soundOn) setSound(false); if (introLogo && introLogo.prepared) introLogo.finish(); clearTimeout(swapTimer); clearTimeout(gpTimer); };

    s.frame = function (t, dt) {
      var m, y, k, ph, i, e, g, o, mh = 0, sm, inG, eA, discA, haloA, P = HOME, hero = -1, zoom = 1, zx = W / 2, zy = wl, wash = 0, wc, zmax, bt,
        sv = 0, pan = 0, F, fi, e2, fx = 0, fy = 0, fhx = 1, fhy = 1, frad = 1, fa = 0, fwob = 0, fcx = 1, fcy = 1, firis = 1, show, rv = 0, im = 0, mr = moonR;
      if (!T0) T0 = t;
      time = t - T0;
      if (!done) introFrame(dt); keepAddr();
      if (!dragging) u += (uTarget - u) * (1 - Math.exp(-dt * (LR.reduced ? 60 : 4.2)));
      if (wiping) {
        wipeTop = Math.min(1, wipeTop + dt / 1.5); wipeBot = wipeTop;
        if (wipeTop >= 1) { wiping = false; tone[0] = tone[1]; tone[2] = tone[3]; }
      }
      /* title: the old one sinks into the water, the new one is written */
      if (txt.state === 'out') {
        txt.t += dt; k = ease.inOut(seg(txt.t, 0, 0.5));
        textDy = k * 54; textA = 1 - k;
        if (txt.t >= 0.5) { txt.state = 'in'; txt.t = 0; textDy = 0; textA = 1; layoutTitle(); drawTitle(0); }
      } else if (txt.state === 'in') {
        txt.t += dt; drawTitle(txt.t);
        if (txt.t >= txt.dur) { txt.state = 'idle'; drawTitle(99); }
      }
      m = moonAt(u); y = lerp(wl + moonR * 1.25, m.y, riseK); ph = phaseAt(u);
      /* in the opening the logo's moon is this same moon, low over the water; then it goes out and rises in its own place */
      im = gl && !done && introT < I.rise0 ? 1 : 0;
      if (im) {
        k = cRect.w / LR.VB.w; e = ease.out4(seg(introT * 4.8 / I.logoEnd, 0.5, 2.9));
        m = { x: cRect.x + (724 - LR.VB.x) * k }; y = cRect.y + (437.4 - LR.VB.y + (1 - e) * 285) * k; mr = 133.2 * k; ph = Math.PI;
        moonA = 1 - seg(introT, I.glide0, I.rise0 - 0.03);
      }
      inG = done && cur === 0 && !dragging && Math.abs(u) < 0.6;
      gkA = clamp(gkA + (inG ? dt / 1.7 : -dt / 0.9), 0, 1);
      if (LR.reduced) gkA = inG ? 1 : 0;
      if (GP >= 0 || dv.st) gkA = 1;
      sm = 1 - Math.exp(-dt * (LR.reduced ? 60 : 4.6));
      for (i = 0; i < 4; i++) {
        e = (dv.st === 1 || dv.st === 4) ? (i === dv.i && (dv.st === 1 || dv.t < 0.9) ? 1 : 0) : (hoverGame === i && inG && GP < 0 ? 1 : 0);
        hov[i] += (e - hov[i]) * sm; if (hov[i] > mh) mh = hov[i];
      }
      glEl.classList.toggle('on', inG && gkA > 0.72 && GP < 0 && !dv.st);
      eA = ease.inOut(gkA);
      discA = gkA > 0.0005 ? 0 : moonA; haloA = moonA * (1 - eA);
      sm = 1 - Math.exp(-dt * 3.2);
      ptrX += ((cursorOn && !LR.reduced ? clamp(cx / W * 2 - 1, -1, 1) : 0) - ptrX) * sm; ptrY += ((cursorOn && !LR.reduced ? clamp(cy / H * 2 - 1, -1, 1) : 0) - ptrY) * sm;

      /* into the moon and out of it: the picture is pushed toward the moon until its light is all there is */
      wc = topTone ? [0.42, 0.576, 0.671] : [0.953, 0.965, 0.973]; titleK = 1;
      if (dv.st === 1) {
        dv.t += dt; k = clamp(dv.t / 1.25, 0, 1); g = GM[dv.i]; zmax = Math.sqrt(W * W + H * H) * 0.62 / g.r;
        zoom = Math.exp(k * k * k * Math.log(zmax)); zx = g.x; zy = g.y;
        wash = ease.inOut(seg(k, 0.62, 1)); titleK = 1 - seg(k, 0, 0.35);
        if (k >= 1) { arrive(); wash = 1; zoom = 1; }
      } else if (dv.st === 3) {
        dv.t += dt; k = clamp(dv.t / 0.8, 0, 1);
        wc = preset(GP).tone > 0.5 ? [0.42, 0.576, 0.671] : [0.953, 0.965, 0.973];
        zoom = 1 - 0.05 * ease.inOut(k); wash = ease.inOut(k);
        if (k >= 1) { surface(); wash = 1; zoom = 1; wc = topTone ? [0.42, 0.576, 0.671] : [0.953, 0.965, 0.973]; }
      }
      if (dv.st === 2) {
        dv.t += dt; k = clamp(dv.t / 1.9, 0, 1); P = preset(GP);
        wc = P.tone > 0.5 ? [0.953, 0.965, 0.973] : wc;
        zoom = 1 + 0.20 * (1 - ease.out4(k)); zx = P.x; zy = Math.min(P.y, wl - 1);
        wash = 1 - ease.inOut(seg(k, 0.02, 0.62));
        if (k >= 1) dv.st = 0;
      } else if (dv.st === 4) {
        dv.t += dt; k = clamp(dv.t / 1.7, 0, 1); g = GM[dv.i]; zmax = Math.sqrt(W * W + H * H) * 0.20 / g.r;
        zoom = Math.exp(Math.pow(1 - k, 3) * Math.log(zmax)); zx = g.x; zy = g.y;
        wash = 1 - ease.inOut(seg(k, 0.0, 0.5));
        if (k >= 1) dv.st = 0;
      }

      if (GP >= 0) {
        /* one moon, in this game's weather */
        if (sk < 1) sk = Math.min(1, sk + dt / 1.7);
        e = cursorOn && !LR.reduced ? clamp(Math.sqrt(Math.pow(cx - gmU[0], 2) + Math.pow(cy - gmU[1], 2)) / (W * 0.46), 0, 1) : 0.5 + 0.4 * Math.sin(time * 0.3);
        cardK += (e - cardK) * (1 - Math.exp(-dt * 1.5));
        /* 被遗忘者宣言: the name stands for a moment before it is struck out */
        if (look(GP) !== 3 || dv.st === 1) cutT = 0; else if (dv.st === 2 ? dv.t > 0.6 : dv.st || sk > 0.6) cutT = LR.reduced ? 9 : Math.min(9, cutT + dt);
        /* 还施: the ink takes its time on the paper */
        if (look(GP) !== 0 || dv.st === 1) inkT = 0; else if (dv.st === 2 ? dv.t > 0.5 : dv.st || sk > 0.45) inkT = Math.min(1, inkT + dt / (LR.reduced ? 0.01 : 3.4));
        P = sk < 1 ? mixP(preset(gpFrom), preset(GP), ease.inOut(sk)) : preset(GP);
        gmU[0] = P.x; gmU[1] = P.y; gmU[2] = P.r; gmU[3] = P.ph; gaU[0] = moonA; gaU[1] = gaU[2] = gaU[3] = 0; hero = 0;
        /* going under: the page rides up, the water closes over, and the moon's reflection opens into the film */
        if (dv.st || sk < 1) sinkT = 0;
        if (!sinkHold && sinkSnapAt && time >= sinkSnapAt) { sinkT = sinkT > (sinkDir > 0 ? 0.12 : 0.88) ? 1 : 0; sinkSnapAt = 0; }
        if (LR.reduced && !sinkHold) sinkS = sinkT; else sinkS += (sinkT - sinkS) * (1 - Math.exp(-dt * (sinkHold ? 14 : 2.5)));
        if (Math.abs(sinkT - sinkS) < 0.0006) sinkS = sinkT;
        sv = sinkS * sinkS * (3 - 2 * sinkS); pan = sv * (wl + H * 0.10);
        if ((sinkS > 0.5) !== sunk) { sunk = sinkS > 0.5; root.classList.toggle('sunk', sunk); faces(); }
        if (sinkS > 0.001) {
          if (filmTexG !== GP && sk >= 1 && (sinkS < 0.08 || sinkT > 0)) setFilmTex(GP);
          fi = sk < 1 && filmTexG >= 0 ? filmTexG : GP;
          F = filmRect(fi); e2 = seg(sinkS, 0.15, 0.92); e2 = e2 * e2 * (3 - 2 * e2);
          fx = lerp(P.x, F.x, e2); fy = lerp(2 * wl - P.y - pan, F.y, e2);
          fhx = lerp(P.r, F.w / 2, e2); fhy = lerp(P.r, F.h / 2, e2); frad = Math.min(lerp(P.r, 3, seg(e2, 0, 0.55)), fhx, fhy);
          firis = lerp(P.r, Math.sqrt(F.w * F.w + F.h * F.h) * 0.52, Math.pow(e2, 1.7));
          fcx = Math.max(fhx, fhy * FILM[fi].asp); fcy = fcx / FILM[fi].asp;
          fa = filmTexG === fi ? seg(sinkS, 0.08, 0.5) : 0; fwob = (1 - e2) * (LR.reduced ? 0 : 7);
        }
        /* the film plays as a plain element laid exactly over its frame, once it is at rest */
        if (sk >= 1 && (FILM[GP].src ? filmSrcG : shotG) === GP) {
          if (FILM[GP].src) {
            if (sinkS > 0.6 && sinkT > 0.5) filmPlay(true); else if (sinkS < 0.3) filmPlay(false);
            show = sinkS > 0.985 && filmOn && !filmEnd && (filmA > 0 || (filmEl.readyState >= 2 && filmEl.currentTime > 0.04));
            /* its sound comes up and goes under with it */
            k = seg(sinkS, 0.35, 0.97); if (Math.abs(filmEl.volume - k) > 0.01) filmEl.volume = k;
          } else show = sinkS > 0.985 && shotOK;
          if (!show && !filmEnd && filmA > 0.9 && sinkT < 1) setFilmTex(GP, stageFrame());
          filmA = show ? Math.min(1, filmA + dt / 0.45) : filmEnd && sinkS > 0.985 ? Math.max(0, filmA - dt / 0.6) : 0;
        } else filmA = 0;
        /* 还施: the water keeps time, long, short short */
        if (look(GP) === 0 && sk >= 1 && !LR.reduced && sinkS < 0.03) {
          beatT += dt; bt = [1.25, 0.42, 0.42, 1.25][beatN % 4];
          if (beatT >= bt) { beatT -= bt; beatN++; drop(P.x, wl + 12, beatN % 4 === 1 ? 0.62 : 0.34); }
        }
      } else {
        /* the moon comes apart into four, each waxing when it is looked at */
        for (i = 0; i < 4; i++) {
          e = ease.inOut(clamp(gkA * 1.45 - i * 0.15, 0, 1)); g = GM[i]; o = i * 4;
          gmU[o] = lerp(m.x, g.x, e); gmU[o + 1] = lerp(y, g.y + (LR.reduced || dv.st ? 0 : Math.sin(time * 0.45 + i * 1.9) * 2.0), e);
          gmU[o + 2] = lerp(moonR, g.r * (1 + 0.20 * hov[i]), e);
          gmU[o + 3] = lerp(ph, lerp(Math.PI * (0.21 + 0.035 * i), Math.PI, ease.inOut(hov[i])), e);
          gaU[i] = moonA * (i ? Math.min(1, gkA * 5) : 1) * (1 - 0.55 * mh * (1 - hov[i]));
        }
      }
      if (GP < 0) {
        /* reading a piece of news: the whole picture rides up until the waterline is near the top */
        filmA = 0; sv = 0;
        if (LR.reduced) rdS = rdT; else rdS += (rdT - rdS) * (1 - Math.exp(-dt * 2.6));
        if (Math.abs(rdT - rdS) < 0.0006) rdS = rdT;
        rv = rdS * rdS * (3 - 2 * rdS); pan = rv * (wl - wlTop);
      }
      /* the moon does not stay behind in the strip of sky that is left */
      if (rv > 0) { k = 1 - seg(rv, 0.05, 0.75); discA *= k; haloA *= k; }
      if (rdS !== rdNow) {
        rdNow = rdS; k = 'translate3d(0,' + ((1 - rv) * (wl - wlTop)).toFixed(1) + 'px,0)';
        artEl.style.transform = k; artEl.style.opacity = seg(rv, 0.5, 1).toFixed(3); artEl.style.visibility = rdS > 0.01 ? 'visible' : 'hidden';
        rdBack.style.transform = k; rdBack.style.opacity = seg(rv, 0.35, 0.95).toFixed(3); rdBack.style.visibility = rdS > 0.01 ? 'visible' : 'hidden';
      }
      if (pan !== panNow) {
        panNow = pan; k = 'translate3d(0,' + (-pan).toFixed(1) + 'px,0)'; e = (1 - seg(sv, 0, 0.42)).toFixed(3);
        gpEl.style.transform = k; gpEl.style.opacity = e; gpCtl.style.transform = k; gpCtl.style.opacity = e; gpCtl.style.visibility = sv > 0.45 ? 'hidden' : '';
        soundBtn.style.transform = k;
        gpUp.style.opacity = seg(sinkS, 0.8, 1).toFixed(3); gpUp.style.visibility = sinkS > 0.8 ? 'visible' : 'hidden';
        stCtl.style.opacity = seg(sinkS, 0.86, 1).toFixed(3); stage.classList.toggle('in', sinkS > 0.86);
      }
      if (stMedia.style.opacity !== String(filmA)) stMedia.style.opacity = filmA;
      if (gl) {
        uploadText();
        put('2f', 'uRes', cv.width, cv.height); put('1f', 'uPx', px); put('1f', 'uTime', time); put('1f', 'uWl', wl);
        put('3f', 'uMoon', m.x, y, mr); put('1f', 'uMask', im);
        /* the studio: its two cities come up on the far shore */
        k = cityOK && done && GP < 0 && !dv.st ? 1 - seg(Math.abs(u - 2), 0.10, 0.75) : 0; shoreK += (k - shoreK) * (1 - Math.exp(-dt * (LR.reduced ? 60 : 2.2)));
        e = W < 900 && H > W; put('4f', 'uShore', shoreK < 0.002 ? 0 : shoreK, W * (e ? 0.37 : 0.465), W * (e ? 0.72 : 0.775), e ? W * 0.42 : clamp(W * 0.21, 170, 480));
        put('2f', 'uCut', ease.inOut(seg(cutT, 0.9, 1.32)), LR.reduced ? 0 : seg(cutT, 1.12, 1.32) * Math.exp(-Math.max(cutT - 1.32, 0) * 1.5));
        put('4f', 'uCard', 1 + 1.75 * ease.inOut(seg(cardK, 0.28, 1)), LR.reduced ? 0 : 0.020 * Math.sin(time * 0.62) + 0.008 * Math.sin(time * 1.07 + 1), LR.lang === 'zh' ? -0.2204 : -0.0991,
          LR.reduced ? 0.8 : 0.80 + 0.12 * Math.sin(time * 1.7) * Math.sin(time * 0.43 + 2) + 0.07 * Math.sin(time * 6.1) * Math.sin(time * 2.3)); put('1f', 'uInk', look(GP) === 0 || dv.st === 4 || sk < 1 ? 0.5 * inkT + 0.5 * ease.out(inkT) : 1); put('1f', 'uPhase', ph); put('1f', 'uMoonA', discA); put('1f', 'uMoonH', haloA);
        for (i = 0; i < 4; i++) if (artOK[i] && artK[i] < 1) artK[i] = Math.min(1, artK[i] + dt / 0.7);
        if (mapOK && mapK < 1) mapK = Math.min(1, mapK + dt / 0.6); put('1f', 'uMapK', mapK); put('1f', 'uMapS', window.LR_SMALL ? 1 : 0);
        put('4f', 'uTone', tone[0], tone[1], tone[2], tone[3]); put('2f', 'uWipe', wipeTop, wipeBot);
        put('4fv', 'uGm', gmU); put('1fv', 'uGa', gaU); put('1f', 'uGon', gkA > 0.0005 ? 1 : 0);
        put('4f', 'uMT', P.tint[0], P.tint[1], P.tint[2], P.tint[3]); put('4f', 'uHero', hero, P.vd, P.veil, 0);
        put('4f', 'uZoom', zx, zy, zoom, 0); put('4f', 'uWash', wc[0], wc[1], wc[2], wash);
        put('4f', 'uGrade', P.grade[0], P.grade[1], P.grade[2], P.grade[3]); put('4f', 'uFx', P.rain, P.haze, P.stars, P.glint); put('1f', 'uArtA', P.art || 0); put('1f', 'uArtB', P.art2 || 0); put('1f', 'uArtC', P.art3 || 0); put('1f', 'uArtD', P.art4 || 0);
        /* where the list of names runs across the dark mirror of 还施, the mirror steps back */
        e = look(GP) === 0 && navR > P.x - P.r - 8 ? 0.84 : 0; dimK += (e - dimK) * (1 - Math.exp(-dt * 3));
        put('4f', 'uSink', sv, pan, W < 900 ? 0.88 : dimK, rv); put('4f', 'uFilmR', fx, fy, fhx, fhy); put('4f', 'uFilmP', frad, fa, fwob, firis); put('2f', 'uFilmC', fcx, fcy);
        put('2f', 'uTextP', GP >= 0 ? 0 : textA * titleK * (1 - 0.30 * mh) * (1 - seg(rv, 0, 0.55)), textDy);
        put('4f', 'uAccent', P.acc[0], P.acc[1], P.acc[2], P.acc[3]);
        put('4fv', 'uDrops', drops); put('1f', 'uCalm', LR.reduced ? 0.35 : 1); put('1f', 'uTaps', taps);
        if (mir) { mirrorSize(); put('2f', 'uMirR', mirW, mirH); }
        if (mir && sv < 0.62) {
          gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, mir); gl.viewport(0, 0, mirW, mirH); draw(sky);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
          gl.bindTexture(gl.TEXTURE_2D, mirTex); gl.activeTexture(gl.TEXTURE0);
        }
        draw(prog);
        /* slow machine: first a lighter mirror, then fewer pixels, rather than dropped frames */
        if (dt > 0 && dt < 0.5) { slowT += dt; slowN++; }
        if (slowN >= 45 && fine && mir && done) { fineBad = slowT / slowN > 0.019 ? fineBad + 1 : 0; if (fineBad > 1) { fine = false; s.layout(W, H); slowT = 0; slowN = 0; } }
        if (slowN >= 45) { if (slowT / slowN > 0.027) { if (taps > 5) { taps = 5; mirS = 0.7; } else if (qk > 0.45) { qk *= 0.85; s.layout(W, H); } } slowT = 0; slowN = 0; }
      } else if (ctx2) flat(m.x, y, ph, discA, P, wash, wc);
      /* a point of moonlight follows the pointer */
      ccx += (cx - ccx) * (1 - Math.exp(-dt * 16)); ccy += (cy - ccy) * (1 - Math.exp(-dt * 16));
      cursor.style.transform = 'translate(' + ccx.toFixed(1) + 'px,' + ccy.toFixed(1) + 'px)';
      cursor.style.opacity = cursorOn ? 1 : 0;
    };

    /* plain two-tone picture for browsers without WebGL */
    /* without WebGL: the same moons as pictures. k is the phase, 0 new, PI full */
    function pic(f) {
      if (!pics[f]) { pics[f] = new Image(); pics[f].src = ART + f; }
      return pics[f].complete && pics[f].naturalWidth ? pics[f] : null;
    }
    function flatMoon(c, x, y, r, k, a, day) {
      var im = pic('moon-flat.webp'), left = k > Math.PI + 0.001, q = Math.cos(k);
      if (!im || a < 0.004) return;
      function put(al) { c.globalAlpha = al; c.globalCompositeOperation = day ? 'multiply' : 'source-over'; if (day) c.filter = 'invert(1) sepia(.35) hue-rotate(165deg) brightness(1.25)'; c.drawImage(im, x - r, y - r, r * 2, r * 2); c.filter = 'none'; c.globalCompositeOperation = 'source-over'; }
      c.save(); c.beginPath(); c.arc(x, y, r * 0.995, 0, Math.PI * 2); c.clip(); put(a * 0.10);
      c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, left); c.ellipse(x, y, Math.abs(q) * r, r, 0, Math.PI / 2, -Math.PI / 2, left ? q < 0 : q > 0); c.clip(); put(a);
      c.restore();
    }
    function flat(mx, my, ph, discA, P, wash, wc) {
      var c = ctx2, top = tone[1] > 0.5, bot = tone[3] > 0.5, i, o, fm, rp = GP < 0 ? Math.max(panNow, 0) : 0;
      c.setTransform(px, 0, 0, px, 0, -rp * px);
      c.fillStyle = top ? '#F3F6F8' : '#121A22'; c.fillRect(0, 0, W, wl);
      c.fillStyle = bot ? '#C9D8E0' : '#0D141B'; c.fillRect(0, wl, W, H - wl + rp);
      c.save(); c.beginPath(); c.rect(0, 0, W, wl); c.clip();
      flatMoon(c, mx, my, moonR, ph, discA, top);
      if (gkA > 0.0005) for (i = 0; i < 4; i++) {
        o = i * 4; if (gaU[i] < 0.01) continue;
        c.globalAlpha = gaU[i] * (GP >= 0 ? 1 : 0.4 + 0.6 * hov[i]);
        if (GP < 0) { flatMoon(c, gmU[o], gmU[o + 1], gmU[o + 2], gmU[o + 3], gaU[i], top); continue; }
        fm = pic('face-' + (G[GP].look + 1) + (G[GP].look && LR.lang !== 'zh' ? '-en' : '') + '.webp');
        if (fm) { c.save(); c.beginPath(); c.arc(gmU[o], gmU[o + 1], gmU[o + 2], 0, Math.PI * 2); c.clip(); c.globalAlpha = gaU[i]; c.drawImage(fm, gmU[o] - gmU[o + 2], gmU[o + 1] - gmU[o + 2], gmU[o + 2] * 2, gmU[o + 2] * 2); c.restore(); }
      }
      c.globalAlpha = textA * (1 - seg(rdS, 0, 0.5));
      if (tcv.width > 1 && !(GP >= 0 && fm)) {
        if (top) { c.filter = 'invert(1)'; }
        c.drawImage(tcv, 0, textDy, W, wl); c.filter = 'none';
      }
      c.restore(); c.setTransform(px, 0, 0, px, 0, 0);
      if (GP >= 0 && sinkS > 0.001) {
        c.globalAlpha = Math.min(1, sinkS * 1.4); c.fillStyle = '#0B1218'; c.fillRect(0, 0, W, H);
        if (posterIm[GP]) { o = filmRect(GP); c.globalAlpha = seg(sinkS, 0.4, 1); try { c.drawImage(posterIm[GP], o.x - o.w / 2, o.y - o.h / 2, o.w, o.h); } catch (e) { } }
      }
      c.globalAlpha = wash;
      if (wash > 0.003) { c.fillStyle = 'rgb(' + Math.round(wc[0] * 255) + ',' + Math.round(wc[1] * 255) + ',' + Math.round(wc[2] * 255) + ')'; c.fillRect(0, 0, W, H); }
      c.globalAlpha = 1;
    }
    return s;
  })();

  LR.order.unshift('shuiyue');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { LR.app.start(); });
  else LR.app.start();
})();
