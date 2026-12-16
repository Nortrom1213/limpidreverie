/* Limpid Reverie first-screen prototypes: shared pieces (text, ripples, lake, logo animation, app shell). */
(function () {
  'use strict';
  var LR = window.LR = {};

  /* ---------- small helpers ---------- */
  var clamp = LR.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = LR.lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = LR.seg = function (T, a, b) { return clamp((T - a) / (b - a), 0, 1); };
  var ease = LR.ease = {
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    out4: function (t) { return 1 - Math.pow(1 - t, 4); },
    inOut: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  };
  LR.rng = function (seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  var rgba = LR.rgba = function (c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; };
  var mix = LR.mix = function (a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
  LR.hex = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
  LR.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  LR.dpr = function () { return Math.min(window.devicePixelRatio || 1, 2); };

  /* brand colors as rgb triples */
  var C = LR.C = {
    ink: [27, 35, 41], lake: [107, 147, 171], rim: [93, 136, 165], mist: [179, 201, 213],
    moon: [243, 246, 248], night: [18, 26, 34], deep: [10, 15, 21]
  };

  LR.fit = function (cv, W, H, dpr) {
    dpr = dpr || LR.dpr();
    cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var ctx = cv.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  };

  /* ---------- text in three languages ---------- */
  var STR = LR.STR = {
    zh: {
      label: '梦清工作室 · 首屏小样', no: '方案', n1: '一', n2: '二', n4: '四', n5: '五',
      c_moonrise: '月出', c_reflection: '倒影', c_lantern: '雾中提灯', c_phases: '月相',
      h_moonrise: '在湖面上移动鼠标，点一下落一滴水。',
      h_reflection: '水线上是清，水线下是梦。把鼠标停在一个名字上。',
      h_lantern: '鼠标是一圈月光，照到哪里，哪里才显出来。',
      h_phases: '拖动月亮上方的弧线，或点一个月相，换栏目。',
      replay: '重播', skip: '跳过',
      tagline: '清，是水的清澈。梦，是水中的倒影。',
      seen: '看得见，抓不住。',
      status: '开发中', close: '回到水面', working: '工作名',
      r_clear: '水线之上，醒着的世界', r_dream: '水线之下，看得见，抓不住', flip: '翻转水线',
      lightall: '点亮全部', lightoff: '回到雾里',
      p0: '新月', p1: '上弦', p2: '满月', p3: '下弦',
      s0: '游戏', s1: '工作室', s2: '新闻', s3: '联系',
      t0: '月亮暗下来，星星才出来。四颗最亮的，是正在制作的四款游戏。',
      t1: '蒙特利尔的一人独立游戏工作室。「清」是水的清澈，「梦」是水中的倒影：看得见，却抓不住。',
      t2: '占位：这里放开发日志和发布消息。',
      t3: '占位：这里放邮箱和社交账号。'
    },
    en: {
      label: 'Limpid Reverie · first-screen prototypes', no: 'No. ', n1: '1', n2: '2', n4: '4', n5: '5',
      c_moonrise: 'Moonrise', c_reflection: 'Reflection', c_lantern: 'Lantern in Mist', c_phases: 'Lunar Phases',
      h_moonrise: 'Move across the lake. Click to let a drop fall.',
      h_reflection: 'Above the line, the clear. Below it, the dream. Rest on a name.',
      h_lantern: 'Your pointer is a ring of moonlight. Things appear where it falls.',
      h_phases: 'Drag the arc above the moon, or pick a phase, to change section.',
      replay: 'Replay', skip: 'Skip',
      tagline: 'Limpid, like clear water. Reverie, like what it reflects.',
      seen: 'Seen, never held.',
      status: 'In development', close: 'Back to the surface', working: 'working title',
      r_clear: 'Above the line, the waking world', r_dream: 'Below it: seen, never held', flip: 'Flip the waterline',
      lightall: 'Light everything', lightoff: 'Back into the mist',
      p0: 'New moon', p1: 'First quarter', p2: 'Full moon', p3: 'Last quarter',
      s0: 'Games', s1: 'Studio', s2: 'News', s3: 'Contact',
      t0: 'When the moon goes dark, the stars come out. The four brightest are the games in the making.',
      t1: 'A one-person independent game studio in Montréal. Limpid is the clearness of water; reverie is what the water reflects: seen, never held.',
      t2: 'Placeholder: devlogs and release news go here.',
      t3: 'Placeholder: email and social links go here.'
    },
    fr: {
      label: 'Rêverie Limpide · maquettes du premier écran', no: 'Nº ', n1: '1', n2: '2', n4: '4', n5: '5',
      c_moonrise: 'Lever de lune', c_reflection: 'Reflet', c_lantern: 'Lanterne dans la brume', c_phases: 'Phases de la lune',
      h_moonrise: 'Glissez sur le lac. Cliquez pour laisser tomber une goutte.',
      h_reflection: 'Au-dessus de la ligne, le clair. En dessous, le rêve. Arrêtez-vous sur un nom.',
      h_lantern: 'Votre curseur est un halo de lune. Les choses n’apparaissent que sous sa lumière.',
      h_phases: 'Faites glisser l’arc au-dessus de la lune, ou choisissez une phase, pour changer de rubrique.',
      replay: 'Rejouer', skip: 'Passer',
      tagline: 'Limpide, comme l’eau claire. Rêverie, comme ce qu’elle reflète.',
      seen: 'On le voit sans pouvoir le saisir.',
      status: 'En développement', close: 'Remonter à la surface', working: 'titre provisoire',
      r_clear: 'Au-dessus de la ligne, le monde éveillé', r_dream: 'En dessous : on le voit sans pouvoir le saisir', flip: 'Inverser la ligne d’eau',
      lightall: 'Tout éclairer', lightoff: 'Retourner dans la brume',
      p0: 'Nouvelle lune', p1: 'Premier quartier', p2: 'Pleine lune', p3: 'Dernier quartier',
      s0: 'Jeux', s1: 'Studio', s2: 'Nouvelles', s3: 'Contact',
      t0: 'Quand la lune s’éteint, les étoiles sortent. Les quatre plus brillantes sont les jeux en cours de création.',
      t1: 'Un studio de jeu indépendant d’une seule personne, à Montréal. Limpide, c’est la clarté de l’eau ; la rêverie, c’est ce que l’eau reflète : on le voit sans pouvoir le saisir.',
      t2: 'Texte provisoire : journal de développement et annonces.',
      t3: 'Texte provisoire : courriel et réseaux sociaux.'
    }
  };

  /* The four games. Blurbs come from the proposals document; accent colors are placeholders. */
  LR.GAMES = [
    {
      id: 'forsaken', look: 3, zh: '被遗忘者宣言', lat: 'Forsaken Manifesto', accent: [186, 62, 42],
      genre: { zh: '黑暗奇幻开放世界 RPG', en: 'Dark-fantasy open-world RPG', fr: 'RPG de dark fantasy en monde ouvert' },
      hook: { zh: '以此铭记\n终将消散的被遗忘者们', en: 'In memory of the Forsaken,\nwho will all fade in the end.', fr: 'À la mémoire des Oubliés,\nqui finiront tous par s’effacer.' },
      blurb: {
        zh: '《被遗忘者宣言》是一款黑暗奇幻的开放世界RPG。在神明皆已沉睡的崩坏时代，始于空白，作为被遗忘者，你可以选择做任何种类的，不被定义的存在。在不同势力之间周旋，与奇幻世界的幻想生物交涉。你的决定，决定了你是谁，也可能最终决定这个世界的命运。',
        en: 'Forsaken Manifesto is a dark-fantasy open-world RPG. In a crumbling age when every god has fallen asleep, you begin as a blank: one of the Forsaken, free to become any kind of being, bound by no definition. Move between rival powers and deal with the creatures of a fantastic world. Your decisions decide who you are, and may in the end decide the fate of this world.',
        fr: 'Forsaken Manifesto est un RPG de dark fantasy en monde ouvert. Les dieux dorment, le monde s’écroule. Vous partez d’une page blanche : un Oublié, libre de devenir n’importe quel être, sans définition imposée. Naviguez entre des puissances rivales, traitez avec des créatures fantastiques. Vos décisions disent qui vous êtes, et scelleront peut-être le destin de ce monde.'
      }
    },
    {
      id: 'liangzhu', look: 1, zh: '梁·祝', lat: 'Liang · Zhu', accent: [196, 72, 54],
      genre: { zh: '第一人称心理恐怖', en: 'First-person psychological horror', fr: 'Horreur psychologique à la première personne' },
      hook: { zh: '死生契阔\n与子成说', en: 'In life, in death, however far apart,\nI gave you my word.', fr: 'À la vie, à la mort,\nje t’ai donné ma parole.' },
      blurb: {
        zh: '《梁·祝》是一款第一人称心理恐怖游戏。你扮演县城小诊所的医生梁迟，回到那座满是回忆与谜团的城市，探寻深藏心底七年的往事。',
        en: 'Liang · Zhu is a first-person psychological horror game. You play Liang Chi, a doctor at a small-town clinic, who returns to a city full of memories and riddles, in search of what has lain buried in his heart for seven years.',
        fr: 'Liang · Zhu est un jeu d’horreur psychologique à la première personne. Vous incarnez Liang Chi, médecin dans une petite clinique de province, de retour dans une ville pleine de souvenirs et d’énigmes, à la recherche de ce qu’il garde enfoui depuis sept ans.'
      }
    },
    {
      id: 'inkind', look: 0, zh: '还施', lat: 'In Kind', accent: [198, 205, 209],
      genre: { zh: '水墨武侠音游', en: 'Ink-wash wuxia rhythm game', fr: 'Jeu de rythme wuxia à l’encre de Chine' },
      hook: { zh: '借君手中剑\n还君曲里招', en: 'Lend me the blade in your hand.\nI’ll return the move in your song.', fr: 'Prête-moi la lame de ta main,\nje te rends le coup de ta chanson.' },
      blurb: {
        zh: '《还施》是一款水墨武侠音游。你扮演无相门弟子迟雪，带着师父留下的线索下山，循迹寻仇，血洗江湖。以牙还牙，以眼还眼。',
        en: 'In Kind is an ink-wash wuxia rhythm game. You play Chi Xue, a disciple of the Wuxiang sect, who comes down the mountain with the clues an old master left behind, follows the trail to each enemy, and washes the martial world in blood. A tooth for a tooth, an eye for an eye.',
        fr: 'In Kind est un jeu de rythme wuxia à l’encre de Chine. Vous incarnez Chi Xue, disciple de l’école Wuxiang, qui descend de la montagne avec les indices laissés par son maître, remonte la piste de chaque ennemi et met le monde martial à feu et à sang. Œil pour œil, dent pour dent.'
      }
    },
    {
      id: 'onecard', look: 2, zh: '我要验牌', lat: 'One Big Card', accent: [198, 40, 40],
      genre: { zh: '纸剧场里的第一人称平台跳跃', en: 'First-person platformer in a paper theatre', fr: 'Jeu de plateforme à la première personne dans un théâtre de papier' },
      hook: { zh: '牌没有问题\n好戏即将开场', en: 'Nothing wrong with the card.\nThe show is about to begin.', fr: 'La carte est en règle.\nLe spectacle va commencer.' },
      blurb: {
        zh: '《我要验牌》是一款第一人称平台跳跃解谜游戏。在有限的操作和空间中，请尽情发挥你的想象力，展现卡牌大师的魅力吧。',
        en: 'One Big Card is a first-person puzzle platformer. The moves are few and the space is tight, so let your imagination run free, and show them what a master of cards can do.',
        fr: 'One Big Card est un jeu de plateforme et de réflexion à la première personne. Peu de gestes, peu d’espace : laissez courir votre imagination et montrez tout le charme d’un maître des cartes.'
      }
    }
  ];

  LR.lang = 'zh';
  LR.t = function (k) { var s = STR[LR.lang] || STR.zh; return s[k] != null ? s[k] : (STR.zh[k] != null ? STR.zh[k] : k); };
  LR.gameName = function (g) { return LR.lang === 'zh' ? g.zh : g.lat; };
  LR.i18n = function (root) {
    var els = root.querySelectorAll('[data-i18n]'), i;
    for (i = 0; i < els.length; i++) els[i].textContent = LR.t(els[i].getAttribute('data-i18n'));
    els = root.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < els.length; i++) els[i].setAttribute('aria-label', LR.t(els[i].getAttribute('data-i18n-aria')));
  };

  /* A line of text that fades out, changes, and fades back in. */
  LR.Caption = function (el) { this.el = el; this.span = el.firstElementChild || el; this.cur = null; this.timer = 0; };
  LR.Caption.prototype.set = function (text, color) {
    var key = text + '|' + (color || '');
    if (key === this.cur) return;
    this.cur = key;
    var self = this;
    this.el.classList.add('swap');
    clearTimeout(this.timer);
    this.timer = setTimeout(function () {
      self.span.textContent = text;
      self.el.style.color = color || '';
      self.el.classList.remove('swap');
    }, LR.reduced ? 0 : 200);
  };

  /* ---------- ripples: expanding rings on the water ---------- */
  function Ripples() { this.list = []; this.persp = 0.34; }
  Ripples.prototype.add = function (x, y, s, delay) {
    this.list.push({ x: x, y: y, s: s, age: -(delay || 0), life: 2.0 + 1.9 * s, v: 105 + 75 * s });
    if (this.list.length > 56) this.list.shift();
  };
  Ripples.prototype.drop = function (x, y, k) {
    k = k || 1;
    this.add(x, y, 1 * k, 0); this.add(x, y, 0.7 * k, 0.24); this.add(x, y, 0.45 * k, 0.5);
  };
  Ripples.prototype.step = function (dt) {
    var l = this.list, i, n = 0;
    for (i = 0; i < l.length; i++) { l[i].age += dt; if (l[i].age < l[i].life) l[n++] = l[i]; }
    l.length = n;
  };
  Ripples.prototype.active = function () { return this.list.length > 0; };
  /* wave height at a point: roughly -1..1 */
  Ripples.prototype.field = function (x, y) {
    var w = 0, l = this.list, p = this.persp, i, r, dx, dy, d, f;
    for (i = 0; i < l.length; i++) {
      r = l[i]; if (r.age <= 0) continue;
      dx = x - r.x; dy = (y - r.y) / p;
      d = Math.sqrt(dx * dx + dy * dy) - (6 + r.v * r.age);
      if (d > 75 || d < -75) continue;
      f = 1 - r.age / r.life;
      w += r.s * f * Math.sqrt(f) * Math.exp(-d * d / 900) * Math.cos(d * 0.19);
    }
    return w;
  };
  Ripples.prototype.draw = function (ctx, color, yTop, yBottom, W) {
    var l = this.list, i, r, rad, f, a;
    if (!l.length) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, yTop, W, yBottom - yTop); ctx.clip();
    ctx.lineWidth = 1;
    for (i = 0; i < l.length; i++) {
      r = l[i]; if (r.age <= 0) continue;
      rad = 6 + r.v * r.age; f = 1 - r.age / r.life; a = 0.5 * r.s * f * f;
      if (a < 0.004) continue;
      ctx.strokeStyle = rgba(color, a.toFixed(3));
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * this.persp, 0, 0, Math.PI * 2); ctx.stroke();
      if (rad > 22) {
        ctx.strokeStyle = rgba(color, (a * 0.4).toFixed(3));
        ctx.beginPath(); ctx.ellipse(r.x, r.y, rad - 12, (rad - 12) * this.persp, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  };
  LR.Ripples = Ripples;

  /* Turns pointer movement into a wake of small ripples. */
  function Wake(rip) { this.rip = rip; this.lx = null; this.ly = null; this.acc = 0; this.accSky = 0; }
  Wake.prototype.move = function (x, y, wl, yMax) {
    if (this.lx == null) { this.lx = x; this.ly = y; return; }
    var d = Math.hypot(x - this.lx, y - this.ly);
    this.lx = x; this.ly = y;
    if (y > wl + 2 && y < (yMax || 1e9)) {
      this.acc += d;
      if (this.acc > 44) { this.rip.add(x, y, clamp(0.2 + d / 90, 0.2, 0.5), 0); this.acc = 0; }
    } else if (y <= wl + 2) {
      this.accSky += d;
      if (this.accSky > 150) { this.rip.add(x, wl + 5, 0.16, 0); this.accSky = 0; }
    }
  };
  Wake.prototype.reset = function () { this.lx = null; };
  LR.Wake = Wake;

  /* ---------- the lake: glints drawn as thin lens shapes, like the logo's own water marks ---------- */
  function Lake(seed) { this.seed = seed || 1; this.g = []; }
  function exclFactor(x, y, ex) {
    var f = 1, i, e, dx, dy, d;
    for (i = 0; i < ex.length; i++) {
      e = ex[i];
      dx = Math.max(e.x - x, 0, x - (e.x + e.w)); dy = Math.max(e.y - y, 0, y - (e.y + e.h));
      d = Math.sqrt(dx * dx + dy * dy);
      f *= clamp(d / (e.f || 40), 0, 1);
    }
    return f;
  }
  Lake.prototype.layout = function (W, H, wl, moonX, excl, opts) {
    opts = opts || {};
    var R = LR.rng(this.seed), g = [], depth = H - wl, rows = clamp(Math.round(depth / 9), 14, 58), i, k, u, y, n, x, kind;
    var spread = opts.spread == null ? 1 : opts.spread;
    for (i = 0; i < rows; i++) {
      u = (i + 0.5) / rows;
      y = wl + 5 + (depth - 8) * Math.pow(u, 1.5);
      /* the moon's path on the water */
      n = 1 + (R() < 0.75 ? 1 : 0) + (R() < 0.35 ? 1 : 0);
      for (k = 0; k < n; k++) {
        x = moonX + (R() + R() + R() - 1.5) * (22 + u * W * 0.085) * spread;
        g.push({ x: x, y: y, u: u, kind: 0, len: (14 + 70 * u) * (0.5 + R()), h: 0.7 + 1.9 * u, a: (0.62 - 0.3 * u) * (0.55 + 0.45 * R()), ph: R() * 6.283, sp: 0.5 + R() * 1.3, dr: (R() - 0.5) * 10 });
      }
      /* quiet glints across the rest of the lake */
      n = Math.round(W / 520 * (0.4 + R() * 1.3));
      for (k = 0; k < n; k++) {
        x = R() * W;
        g.push({ x: x, y: y, u: u, kind: 1, len: (18 + 90 * u) * (0.45 + R()), h: 0.6 + 1.5 * u, a: 0.06 + 0.15 * R(), ph: R() * 6.283, sp: 0.25 + R() * 0.8, dr: (R() - 0.5) * 16 });
      }
    }
    for (i = 0; i < g.length; i++) g[i].ex = exclFactor(g[i].x, g[i].y, excl || []);
    this.g = g; this.W = W; this.H = H; this.wl = wl;
  };
  /* o: {light, path:[rgb], field:[rgb], ripples, still} */
  Lake.prototype.draw = function (ctx, t, o) {
    var g = this.g, i, q, a, w, y, L, hh, tw, x, rip = o.ripples, light = o.light == null ? 1 : o.light, kind = -1;
    for (i = 0; i < g.length; i++) {
      q = g[i];
      if (q.ex <= 0.01) continue;
      tw = o.still ? 0.75 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * q.sp + q.ph));
      a = q.a * tw * q.ex * (q.kind === 0 ? light : 0.35 + 0.65 * light);
      w = rip ? rip.field(q.x, q.y) : 0;
      if (w) a *= 1 + 1.6 * Math.abs(w);
      if (a < 0.012) continue;
      if (q.kind !== kind) { kind = q.kind; ctx.fillStyle = rgba(kind === 0 ? o.path : o.field, 1); }
      ctx.globalAlpha = a > 1 ? 1 : a;
      x = q.x + (o.still ? 0 : Math.sin(t * 0.21 + q.ph) * q.dr);
      y = q.y + w * 3.2; L = q.len * (1 + 0.25 * w) * 0.5; hh = q.h * (1 + 0.5 * Math.abs(w));
      ctx.beginPath();
      ctx.moveTo(x - L, y);
      ctx.quadraticCurveTo(x, y - hh * 2, x + L, y);
      ctx.quadraticCurveTo(x, y + hh * 2, x - L, y);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  LR.Lake = Lake;

  /* night sky above, darker water below */
  LR.backdrop = function (ctx, W, H, wl, light) {
    var k = light == null ? 1 : light, g;
    g = ctx.createLinearGradient(0, 0, 0, wl);
    g.addColorStop(0, rgba(mix([13, 19, 26], [16, 24, 32], k), 1));
    g.addColorStop(1, rgba(mix([15, 22, 29], [21, 31, 41], k), 1));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, wl);
    g = ctx.createLinearGradient(0, wl, 0, H);
    g.addColorStop(0, rgba(mix([12, 18, 24], [17, 25, 33], k), 1));
    g.addColorStop(1, rgba(mix([8, 12, 17], [10, 15, 21], k), 1));
    ctx.fillStyle = g; ctx.fillRect(0, wl, W, H - wl);
  };
  /* a faint horizon line that leaves the middle (where the logo stands) empty */
  LR.horizon = function (ctx, W, wl, gapL, gapR, color, alpha) {
    var g;
    if (gapL > 8) {
      g = ctx.createLinearGradient(0, 0, gapL, 0);
      g.addColorStop(0, rgba(color, 0)); g.addColorStop(0.55, rgba(color, alpha)); g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g; ctx.fillRect(0, wl - 0.5, gapL, 1);
    }
    if (gapR < W - 8) {
      g = ctx.createLinearGradient(gapR, 0, W, 0);
      g.addColorStop(0, rgba(color, 0)); g.addColorStop(0.45, rgba(color, alpha)); g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g; ctx.fillRect(gapR, wl - 0.5, W - gapR, 1);
    }
  };

  /* a moon's reflection: a disc cut into horizontal lines, fading downward */
  LR.slicedDisc = function (ctx, cx, cy, r, t, hover, base, accent, appear, rip) {
    if (appear <= 0) return;
    var n = 9, pitch = r * 2 / n, j, yy, half, a, xo, col = mix(base, accent, hover);
    ctx.lineCap = 'round'; ctx.lineWidth = pitch * 0.5;
    for (j = 0; j < n; j++) {
      yy = cy - r + (j + 0.5) * pitch;
      half = Math.sqrt(Math.max(0, r * r - (yy - cy) * (yy - cy))) - pitch * 0.25;
      if (half < 1) continue;
      a = lerp(lerp(0.6, 0.95, hover), lerp(0.08, 0.3, hover), j / (n - 1)) * appear;
      xo = (rip ? rip.field(cx, yy) * 7 : 0) + (LR.reduced ? 0 : hover * Math.sin(t * 2.4 + j * 0.9) * 2);
      ctx.strokeStyle = rgba(col, a.toFixed(3));
      ctx.beginPath(); ctx.moveTo(cx - half + xo, yy); ctx.lineTo(cx + half + xo, yy); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  };

  /* ---------- the logo ---------- */
  var uid = 0;
  var VB = LR.VB = { x: 97, y: 252, w: 1254, h: 552, wl: 573.6 };   /* logo viewBox; wl = its own waterline */
  LR.logoRect = function (W, wl, Lw) {
    return { x: (W - Lw) / 2, y: wl - Lw * (VB.wl - VB.y) / VB.w, w: Lw, h: Lw * VB.h / VB.w };
  };
  LR.mountLogo = function (el, key) {
    var src = window.LR_LOGOS[key], P = 'L' + (++uid) + '-';
    el.innerHTML = src.replace(key === 'night' ? /(id="|url\(#)n-/g : /(id="|url\(#)d-/g, '$1' + P);
    var svg = el.firstElementChild;
    function $(id) { return svg.querySelector('#' + P + id); }
    return {
      el: el, svg: svg, P: P, key: key,
      moon: $('moon'), rim: $('rim'), rip: $('rip'), refl: $('refl'), wave: $('wave'), wavecr: $('wavecr'), name: $('name'),
      clouds: Array.prototype.slice.call(svg.querySelectorAll('.lr-cl')),
      stripes: Array.prototype.slice.call(svg.querySelectorAll('.lr-st')),
      letters: Array.prototype.slice.call($('letters').children)
    };
  };

  /* Plays the logo in, part by part, and always ends on the untouched standard logo. */
  function LogoIntro(h) { this.h = h; this.dur = 4.8; this.prepared = false; }
  LogoIntro.prototype.prepare = function () {
    if (this.prepared) return;
    var h = this.h, xs = [], i, p, L, d, subs, self = this;
    for (i = 0; i < h.letters.length; i++) {
      p = h.letters[i]; L = 620;
      try { if (p.getTotalLength) L = p.getTotalLength() || 620; } catch (e) { }
      p._L = L; p._x = parseFloat(p.getAttribute('data-x')) || 0; xs.push(p._x);
      p.setAttribute('stroke', p.getAttribute('fill')); p.setAttribute('stroke-width', '1.1');
      p.setAttribute('stroke-dasharray', L + ' ' + L);
    }
    this.x0 = Math.min.apply(null, xs); this.x1 = Math.max.apply(null, xs);
    for (i = 0; i < h.stripes.length; i++) { h.stripes[i]._os = h.stripes[i].getAttribute('fill-opacity'); h.stripes[i]._o = parseFloat(h.stripes[i]._os) || 1; }
    d = h.rip.firstElementChild.getAttribute('d'); this.ripD = d;
    subs = d.split(/(?=M)/).filter(function (s) { return s.trim(); });
    while (h.rip.firstChild) h.rip.removeChild(h.rip.firstChild);
    this.subs = subs.map(function (s) {
      var el = document.createElementNS('http://www.w3.org/2000/svg', 'path'), nums = s.match(/-?\d+\.?\d*/g).map(Number), mn = 1e9, mx = -1e9, k;
      for (k = 0; k < nums.length; k += 2) { if (nums[k] < mn) mn = nums[k]; if (nums[k] > mx) mx = nums[k]; }
      el.setAttribute('d', s); el._d = Math.abs((mn + mx) / 2 - 724);
      h.rip.appendChild(el); return el;
    });
    this.dmax = Math.max.apply(null, this.subs.map(function (s) { return s._d; })) || 1;
    this.prepared = true;
  };
  LogoIntro.prototype.set = function (T) {
    this.prepare();
    var h = this.h, i, p, e, s0, k;
    /* moon rises from behind the waterline; its bright rim comes last */
    e = ease.out4(seg(T, 0.5, 2.9));
    h.moon.setAttribute('transform', 'translate(0 ' + ((1 - e) * 285).toFixed(2) + ')');
    h.rim.style.opacity = seg(T, 2.3, 3.1).toFixed(3);
    /* letters: outline drawn left to right, then filled */
    for (i = 0; i < h.letters.length; i++) {
      p = h.letters[i];
      s0 = 1.3 + (p._x - this.x0) / (this.x1 - this.x0 || 1) * 1.1;
      e = ease.inOut(seg(T, s0, s0 + 0.65));
      k = seg(T, s0 + 0.35, s0 + 0.9);
      p.setAttribute('stroke-dashoffset', (p._L * (1 - e)).toFixed(1));
      p.setAttribute('fill-opacity', k.toFixed(3));
      p.setAttribute('stroke-opacity', (e > 0 ? 1 - seg(T, s0 + 0.7, s0 + 1.0) : 0).toFixed(3));
    }
    /* reflection lines light up top to bottom */
    for (i = 0; i < h.stripes.length; i++) h.stripes[i].setAttribute('fill-opacity', (h.stripes[i]._o * seg(T, 2.9 + i * 0.07, 3.3 + i * 0.07)).toFixed(3));
    /* water marks spread out from under the moon */
    for (i = 0; i < this.subs.length; i++) { s0 = 3.1 + this.subs[i]._d / this.dmax * 0.7; this.subs[i].style.opacity = ease.out(seg(T, s0, s0 + 0.5)).toFixed(3); }
    /* the wave flows from M to P */
    h.wavecr.setAttribute('width', (parseFloat(h.wavecr.getAttribute('data-w')) * ease.inOut(seg(T, 3.3, 4.2))).toFixed(1));
    /* thin clouds drift in from both sides */
    for (i = 0; i < h.clouds.length; i++) {
      e = ease.out(seg(T, 2.6 + i * 0.12, 4.0 + i * 0.12));
      h.clouds[i].style.opacity = e.toFixed(3);
      h.clouds[i].setAttribute('transform', 'translate(' + ((h.clouds[i].getAttribute('data-s') === 'L' ? -1 : 1) * (1 - e) * 70).toFixed(1) + ' 0)');
    }
    e = ease.out(seg(T, 3.9, 4.7));
    h.name.style.opacity = e.toFixed(3);
    h.name.setAttribute('transform', 'translate(0 ' + ((1 - e) * 9).toFixed(1) + ')');
  };
  /* Remove every trace of the animation: what is left is the standard logo file. */
  LogoIntro.prototype.finish = function () {
    if (!this.prepared) return;
    var h = this.h, i, p, el;
    h.moon.removeAttribute('transform'); h.rim.style.opacity = '';
    for (i = 0; i < h.letters.length; i++) {
      p = h.letters[i];
      p.removeAttribute('stroke'); p.removeAttribute('stroke-width'); p.removeAttribute('stroke-dasharray');
      p.removeAttribute('stroke-dashoffset'); p.removeAttribute('fill-opacity'); p.removeAttribute('stroke-opacity');
    }
    for (i = 0; i < h.stripes.length; i++) h.stripes[i].setAttribute('fill-opacity', h.stripes[i]._os);
    while (h.rip.firstChild) h.rip.removeChild(h.rip.firstChild);
    el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', this.ripD); h.rip.appendChild(el);
    h.wavecr.setAttribute('width', h.wavecr.getAttribute('data-w'));
    for (i = 0; i < h.clouds.length; i++) { h.clouds[i].style.opacity = ''; h.clouds[i].removeAttribute('transform'); }
    h.name.style.opacity = ''; h.name.removeAttribute('transform');
    this.prepared = false;
  };
  LR.LogoIntro = LogoIntro;

  /* The logo's own reflection and water marks, redrawn in thin columns so ripples can bend them.
     At rest nothing is drawn here and the vector logo shows unchanged. */
  function LogoWater(h) {
    this.h = h; this.ok = false; this.ready = false; this.hidden = false; this.rect = null;
    this.Y0 = VB.wl; this.Y1 = 690;
    this.cv = document.createElement('canvas');
    var self = this, src = h.svg.cloneNode(true), kids = Array.prototype.slice.call(src.children), i, k, id;
    for (i = 0; i < kids.length; i++) {
      k = kids[i]; id = k.getAttribute('id') || '';
      if (k.tagName.toLowerCase() !== 'defs' && id !== h.P + 'rip' && id !== h.P + 'refl') src.removeChild(k);
    }
    src.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    src.setAttribute('viewBox', VB.x + ' ' + this.Y0 + ' ' + VB.w + ' ' + (this.Y1 - this.Y0));
    src.setAttribute('width', VB.w); src.setAttribute('height', this.Y1 - this.Y0);
    try {
      var str = new XMLSerializer().serializeToString(src), img = new Image();
      img.onload = function () { self.ready = true; self.raster(); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(str);
      this.img = img;
    } catch (e) { }
  }
  LogoWater.prototype.layout = function (rect) { this.rect = rect; this.raster(); };
  LogoWater.prototype.raster = function () {
    if (!this.ready || !this.rect) return;
    var dpr = LR.dpr(), sc = this.rect.w / VB.w;
    this.dprUsed = dpr;
    this.cv.width = Math.max(1, Math.round(this.rect.w * dpr));
    this.cv.height = Math.max(1, Math.round((this.Y1 - this.Y0) * sc * dpr));
    try {
      var c = this.cv.getContext('2d'); c.clearRect(0, 0, this.cv.width, this.cv.height);
      c.drawImage(this.img, 0, 0, this.cv.width, this.cv.height); this.ok = true;
    } catch (e) { this.ok = false; }
  };
  LogoWater.prototype.show = function (hide) {
    if (hide === this.hidden) return;
    this.hidden = hide;
    this.h.rip.style.visibility = this.h.refl.style.visibility = hide ? 'hidden' : '';
  };
  /* ctx is a canvas that covers the scene, scaled to css pixels */
  LogoWater.prototype.draw = function (ctx, rip, allow) {
    var on = !!(allow && this.ok && rip.active());
    this.show(on);
    if (!on) return;
    var dpr = this.dprUsed, r = this.rect, sc = r.w / VB.w, x0 = Math.round(r.x * dpr), y0 = (r.y + (this.Y0 - VB.y) * sc) * dpr,
      hh = this.cv.height, step = Math.max(2, Math.round(2 * dpr)), amp = clamp(4.5 * sc, 1.6, 4) * dpr, yRef = (y0 + hh * 0.3) / dpr, x, off, w;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath(); ctx.rect(x0, Math.round(y0) + 1, this.cv.width, hh + amp); ctx.clip();
    for (x = 0; x < this.cv.width; x += step) {
      w = Math.min(step, this.cv.width - x);
      off = clamp(rip.field((x0 + x + step / 2) / dpr, yRef) * amp * 1.4, -amp, amp);
      ctx.drawImage(this.cv, x, 0, w, hh, x0 + x, y0 + off, w, hh);
    }
    ctx.restore();
  };
  LR.LogoWater = LogoWater;

  /* ---------- game page stub: the screen sinks under water ---------- */
  LR.dive = {
    el: null, last: null, cur: -1,
    init: function () {
      var el = this.el = document.getElementById('dive'), self = this;
      el.querySelector('.dive-close').addEventListener('click', function () { self.close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && self.cur >= 0) self.close(); });
    },
    fill: function () {
      if (this.cur < 0) return;
      var g = LR.GAMES[this.cur], el = this.el, L = LR.lang;
      el.querySelector('.dive-genre').textContent = g.genre[L];
      el.querySelector('.dive-zh').textContent = g.zh;
      el.querySelector('.dive-lat').textContent = g.zh === g.lat ? (g.working ? LR.t('working') : '') : g.lat;
      el.querySelector('.dive-blurb').textContent = g.blurb[L];
      el.querySelector('.dive-status').textContent = LR.t('status');
      el.querySelector('.dive-close').textContent = LR.t('close');
    },
    open: function (i, x, y) {
      var el = this.el, g = LR.GAMES[i];
      this.cur = i; this.last = document.activeElement;
      el.style.setProperty('--ax', Math.round(x) + 'px'); el.style.setProperty('--ay', Math.round(y) + 'px');
      el.style.setProperty('--accent', 'rgb(' + g.accent.join(',') + ')');
      el.style.setProperty('--accent-soft', LR.rgba(g.accent, 0.16));
      this.fill();
      el.hidden = false;
      void el.offsetWidth;
      el.classList.add('open');
      var b = el.querySelector('.dive-close'); try { b.focus({ preventScroll: true }); } catch (e) { }
    },
    close: function () {
      var el = this.el, self = this;
      if (this.cur < 0) return;
      this.cur = -1;
      el.classList.remove('open');
      setTimeout(function () { if (self.cur < 0) el.hidden = true; }, LR.reduced ? 0 : 750);
      try { if (this.last && this.last.focus) this.last.focus({ preventScroll: true }); } catch (e) { }
    }
  };

  /* ---------- app shell ---------- */
  LR.scenes = {};
  LR.order = [];
  var app = LR.app = { cur: null, W: 0, H: 0, t0: 0, last: 0, built: {} };

  app.size = function () {
    var a = document.getElementById('app');
    /* on a tablet held upright and on a large monitor the whole page is set a little larger, like a poster seen from farther away */
    var p = a.parentNode, w = p.clientWidth || window.innerWidth || 1280, h = p.clientHeight || window.innerHeight || 800, k = 1, c, q, sa = LR.sa = { t: 0, r: 0, b: 0, l: 0 };
    if (w < 900 && w >= 600 && h > 700) k = Math.min(w / 620, 1.32);
    else if (w >= 900 && w <= 1000 && h <= 480) k = w / 880;
    else if (w < 1180 && w >= 900 && h > w * 1.1) k = 1.25;
    else if (w >= 900) k = 1 + Math.max(0, Math.min(Math.min(w / 1720, h / 1040), 2) - 1) * 0.62;
    k = LR.K = Math.round(k * 1000) / 1000;
    a.style.width = k === 1 ? '' : (w / k) + 'px'; a.style.height = k === 1 ? '' : (h / k) + 'px'; a.style.transformOrigin = '0 0'; a.style.transform = k === 1 ? '' : 'scale(' + k + ')';
    this.W = k === 1 ? w : w / k;
    this.H = Math.max(k === 1 ? h : h / k, 320);
    /* what the notch and the home bar take away */
    q = document.getElementById('sa');
    if (q) { c = getComputedStyle(q); sa.t = parseFloat(c.paddingTop) || 0; sa.r = parseFloat(c.paddingRight) || 0; sa.b = parseFloat(c.paddingBottom) || 0; sa.l = parseFloat(c.paddingLeft) || 0; }
  };
  app.chrome = function (top, bottom) {
    var a = document.getElementById('app');
    a.style.setProperty('--c-top', top === 'ink' ? 'rgba(27,35,41,.78)' : 'rgba(179,201,213,.86)');
    a.style.setProperty('--c-bot', bottom === 'ink' ? 'rgba(27,35,41,.8)' : 'rgba(179,201,213,.86)');
  };
  app.go = function (id, replay) {
    if (!LR.scenes[id]) id = LR.order[0];
    var sc = LR.scenes[id], prev = this.cur, root = document.getElementById('scene-' + id), i, tabs;
    if (prev && prev !== sc) {
      try { if (prev.leave) prev.leave(); } catch (e) { console.error(e); }
      document.getElementById('scene-' + prev.id).classList.remove('on');
    }
    root.classList.add('on');
    try {
      if (!this.built[id]) { sc.build(root); this.built[id] = true; LR.i18n(root); if (sc.setLang) sc.setLang(); }
      this.size();
      sc.layout(this.W, this.H);
      sc.W = this.W; sc.H = this.H;
      this.cur = sc;
      app.chrome('mist', 'mist');
      if (prev !== sc || replay) sc.enter();
    } catch (e) { console.error(e); this.cur = sc; }
    tabs = document.querySelectorAll('.tabs a');
    for (i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('href') === (this.tab || '#' + id)) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current');
    }
    document.getElementById('app').setAttribute('data-scene', id);
    document.getElementById('hint').textContent = LR.t('h_' + id);
  };
  app.route = function () { this.go(LR.order[0]); };
  app.setLang = function (L) {
    LR.lang = L;
    document.documentElement.lang = L === 'zh' ? 'zh-Hans' : (L === 'fr' ? 'fr-CA' : 'en');
    LR.i18n(document);
    var b = document.querySelectorAll('.lang button'), i, id;
    for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', b[i].getAttribute('data-lang') === L ? 'true' : 'false');
    for (id in this.built) { try { if (LR.scenes[id].setLang) LR.scenes[id].setLang(); } catch (e) { console.error(e); } }
    if (this.cur) {
      document.getElementById('hint').textContent = LR.t('h_' + this.cur.id);
      try { this.size(); this.cur.layout(this.W, this.H); } catch (e) { console.error(e); }
    }
    LR.dive.fill();
    try { localStorage.setItem('lr-proto-lang', L); } catch (e) { }
  };
  app.tick = function (now) {
    var self = app, t = now / 1000, dt = Math.min(0.05, Math.max(0, t - self.last));
    self.last = t;
    if (self.cur && !document.hidden) {
      try { self.cur.frame(t, dt); } catch (e) { if (!self.err) { self.err = true; console.error(e); } }
    }
    window.requestAnimationFrame(app.tick);
  };
  app.start = function () {
    var self = this, i, b, L = 'zh';
    /* a link may name the language (?lang=fr); then what was chosen last time; then what the browser speaks */
    L = (/[?&]lang=(zh|en|fr)\b/.exec(location.search) || [])[1];
    if (!L) try { L = localStorage.getItem('lr-proto-lang'); } catch (e) { }
    if (!STR[L]) { L = String(navigator.language || 'zh').slice(0, 2).toLowerCase(); if (!STR[L]) L = 'en'; }
    LR.dive.init();
    b = document.querySelectorAll('.lang button');
    for (i = 0; i < b.length; i++) b[i].addEventListener('click', function () { self.setLang(this.getAttribute('data-lang')); });
    document.getElementById('replay').addEventListener('click', function () { if (self.cur) self.go(self.cur.id, true); });
    var rz = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () { if (!self.cur) return; self.size(); try { self.cur.layout(self.W, self.H); self.cur.W = self.W; self.cur.H = self.H; } catch (e) { console.error(e); } }, 80);
    });
    this.setLang(L);
    this.route();
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { if (self.cur) { try { self.size(); self.cur.layout(self.W, self.H); } catch (e) { } } });
    }
    window.requestAnimationFrame(app.tick);
  };
})();
