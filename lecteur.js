/* Moteur de lecture, commun à l'éditeur et à la page « Lire » partagée.
   window.Lecteur(getP) : getP renvoie le projet à lire. */
(function (root) {
'use strict';
const W = root.Wall;
function h(tag, at, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div');
  if (cls.length) e.className = cls.join(' ');
  if (name === 'button') e.type = 'button';
  for (const k in at || {}) {
    const v = at[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(3).forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : String(c)); });
  return e;
}
const dot = c => h('i.dot', { style: 'background:' + c });
const plain = s => String(s).replace(/\[\/?[a-z][^\]]*\]/gi, '').replace(/\s+/g, ' ').trim();
const colorOf = c => W.PALETTE[c] || (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#8c98a4');
const pretty = x => x.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
/* Affichage : `prog`, le texte s'écrit au fil de la lecture ; `auto`, les phrases s'enchaînent seules. */
const mode = { prog: false, auto: false, own: false };
try { Object.assign(mode, JSON.parse(localStorage.getItem('fil-affichage')) || {}); } catch (e) {}
function setMode(v) { Object.assign(mode, v, { own: true }); try { localStorage.setItem('fil-affichage', JSON.stringify(mode)); } catch (e) {} }
/* Mêmes réglages que dans le jeu : 45 caractères par seconde ; en Auto, 1,2 s puis 0,03 s par caractère. */
const CPS = 45, WAIT = 1200, WAITC = 30;
/** Écrit un élément lettre à lettre sans que la mise en page bouge. Renvoie de quoi le terminer d'un coup. */
function typeOut(el, done) {
  const parts = [], walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { if (c.data) parts.push(c); } else if (!c.classList.contains('sp') && c.tagName !== 'SMALL') walk(c); }); }; walk(el);
  const bits = parts.map(t => { const s = document.createElement('span'), full = t.data; s.style.visibility = 'hidden'; s.textContent = full; t.data = ''; t.after(s); return { t, s, full }; }), total = bits.reduce((a, b) => a + b.full.length, 0);
  let raf = 0, t0 = performance.now(), over = false;
  const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); bits.forEach(b => { b.t.data = b.full; b.s.remove(); }); done(); };
  const tick = now => { let k = Math.floor((now - t0) / 1000 * CPS); if (k >= total || !el.isConnected) return end(); bits.forEach(b => { const m = Math.max(0, Math.min(b.full.length, k)); if (b.t.data.length !== m) { b.t.data = b.full.slice(0, m); b.s.textContent = b.full.slice(m); } k -= b.full.length; }); raf = requestAnimationFrame(tick); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) end(); else raf = requestAnimationFrame(tick); return end;
}
/** Dévoile les paragraphes `ps` à partir de `from`, phrase par phrase, puis `tail` (bruits en direct, choix). Un appui
    termine la phrase, le suivant passe à la suite ; les bruits du mur suivent tout seuls. */
function reveal(play, pg, ps, tail, from) {
  const S = play.S, ok = () => pg.isConnected && play.S === S, soft = e => e.classList.contains('par') || e.classList.contains('fx') || e.classList.contains('did');
  let cur = from - 1, typing = null, T = 0, over = false; const len = e => e.textContent.length, next = i => { for (i++; i < ps.length; i++) if (ps[i]) return i; return -1; };
  const vis = e => { e.hidden = false; const c = e.closest('.phone'); if (c) c.hidden = false; }, msg = e => !!e && e.classList.contains('msg');
  ps.slice(from).forEach(e => { if (e) e.hidden = true; }); pg.querySelectorAll('.phone').forEach(c => { if (![...c.lastChild.children].some(e => !e.hidden)) c.hidden = true; }); tail.forEach(e => { if (e) e.hidden = true; }); pg.classList.add('prog');
  const more = h('div.more', { 'aria-hidden': 'true' }), bAuto = h('button', { 'aria-pressed': String(mode.auto), onclick: () => { setMode({ auto: !mode.auto }); bAuto.setAttribute('aria-pressed', String(mode.auto)); if (!typing) settle(); } }, 'Auto');
  const bar = h('div.vn', null, bAuto, h('button', { onclick: () => { while (!over) flush(); } }, 'Tout afficher')); pg.after(bar);
  const see = (e, at) => { const y = pg.scrollTop + e.getBoundingClientRect().bottom - pg.getBoundingClientRect().top - pg.clientHeight * at; if (y > pg.scrollTop) pg.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const finish = () => { if (over) return; over = true; clearTimeout(T); play.rev = null; more.remove(); bar.remove(); pg.classList.remove('prog'); pg.removeEventListener('click', tap); tail.forEach(e => { if (e) e.hidden = false; }); const e = tail[tail.length - 1]; if (e) see(e, .97); };
  /* Ce qui suit une phrase finie : un bruit arrive seul, le récit attend un appui (ou l'Auto). */
  const settle = () => {
    clearTimeout(T); if (over) return; const n = next(cur), e = ps[cur]; if (n < 0) { T = setTimeout(() => ok() && finish(), cur < from ? 0 : e.classList.contains('par') ? 700 : 350); return; }
    const chat = msg(ps[n]) && !!e && !!e.closest('.phone') && e.closest('.phone') === ps[n].closest('.phone') && (msg(e) || e.classList.contains('sys') || e.classList.contains('par')), own = soft(ps[n]) || chat || (e && e === ps[cur] && ps[n].classList.contains('sys')), wait = chat ? (ps[n].classList.contains('out') ? Math.min(2000, 700 + 22 * len(ps[n])) : 450 + 12 * len(e)) : own ? (e && e.classList.contains('par') ? 500 + 20 * len(e) : 450) : WAIT + WAITC * (e ? len(e) : 0);
    more.classList.toggle('on', !own); if (cur < from && play.rev == null) return show(n); if (own || mode.auto) T = setTimeout(() => { if (!ok()) return; document.hidden ? settle() : show(n); }, wait);
  };
  const show = i => { clearTimeout(T); more.classList.remove('on'); cur = i; const e = ps[i]; vis(e); (e.closest('.phone') || e).after(more); play.rev = i + 1;
    if (msg(e)) {      // message : les trois points d'abord s'il est reçu, puis la bulle entière
      if (e.classList.contains('out') || matchMedia('(prefers-reduced-motion: reduce)').matches) { see(e, .7); return settle(); }
      const d = h('p.msg.in.tail.dots', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i')); e.hidden = true; e.before(d); see(d, .7);
      const fin = () => { clearTimeout(T); d.remove(); typing = null; e.hidden = false; see(e, .7); settle(); }; typing = fin; T = setTimeout(() => ok() && fin(), Math.min(2200, 700 + 22 * len(e))); return;
    }
    see(e, .66); if (e.classList.contains('fx') || e.classList.contains('sys')) return settle(); let sync = true; const end = typeOut(e, () => { typing = null; if (!sync) settle(); }); sync = false; if (e.querySelector('[style*="hidden"]')) typing = end; else settle(); };
  /* Montre d'un coup l'élément en cours ou le suivant, sans l'écrire. */
  const flush = () => { clearTimeout(T); if (typing) { const f = typing; typing = null; f(); clearTimeout(T); } const n = next(cur); if (n < 0) return finish(); cur = n; vis(ps[n]); (ps[n].closest('.phone') || ps[n]).after(more); play.rev = n + 1; };
  const tap = ev => {
    if (ev && ev.target.closest('button,.log.live')) return; if (!ok() || over) return;
    if (typing && !soft(ps[cur])) return typing();
    if (typing) { const f = typing; typing = null; f(); } clearTimeout(T);
    let n = next(cur); while (n >= 0 && soft(ps[n])) { flush(); n = next(cur); }
    n < 0 ? settle() : show(n);
  };
  pg.addEventListener('click', tap); settle();
}
/** Fait vivre les bulles minutées : chacune disparaît au bout de son temps, et le moment se termine au bout du sien. Le temps
    ne passe que si les bulles sont à l'écran, et après de quoi lire ce qui vient de s'afficher. */
function timing(play, end, fresh, go) {
  const w = play.wait, m = w && w.mom; if (!w || !w.bub || !(m.dur || w.opts.some(o => o.life))) return;
  const S = play.S, bs = [...end.querySelectorAll('.opt')], bar = end.querySelector('.tbar i'), wait = w.opts.findIndex(o => o.wait), timed = w.opts.filter(o => !o.wait);
  let grace = mode.prog ? .6 : Math.min(9, .8 + fresh.reduce((a, e) => a + (e ? e.textContent.length : 0), 0) / 28), last = performance.now();
  const show = () => {
    w.opts.forEach((o, i) => { if (!o.life) return; const left = o.life - (m.t - o.born); bs[i].style.setProperty('--left', Math.max(0, left / o.life)); if (left <= 0 && !bs[i].disabled) { bs[i].disabled = true; bs[i].classList.add('gone'); } });
    if (bar) bar.style.transform = 'scaleX(' + Math.max(0, 1 - m.t / m.dur) + ')';
  };
  const tick = now => {
    if (!end.isConnected || play.S !== S || play.wait !== w) return;
    const dt = Math.min(.25, (now - last) / 1000), b = end.getBoundingClientRect(); last = now;
    if (!document.hidden && !end.hidden && b.height && b.top < innerHeight - 90 && b.bottom > 60 && !document.querySelector('.veil')) { if (grace > 0) grace -= dt; else { m.t += dt; show(); } }
    if (wait >= 0 && (m.dur ? m.t >= m.dur : timed.length && timed.every(o => o.life && m.t - o.born >= o.life))) return go(wait);
    requestAnimationFrame(tick);
  };
  show(); requestAnimationFrame(tick);
}
/** À partir de quel paragraphe écrire, ou -1 pour tout montrer. `play.fresh` : passage nouveau ; `play.rev` : lecture en cours. */
function revealFrom(play, ps, pick) { const f = play.fresh; play.fresh = false; if (!mode.prog) { play.rev = null; return -1; } if (f) { play.rev = null; return pick ? ps.indexOf(pick) + 1 : 0; } return typeof play.rev === 'number' && play.rev <= ps.length ? play.rev : -1; }
root.Lecteur = getP => {
const P = new Proxy({}, { get: (_, k) => getP()[k] });
const node = id => P.nodes.find(n => n.id === id);
const chr = id => P.chars.find(c => c.id === id);
/** Nom d'un lieu : « Bar · Arrière-salle » dans les listes, « arrière-salle » dans une phrase. */
const placeWord = x => W.placeWord(P, x);
const placeName = x => [...x.split(':').slice(0, -1).map(pretty), placeWord(x).replace(/^./, c => c.toUpperCase())].join(' · ');
const refColor = t => t[0] === 'l' ? ((P.placeColors || {})[t.slice(2)] || '#8c98a4') : colorOf((chr(t.slice(2)) || {}).color);
const refTint = t => { const c = refColor(t); return /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#8c98a4'; };
/** Texte en morceaux : noms en gras, lieux soulignés, chacun dans sa couleur. */
const inked = (text, tags) => W.segments(P, text, tags).map(s => s.ref ? h('span.' + (s.ref[0] === 'l' ? 'pl' : 'nm'), { style: '--c:' + refTint(s.ref) }, s.text) : document.createTextNode(s.text));
const nameEl = id => h('span.nm', { style: '--c:' + refTint('c:' + id) }, (chr(id) || { name: id }).name);
/** [i] et [b] du jeu s'affichent comme tels ; les autres balises sont retirées. */
function rich(t, tags) {
  const root = h('span'); let at = root;
  t.replace(/\[(\/?)([a-z]+)[^\]]*\]|([^[]+|\[)/gi, (m, end, tag, txt) => {
    if (txt) at.append(...inked(txt, tags));
    else if (/^[ib]$/i.test(tag)) { if (!end) { const e = h(tag.toLowerCase() === 'i' ? 'em' : 'strong'); at.append(e); at = e; } else if (at !== root) at = at.parentNode; }
    return '';
  });
  return root;
}

function lineText(l) {
  switch (l.t) {
    case 'say': return plain(l.text) || '…';
    case 'act': { const a = P.acts.find(x => x.id === l.act); return a ? a.name : 'Action supprimée'; }
    case 'jalon': return l.name + ((l.op || '=') === '=' ? (l.val && l.val !== 'vrai' ? ' = ' + l.val : '') : ' ' + l.op + ' ' + l.val);
    case 'emo': return Object.keys(l.ax || {}).filter(k => l.ax[k]).map(k => W.AXES[k] + ' ' + (l.ax[k] > 0 ? '+' : '') + String(l.ax[k]).replace('.', ',')).join(', ') || 'Émotion';
    case 'wait': return 'Pause ' + String(l.sec || 0).replace('.', ',') + ' s';
    case 'tel': return (l.dir === 'out' ? 'Envoie à ' : 'Reçoit de ') + (l.who || '…') + ' : ' + plain(l.text);
    case 'lieu': return 'Lieu : ' + (l.place ? placeName(l.place) : '…');
    case 'call': return 'Appelle ' + (l.to ? nameOf(l.to) : '…');
    default: return l.text.split('\n')[0];
  }
}
/** Nom affiché : le titre s'il y en a un, sinon « Intro.002 ». */
const title = n => n.title || (n.label || 'Sans titre').replace(/^./, c => c.toUpperCase());
/** Nom d'un contact du téléphone : le personnage s'il existe, sinon l'identifiant mis en forme. */
const contact = id => (chr(id) || { name: pretty(id || 'Contact') }).name;
/** Premiers mots du nœud, pour le reconnaître dans une liste. */
function snippet(n) {
  if (n.phone != null) { const l = n.lines.find(x => x.t === 'tel' && plain(x.text)); if (l) return (l.dir === 'out' ? 'Envoyé : ' : 'Reçu : ') + plain(l.text); }
  const l = n.lines.find(x => x.t === 'say' && plain(x.text)) || n.lines.find(x => x.t !== 'note');
  if (l) return lineText(l);
  const b = n.exit !== 'next' && n.branches.find(x => x.text || x.cond);
  return b ? (n.exit === 'cond' ? 'Si ' + b.cond : b.text) : '';
}
function nameOf(to) {
  if (!to) return 'À écrire';
  if (to === '@fin') return 'Fin de la scène'; if (to === '@retour') return 'Retour à l\'appel'; if (to === '@suite') return 'Termine les bulles';
  if (to[0] === '#') return to.slice(1) + ' introuvable';
  const n = node(to); return n ? title(n) + (!n.title && snippet(n) ? ' · ' + snippet(n) : '') : '?';
}

function* run(id, S) {
  let cur = id, guard = 0;
  const env = k => k in S.ax ? S.ax[k] : k === 'lieu' ? S.lieu : S.f[k];
  const val = (c, dft) => { try { return W.parseExpr(c).ev(env); } catch (e) { return dft; } };
  const fill = t => (t.replace(/\{([^}]+)\}/g, (m, x) => { const v = val(x, m); return v === undefined || v === false ? 'faux' : v === true ? 'vrai' : typeof v === 'number' ? Math.round(v * 100) / 100 : v; }));
  function* lines(ls) {
    for (const l of ls) {
      if (l.t === 'say') { if (l.text.trim()) yield { k: 'say', who: l.who, expr: l.expr, text: fill(l.text), tags: l.tags }; }
      else if (l.t === 'jalon' && l.name) { const v = val(l.val || 'vrai', true), o = S.f[l.name]; S.f[l.name] = l.op === '+=' ? (+o || 0) + +v : l.op === '-=' ? (+o || 0) - +v : v; yield { k: 'fx', text: l.name + ' = ' + (S.f[l.name] === true ? 'vrai' : S.f[l.name] === false ? 'faux' : S.f[l.name]) }; }
      else if (l.t === 'emo') { for (const a in l.ax) S.ax[a] = Math.max(-1, Math.min(1, Math.round((S.ax[a] + l.ax[a]) * 1000) / 1000)); yield { k: 'fx', text: lineText(l) }; }
      else if (l.t === 'lieu') { S.lieu = l.place; yield { k: 'fx', text: lineText(l) }; }
      else if (l.t === 'call') { if (node(l.to)) { const w = S.wall, a = S.at, f = S.phone; S.stack.push(a); const r = yield* run(l.to, S); S.stack.pop(); S.wall = w; S.at = a; S.phone = f; if (r === 'fin') return 'fin'; } }
      else if (l.t === 'act') yield { k: 'act', who: l.who, text: lineText(l) };
      else if (l.t === 'tel') yield { k: 'tel', out: l.dir === 'out', who: l.who, text: fill(l.text), tags: l.tags };
      else if (l.t === 'raw') { const m = /^\s*mur\s+\S+\s+"((?:[^"\\]|\\.)*)"[^\n]*$/i.exec(l.text); yield m ? { k: 'son', text: plain(fill(m[1])) } : { k: 'fx', text: l.text }; }
      else if (l.t !== 'note') yield { k: 'fx', text: lineText(l) };
    }
  }
  /* Bruits en parallèle : chacun avance d'une phrase à chaque phrase du récit (voir flow). */
  const launch = (list, at) => (list || []).forEach(x => { if (node(x) && S.threads.length < 12 && (at || !S.heard.has(x))) S.threads.push({ it: noise(x), at, cur: x, first: true }); });
  S.start = x => { const t = { it: noise(x), at: null, cur: x, first: true }; S.threads.push(t); return t; };
  /* Lance les bruits d'un nœud ; ceux d'une piste déjà en route sont rejoints (voir sync). */
  function* fire(list, at) { for (const x of list || []) if (node(x) && !(yield { k: 'sync', x })) launch([x], at); }
  function* noise(id) {
    const seen = new Set(); let c = id;
    while (true) {
      const n = node(c); if (!n || !n.wall || seen.has(c)) return;
      if (c !== id && S.read.has(c)) return;      // le récit est déjà passé par là
      const out = yield { k: 'gate', id: c };      // boucle interrompue : on passe à ce qui la suit
      if (out) { const L = node(out); launch(L.also, null); c = L.to; continue; }
      seen.add(c); S.heard.add(c); S.told.add(c); S.f['vu.' + n.label] = true; launch(n.par, null);
      yield* lines(n.lines.filter(l => l.t !== 'call'));
      if (n.exit === 'next' && n.loop && (yield { k: 'loop', id: n.id })) { const b = W.loopBody(getP(), n)[0]; c = S.ix.ids.has(b) ? b : n.id; seen.clear(); continue; }
      let q = n;
      if (n.exit === 'cond') { q = n.branches.find(x => x.sinon || val(x.cond, false)); if (!q) return; yield* lines(q.lines.filter(l => l.t !== 'call')); }
      else if (n.exit !== 'next') return;
      launch(q.also, null); c = q.to;
    }
  }
  while (true) {
    const n = node(cur); if (!n) { S.todo = true; return 'fin'; }
    if (++guard > 500) { yield { k: 'fx', text: 'Boucle sans fin entre des nœuds : test arrêté.' }; return 'fin'; }
    S.f['vu.' + n.label] = true; S.at = n.id; S.wall = !!n.wall; S.phone = n.phone || null; S.done.add(n.id);
    for (const x of n.after || []) if (node(x)) yield { k: 'sync', x, incl: true };
    /* Le récit entre dans une suite de bruits déjà lancée : il la reprend à son compte, chaque phrase n'est entendue qu'une fois. */
    const told = n.wall && (yield { k: 'join', x: n.id });
    if (!told) yield* fire(n.par, n.id);
    if (!told && (yield* lines(n.lines)) === 'fin') return 'fin';
    let to, way = n;
    if (n.exit === 'next') to = n.to;
    else if (n.exit === 'cond') { const b = n.branches.find(x => x.sinon || val(x.cond, false)); if (!b) return 'fin'; if ((yield* lines(b.lines)) === 'fin') return 'fin'; to = b.to; way = b; }
    else {
      to = undefined; const seen = new Set();
      /* Horloge du moment de bulles : elle s'arrête pendant les lignes d'une bulle touchée, puis repart où elle en était. */
      const mom = { t: 0, born: new Map(), dur: n.exit === 'bulles' && parseFloat(String(n.dur || '').replace(',', '.')) || 0 };
      const life = b => { const o = b.opts || '', x = /(?:^|\s)duree\s*(\(.*?\))(?=\s|$)/.exec(o) || /(?:^|\s)(\d+(?:[.,]\d+)?)s(?=\s|$)/.exec(o); if (!x || n.exit !== 'bulles') return 0; const v = x[1][0] === '(' ? val(x[1], 0) : parseFloat(x[1].replace(',', '.')); return v ? Math.max(.3, +v) : 0; };
      while (to === undefined) {
        guard = 0;
        const vis = n.branches.filter(b => !b.cond || !b.cond.trim() || val(b.cond, false));
        const opts = vis.map(b => ({ text: plain(fill(b.text)) || '…', seen: seen.has(b), mute: b.mute, tint: n.exit === 'choix' ? (W.TINTS[b.tint] ? b.tint : 'blanc') : W.BUBBLES[b.color] ? b.color : 'gris', life: life(b), born: mom.born.has(b) ? mom.born.get(b) : (mom.born.set(b, mom.t), mom.t) }));
        if (n.exit === 'bulles' && (n.dur || !vis.length || opts.every(o => o.life))) opts.push({ text: 'Laisser passer le temps', wait: 1 });
        if (!opts.length) { yield { k: 'fx', text: 'Aucune option disponible.' }; return 'fin'; }
        const i = yield { k: 'choice', opts, bub: n.exit === 'bulles', mom, ph: (n.exit === 'choix' && n.phone) || null }, b = vis[i];
        if (!b) { to = n.to; break; }
        seen.add(b);
        if ((yield* lines(b.lines)) === 'fin') return 'fin';
        if (n.exit === 'bulles' && !b.to) continue;
        to = b.to === '@suite' ? n.to : b.to; if (b.to !== '@suite') way = b;
      }
    }
    S.left.add(n.id); yield* fire(way.also, null);
    if (to === '@retour') return 'retour';
    if (to === '@fin') return 'fin';
    cur = to;
  }
}
/** Prépare une lecture ({ id, inputs }) et rejoue les choix déjà faits. */
function begin(play) {
  const S = { f: {}, ax: Object.fromEntries(Object.keys(W.AXES).map(k => [k, 0])), lieu: '', at: play.id, threads: [], heard: new Set(), done: new Set(), told: new Set(), read: new Set(), left: new Set(), stack: [], ix: cueIndex(play.id) };
  Object.assign(play, { S, log: [], it: run(play.id, S), wait: null, over: false });
  flow(play);
  for (let k = 0; k < play.inputs.length; k++) {
    const [i, n] = [].concat(play.inputs[k]);      // option choisie, nombre de bruits entendus avant
    if (!play.wait || !play.wait.opts[i]) { play.inputs.length = k; break; }   // l'histoire a changé depuis
    while (play.live < n && step(play));
    choose(play, i);
  }
}
const seen = k => k === 'say' || k === 'tel' || k === 'act' || k === 'son';
/** Repères entre le récit et les bruits : pour chaque bruit, les nœuds qui le déclenchent ou qui l'attendent. */
function cueIndex(start) {
  const sc = W.scope(getP(), start), at = new Map(), put = (x, c) => at.set(x, [...(at.get(x) || []), c]);
  P.nodes.forEach(n => {
    if (!sc.main.has(n.id)) return; (n.after || []).forEach(x => put(x, { n: n.id, wait: true })); (n.par || []).forEach(x => put(x, { n: n.id })); W.ports(n).forEach(q => (W.holder(n, q.key).also || []).forEach(x => put(x, { n: n.id, also: true })));
  });
  const body = new Set(P.nodes.filter(n => n.wall && n.loop && !sc.main.has(n.id)).flatMap(n => W.loopBody(getP(), n)));
  return { at, pred: sc.pred, head: sc.head, body, ids: sc.ids };
}
/** Nœuds du récit encore devant nous, y compris après les retours d'appel. */
function ahead(S) {
  const k = S.at + '|' + S.stack.join(); if (S.reachKey === k) return S.reach; const R = new Set(), Q = [S.at, ...S.stack];
  while (Q.length) { const n = node(Q.pop()); if (!n || R.has(n.id)) continue; R.add(n.id); W.ports(n).forEach(q => { if (q.to) Q.push(q.to); }); W.eachLines(n, ls => ls.forEach(l => { if (l.t === 'call' && l.to) Q.push(l.to); })); }
  S.reachKey = k; return S.reach = R;
}
/** Un bruit lié à un nœud qui n'est pas encore arrivé patiente, tant que ce nœud peut encore arriver. */
function held(S, x, first) {
  if (S.end) return false; const c = (S.ix.at.get(x) || []).filter(c => c.wait ? !S.ix.body.has(x) : !first); if (!c.length || c.some(c => (c.also ? S.left : S.done).has(c.n))) return false;
  const R = ahead(S); return c.some(c => R.has(c.n));
}
/** La piste mène-t-elle au bruit x ? */
function leads(t, x) { const seen = new Set(), Q = t.gate ? [t.gate] : [t.cur]; while (Q.length) { const c = Q.pop(), n = node(c); if (c === x) return true; if (!n || !n.wall || seen.has(c)) continue; seen.add(c); W.ports(n).forEach(q => { if (q.to) Q.push(q.to); }); } return false; }
/** La boucle portée par le bruit `id` continue-t-elle ? */
function loops(S, t, id) {
  const n = node(id), u = n.loop.until || []; if (S.end) return false;
  if (!u.length) return S.ix.at.has(n.to) ? held(S, n.to, false) : true;
  if (u.some(x => S.done.has(x) || S.heard.has(x))) return false; const R = ahead(S);
  return u.some(x => R.has(x) || S.threads.some(o => o !== t && leads(o, x)) || (S.ix.at.get(x) || []).some(c => R.has(c.n)));
}
/** Amène une piste jusqu'au bruit x, sans le jouer (le nœud le déclenche) ou en le jouant (le nœud l'attendait). */
function sync(play, { x, incl }) {
  const S = play.S; if (S.heard.has(x)) return !!incl || S.ix.pred.has(x);
  let t = S.threads.find(t => leads(t, x)); if (!t) { const o = S.ix.head(x), hd = o && !S.heard.has(o.id) ? o.id : null; if (!hd && !incl) return false; t = S.start(hd || x); }
  for (let i = 0; i < 400 && S.threads.includes(t) && t.gate !== x; i++) beat(play, t, x);
  if (t.gate !== x || !S.threads.includes(t)) return !!incl;
  if (incl) { t.gate = null; t.first = false; t.cur = x; while (beat(play, t, '*')); } return true;
}
/** Le récit arrive sur le bruit x. Vrai s'il vient d'être entendu en parallèle (on ne le redit pas) ; sinon la piste qui y
    menait se termine ici, après avoir rattrapé ce qui le précède. Une boucle en cours, elle, continue. */
function join(play, x) {
  const S = play.S; if (S.told.has(x)) { S.told.delete(x); return true; } S.read.add(x);
  for (const t of S.threads.filter(t => leads(t, x))) {
    const k = t.ask || (t.again && t.loop); if (k && loops(S, t, k)) continue;
    for (let i = 0; i < 400 && S.threads.includes(t) && t.gate !== x; i++) beat(play, t, x);
    S.threads = S.threads.filter(o => o !== t);
  }
  return false;
}
/** Fait entendre une phrase d'un bruit ; faux quand il est fini ou qu'il patiente. `stop` : avance sans patienter, jusqu'à ce bruit ('*' : le suivant). */
function beat(play, t, stop) {
  const S = play.S;
  for (let i = 0; i < 200; i++) {
    if (t.ask) { if (stop === '*') return false; t.send = t.again = !stop && loops(S, t, t.ask); if (t.again) t.loop = t.ask; t.ask = null; }
    if (t.gate && t.again && stop !== '*' && (stop ? !W.loopBody(getP(), node(t.loop)).includes(stop) : !loops(S, t, t.loop))) { t.send = t.loop; t.again = false; t.gate = null; }
    if (t.gate) { if (stop ? stop === '*' || t.gate === stop : held(S, t.gate, t.first)) return false; t.cur = t.gate; t.gate = null; t.first = false; }
    const x = t.it.next(t.send); t.send = undefined; if (x.done) { S.threads = S.threads.filter(o => o !== t); return false; }
    if (x.value.k === 'loop') { t.ask = x.value.id; continue; }
    if (x.value.k === 'gate') { t.gate = x.value.id; continue; }
    play.log.push({ ...x.value, w: true, par: true, rep: t.again || undefined }); if (seen(x.value.k)) return true;
  }
  return false;
}
/** Pendant un choix : la phrase suivante, chaque bruit à son tour ; faux quand il n'y a plus rien à entendre. */
function step(play) {
  const S = play.S, tried = new Set(); let t; if (play.live >= 150) return false;      // une boucle s'arrête d'elle-même si le lecteur s'absente
  while ((t = S.threads.find(o => !tried.has(o)))) { tried.add(t); if (beat(play, t)) { if (S.threads.includes(t)) S.threads = [...S.threads.filter(o => o !== t), t]; play.live++; return true; } }
  return false;
}
/** Déroule tout le récit jusqu'au prochain choix, ou jusqu'à la fin. */
function flow(play, input) {
  const S = play.S, pump = () => [...S.threads].forEach(t => beat(play, t));
  let r = play.it.next(input), mark = play.log.length;
  while (!r.done && r.value.k !== 'choice') {
    if (r.value.k === 'sync') { r = play.it.next(sync(play, r.value)); continue; }
    if (r.value.k === 'join') { r = play.it.next(join(play, r.value.x)); continue; }
    play.log.push({ ...r.value, w: S.wall, ph: S.wall ? null : S.phone || (r.value.k === 'tel' ? r.value.who : null) }); mark = play.log.length; if (seen(r.value.k)) pump(); r = play.it.next();
  }
  if (r.done) S.end = true;
  if (r.done) for (let i = 0; i < 400 && S.threads.length; i++) pump();      // à la fin, les bruits en cours se terminent
  play.over = !!r.done; play.wait = r.done ? null : r.value; play.mark = mark; play.live = 0;
  if (!r.done && play.log.length === mark) step(play);      // devant un choix, ils continuent en direct (voir scene)
}
/** Choix du lecteur. Les bruits pas encore entendus continuent dans la suite du récit. */
function pickOpt(play, i) { play.inputs.push(play.live ? [i, play.live] : i); choose(play, i); play.fresh = true; }
/** Récit avant le choix, puis bande des bruits en direct : hauteur fixe, pour que les options ne bougent pas sous le doigt. */
function scene(play, details) {
  const s = story(play.wait ? play.log.slice(0, play.mark) : play.log, details); s.live = null;
  if (!play.wait || play.log.length === play.mark) return s;
  const S = play.S, box = h('div'), el = s.live = h('div.log.live', { role: 'log', 'aria-label': 'Derrière le mur', onclick: () => next() }, box); let T = 0;
  const draw = () => { box.replaceChildren(...story(play.log.slice(play.mark).slice(-14), details, true).ps.filter(Boolean)); el.scrollTop = el.scrollHeight; };
  const on = () => { const r = el.getBoundingClientRect(); return !document.hidden && r.height && r.top < innerHeight - 40 && r.bottom > 0; };
  const arm = () => { clearTimeout(T); T = setTimeout(() => { if (!el.isConnected || play.S !== S) return; on() ? next() : arm(); }, Math.min(4200, 1100 + 38 * (play.log[play.log.length - 1].text || '').length)); };
  const next = () => { clearTimeout(T); if (el.isConnected && play.S === S && play.wait && step(play)) { draw(); arm(); } };
  draw(); arm(); requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; }); return s;
}
function choose(play, i) { const o = play.wait.opts[i]; play.log.push({ k: 'pick', text: o.text, tint: o.tint, ph: play.wait.ph, mute: o.mute || o.wait }); flow(play, i); }
/** Le récit en éléments affichables ; `pick` est le dernier choix fait. */
function story(log, details, live) {
  const name = id => (chr(id) || { name: id }).name, col = id => dot(colorOf((chr(id) || {}).color));
  let who = null, pick = null;
  let wall = false, par = false;
  let told = new Set();      // une répétition n'est écrite qu'une fois entre deux phrases du récit
  /* Les messages qui se suivent avec un même contact partagent un écran de téléphone ; un bruit entendu au milieu s'y glisse. */
  const tops = []; let box = null, bc = null, run = null;
  const place = (e, el, i) => {
    let c = e.ph; if (e.par) { const n = log.slice(i + 1).find(x => !x.par && x.k !== 'fx'); c = box && n && n.ph === bc ? bc : null; if (!c && log.slice(i + 1).every(x => x.par)) c = null; }
    if (!el) return; if (!c) { box = bc = run = null; tops.push(el); return; }
    if (c !== bc) { bc = c; run = null; box = h('div.msgs'); tops.push(h('div.phone', null, h('div.ph-top', null, h('span.av', { style: 'background:' + colorOf((chr(c) || {}).color) }, contact(c).slice(0, 1).toUpperCase()), h('b', null, contact(c))), box)); }
    if (el.classList.contains('msg')) { const side = el.classList.contains('out') ? 'out' : 'in'; if (run && run.side === side) run.el.classList.remove('tail'); el.classList.add('tail'); run = { side, el }; } else run = null;
    box.append(el);
  };
  const ps = log.map((e, i) => { const el = para(e); place(e, el, i); return el; });
  function para(e) {
    if (!e.par) told = new Set(); else if (e.rep && !live && told.has(e.text)) return null; else told.add(e.text);
    if (!e.w !== !wall || !e.par !== !par) { who = null; wall = !!e.w; par = !!e.par; }
    const same = who; who = null; const el = line(e, same); if (el && e.k !== 'pick' && (e.w || e.k === 'son')) el.classList.add('mur'); if (el && e.par) el.classList.add('par'); if (el && e.rep) el.classList.add('rep'); return el;
  }
  function line(e, same) {
    if (e.k === 'say') { who = e.who || null; return h('p.story', null, e.who && same !== e.who && h('span.sp', null, col(e.who), nameEl(e.who), details && e.expr && h('span.dim', { style: 'font-weight:500' }, e.expr.replace(/_/g, ' '))), rich(e.text, e.tags)); }
    if (e.k === 'pick' && e.ph) return pick = e.mute ? h('p.sys', null, e.text) : h('p.msg.out' + (e.tint && e.tint !== 'blanc' ? '.t-' + e.tint : ''), null, rich(e.text));
    if (e.k === 'tel' && e.ph) return h('p.msg' + (e.out ? '.out' : '.in'), null, !e.out && e.who !== e.ph && h('small', null, contact(e.who)), rich(e.text, e.tags));
    if (e.k === 'pick') return pick = h('p.pick' + (e.tint ? '.t-' + e.tint : ''), null, inked(e.text));
    if (e.k === 'act') return h('p.did', null, e.who && [nameEl(e.who), ' : '], e.text);
    if (e.k === 'son') return h('p.did', null, e.text);
    if (e.k === 'tel') return h('p.tel' + (e.out ? '.out' : ''), null, h('small', null, (e.out ? 'À ' : 'De ') + name(e.who)), rich(e.text, e.tags));
    if (details) return h('p.fx', null, e.text);
    who = same; return null;
  }
  document.querySelector && tops.forEach(t => { const m = t.classList.contains('phone') && t.lastChild.lastElementChild; if (m && m.classList.contains('out') && m.classList.contains('msg')) m.append(h('i.st', null, 'Distribué')); });
  return { ps, tops, pick };
}
return { contact, h, dot, plain, colorOf, node, chr, lineText, title, snippet, nameOf, pretty, placeWord, placeName, refTint, inked, nameEl, begin, choose, pickOpt, scene, story, reveal, revealFrom, timing };
};

/* ---------- Partage en lecture ---------- */
/** Ne garde que ce qui se lit : ni notes, ni commandes, ni nœuds inaccessibles depuis `start`. */
function readable(P, start) {
  const by = new Map(P.nodes.map(n => [n.id, n])), ids = new Map(), out = [], todo = [start], sc = W.scope(P, start);
  const ref = to => { if (!to || to[0] === '@') return to || null; if (!by.has(to)) return null; if (!ids.has(to)) { ids.set(to, 'n' + ids.size); todo.push(to); } return ids.get(to); };
  const acts = new Map(), chars = new Set(), places = new Set();
  const link = l => { W.named(P, l.text || '').forEach(x => chars.add(x)); const t = (l.tags || []).filter(x => x[0] === 'l' && P.places.includes(x.slice(2))); t.forEach(x => places.add(x.slice(2))); return t.length ? t : undefined; };
  const lines = ls => ls.map(l => {
    if (l.t === 'say') { if (!l.text.trim()) return null; if (l.who) chars.add(l.who); return { t: 'say', who: l.who || undefined, text: l.text, tags: link(l) }; }
    if (l.t === 'act') { const a = P.acts.find(x => x.id === l.act); if (!a) return null; if (!acts.has(a.id)) acts.set(a.id, { id: 'a' + acts.size, name: a.name }); if (l.who) chars.add(l.who); return { t: 'act', who: l.who || undefined, act: acts.get(a.id).id }; }
    if (l.t === 'tel') { chars.add(l.who); return { t: 'tel', dir: l.dir, who: l.who, text: l.text, tags: link(l) }; }
    if (l.t === 'jalon') return { t: 'jalon', name: l.name, op: l.op, val: l.val };
    if (l.t === 'emo') return { t: 'emo', ax: l.ax };
    if (l.t === 'lieu') return { t: 'lieu', place: l.place };
    if (l.t === 'call') return l.to ? { t: 'call', to: ref(l.to) } : null;
    if (l.t === 'raw' && /^\s*mur\s+\S+\s+"[^\n]*$/i.test(l.text)) return { t: 'raw', text: l.text.replace(/^(\s*mur\s+)\S+(\s+"(?:[^"\\]|\\.)*")[\s\S]*$/i, '$1s$2') };
    return null;
  }).filter(Boolean);
  ref(start); todo.shift();
  while (todo.length) {
    const n = by.get(todo.shift()), m = { id: ids.get(n.id), label: n.label, title: n.title || undefined, wall: n.wall || undefined, lines: lines(n.lines), exit: n.exit };
    if (n.exit === 'next' || n.exit === 'bulles') m.to = ref(n.to);
    if (n.exit === 'bulles') m.dur = n.dur;
    const list = a => { const x = (a || []).map(ref).filter(Boolean); return x.length ? x : undefined; };
    if (sc.main.has(n.id)) [...W.noisesOf(n), ...(n.after || [])].forEach(x => { const o = by.has(x) && sc.head(x); if (o) ref(o.id); });
    m.par = list(n.par); m.phone = n.phone || undefined; if (n.phone) chars.add(n.phone); m.after = list(n.after); if (n.wall && n.loop) m.loop = { back: n.loop.back && sc.ids.has(n.loop.back) ? ref(n.loop.back) : undefined, until: n.loop.until && n.loop.until.map(x => sc.ids.has(x) ? ref(x) : '-') }; if (n.exit === 'next' || n.exit === 'bulles') m.also = list(n.also);
    if (n.exit !== 'next') n.branches.forEach(link);
    if (n.exit !== 'next') m.branches = n.branches.map(b => ({ text: b.text || undefined, cond: b.cond || undefined, sinon: b.sinon || undefined, color: n.exit === 'bulles' ? b.color : undefined, opts: (n.exit === 'bulles' && b.opts) || undefined, tint: (n.exit === 'choix' && b.tint) || undefined, mute: b.mute || undefined, lines: lines(b.lines), to: ref(b.to), also: list(b.also) }));
    out.push(m);
  }
  return { fil: 1, prog: mode.prog || undefined, name: P.name, start: 'n0', chars: P.chars.filter(c => chars.has(c.id)).map(c => ({ id: c.id, name: c.name, color: c.color })), acts: [...acts.values()], places: places.size ? [...places].map(x => [x, W.placeWord(P, x), (P.placeColors || {})[x]]) : undefined, nodes: out };
}
/** Remet les champs omis, et refuse ce qui n'est pas une histoire. */
function revive(d) {
  if (!d || d.fil !== 1 || !Array.isArray(d.nodes) || !d.nodes.length) throw new Error('histoire illisible');
  const lines = ls => (Array.isArray(ls) ? ls : []).map(l => ({ who: '', expr: '', text: '', ...l, text: String(l.text || '') }));
  const pl = (Array.isArray(d.places) ? d.places : []).map(x => x.map(String)), by = k => Object.fromEntries(pl.map(x => [x[0], x[k]]));
  return { places: pl.map(x => x[0]), placeNames: by(1), placeColors: by(2), name: String(d.name || 'Histoire'), start: d.start, chars: d.chars || [], acts: d.acts || [], nodes: d.nodes.map(n => ({ title: '', to: null, dur: '', ...n, lines: lines(n.lines), branches: (n.branches || []).map(b => ({ cond: '', to: null, ...b, text: String(b.text || ''), lines: lines(b.lines) })) })) };
}
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
async function pack(d) { const u = new TextEncoder().encode(JSON.stringify(d)); return root.CompressionStream ? 'z' + b64(await pipe(u, new CompressionStream('deflate'))) : 'j' + b64(u); }
async function unpack(s) { let u = un64(s.slice(1)); if (s[0] === 'z') { if (!root.DecompressionStream) throw new Error('navigateur trop ancien'); u = await pipe(u, new DecompressionStream('deflate')); } return JSON.parse(new TextDecoder().decode(u)); }
Object.assign(root.Lecteur, { readable, revive, pack, unpack, mode, setMode });
})(window);
