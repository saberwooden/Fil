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
root.Lecteur = getP => {
const P = new Proxy({}, { get: (_, k) => getP()[k] });
const node = id => P.nodes.find(n => n.id === id);
const chr = id => P.chars.find(c => c.id === id);
/** Nom d'un lieu : « Bar · Arrière-salle » dans les listes, « arrière-salle » dans une phrase. */
const placeWord = x => W.placeWord(P, x);
const placeName = x => [...x.split(':').slice(0, -1).map(pretty), placeWord(x).replace(/^./, c => c.toUpperCase())].join(' · ');
const noise = id => (P.noises || []).find(z => z.id === id);
const noiseSound = id => { const z = noise(id); return z ? z.text || z.name : id; };
const noiseName = id => id === '*' ? 'Tous les bruits' : (noise(id) || { name: id }).name;
const refColor = t => t[0] === 'b' ? (noise(t.slice(2)) || {}).color || '#8c98a4' : t[0] === 'l' ? ((P.placeColors || {})[t.slice(2)] || '#8c98a4') : colorOf((chr(t.slice(2)) || {}).color);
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
    case 'bruit': return noiseName(l.id2) + ({ on: ' : commence, ', set: ' : change, ', off: l.id2 === '*' ? ' : s\'arrêtent' : ' : s\'arrête', one: ' : une fois, ' })[l.act] + (l.act === 'off' ? '' : W.VOL[l.vol || 2]);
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
/** Premiers mots du nœud, pour le reconnaître dans une liste. */
function snippet(n) {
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
      else if (l.t === 'call') { if (node(l.to)) { const r = yield* run(l.to, S); if (r === 'fin') return 'fin'; } }
      else if (l.t === 'act') yield { k: 'act', who: l.who, text: lineText(l) };
      else if (l.t === 'tel') yield { k: 'tel', out: l.dir === 'out', who: l.who, text: fill(l.text), tags: l.tags };
      else if (l.t === 'bruit' || l.t === 'raw') {
        const z = W.noiseOf(l), had = z && S.noise.has(z.id2); W.hear(S.noise, l);
        if (!z) yield { k: 'fx', text: l.text };
        else if (z.act === 'off' || (z.act === 'set' && !had)) yield { k: 'fx', text: l.t === 'raw' ? l.text : lineText(l) };
        else yield { k: 'son', id: z.id2, vol: z.vol || 2, text: plain(fill(z.text || l.say || noiseSound(z.id2))) };
      }
      else if (l.t !== 'note') yield { k: 'fx', text: lineText(l) };
    }
  }
  while (true) {
    const n = node(cur); if (!n) { S.todo = true; return 'fin'; }
    if (++guard > 500) { yield { k: 'fx', text: 'Boucle sans fin entre des nœuds : test arrêté.' }; return 'fin'; }
    S.f['vu.' + n.label] = true; S.at = n.id;
    if ((yield* lines(n.lines)) === 'fin') return 'fin';
    let to;
    if (n.exit === 'next') to = n.to;
    else if (n.exit === 'cond') { const b = n.branches.find(x => x.sinon || val(x.cond, false)); if (!b) return 'fin'; if ((yield* lines(b.lines)) === 'fin') return 'fin'; to = b.to; }
    else {
      to = undefined; const seen = new Set();
      while (to === undefined) {
        guard = 0;
        const vis = n.branches.filter(b => !b.cond || !b.cond.trim() || val(b.cond, false));
        const opts = vis.map(b => ({ text: plain(fill(b.text)) || '…', seen: seen.has(b), tint: n.exit === 'choix' ? (W.TINTS[b.tint] ? b.tint : 'blanc') : W.BUBBLES[b.color] ? b.color : 'gris' }));
        if (n.exit === 'bulles' && (n.dur || !vis.length)) opts.push({ text: 'Laisser passer le temps', wait: 1 });
        if (!opts.length) { yield { k: 'fx', text: 'Aucune option disponible.' }; return 'fin'; }
        const i = yield { k: 'choice', opts, bub: n.exit === 'bulles' }, b = vis[i];
        if (!b) { to = n.to; break; }
        seen.add(b);
        if ((yield* lines(b.lines)) === 'fin') return 'fin';
        if (n.exit === 'bulles' && !b.to) continue;
        to = b.to === '@suite' ? n.to : b.to;
      }
    }
    if (to === '@retour') return 'retour';
    if (to === '@fin') return 'fin';
    cur = to;
  }
}
/** Prépare une lecture ({ id, inputs }) et rejoue les choix déjà faits. */
function begin(play) {
  const S = { f: {}, ax: Object.fromEntries(Object.keys(W.AXES).map(k => [k, 0])), lieu: '', at: play.id, noise: new Map() };
  Object.assign(play, { S, log: [], it: run(play.id, S), wait: null, over: false });
  flow(play);
  for (let k = 0; k < play.inputs.length; k++) {
    if (!play.wait || !play.wait.opts[play.inputs[k]]) { play.inputs.length = k; break; }   // l'histoire a changé depuis
    choose(play, play.inputs[k]);
  }
}
/** Déroule tout le récit jusqu'au prochain choix, ou jusqu'à la fin. */
function flow(play, input) {
  let r = play.it.next(input);
  while (!r.done && r.value.k !== 'choice') { play.log.push({ ...r.value, n: [...play.S.noise].map(([id, v]) => [id, v.vol]) }); r = play.it.next(); }
  play.over = !!r.done; play.wait = r.done ? null : r.value;
}
function choose(play, i) { play.log.push({ k: 'pick', text: play.wait.opts[i].text, tint: play.wait.opts[i].tint, n: [...play.S.noise].map(([id, v]) => [id, v.vol]) }); flow(play, i); }
/** Le récit en éléments affichables ; `pick` est le dernier choix fait. */
function story(log, details) {
  const name = id => (chr(id) || { name: id }).name, col = id => dot(colorOf((chr(id) || {}).color));
  let who = null, pick = null;
  const ps = log.map(e => {
    const same = who; who = null;
    if (e.k === 'say') { who = e.who || null; return h('p.story', null, e.who && same !== e.who && h('span.sp', null, col(e.who), nameEl(e.who), details && e.expr && h('span.dim', { style: 'font-weight:500' }, e.expr.replace(/_/g, ' '))), rich(e.text, e.tags)); }
    if (e.k === 'pick') return pick = h('p.pick' + (e.tint ? '.t-' + e.tint : ''), null, inked(e.text));
    if (e.k === 'act') return h('p.did', null, e.who && [nameEl(e.who), ' : '], e.text);
    if (e.k === 'son') return h('p.son.v' + e.vol, { style: '--c:' + refTint('b:' + e.id) }, e.text);
    if (e.k === 'tel') return h('p.tel' + (e.out ? '.out' : ''), null, h('small', null, (e.out ? 'À ' : 'De ') + name(e.who)), rich(e.text, e.tags));
    if (details) return h('p.fx', null, e.text);
    who = same; return null;
  });
  return { ps, pick };
}
/** Dessine, dans la marge du récit, une bande par bruit tant qu'il dure. À appeler une fois affiché. */
function bands(box, ps, log) {
  const draw = () => {
    box.querySelectorAll('.band').forEach(b => b.remove());
    const seen = ps.map((el, i) => el && [el, log[i].n || []]).filter(Boolean), lanes = [], spans = [];
    let open = new Map();
    seen.forEach(([el, st], i) => {
      const now = new Map(st);
      open.forEach((s, id) => { if (now.get(id) !== s.vol) { s.to = i; open.delete(id); if (!now.has(id)) lanes[s.lane] = null; } });
      now.forEach((vol, id) => { if (open.has(id)) return; let l = lanes.indexOf(id); if (l < 0) { l = lanes.findIndex(x => x == null); if (l < 0) l = lanes.length; lanes[l] = id; } const s = { id, vol, lane: l, from: i, to: null }; spans.push(s); open.set(id, s); });
    });
    box.style.paddingLeft = spans.length ? lanes.length * 22 + 8 + 'px' : '';
    spans.forEach(s => {
      const top = seen[s.from][0].offsetTop, end = s.to === null ? box.clientHeight : seen[s.to][0].offsetTop - 6, H = Math.max(14, end - top), t = noiseSound(s.id), size = [0, 11, 14, 18][s.vol];
      box.append(h('div.band.v' + s.vol, { 'aria-hidden': 'true', style: `--c:${refTint('b:' + s.id)};left:${s.lane * 22}px;top:${top}px;height:${H}px` }, (t + ' \u00a0').repeat(Math.ceil(H / (size * .5 * (t.length + 1))) + 1)));
    });
  };
  draw(); let w = box.clientWidth; new ResizeObserver(() => { if (box.isConnected && box.clientWidth !== w) { w = box.clientWidth; draw(); } }).observe(box);
}
return { h, dot, plain, colorOf, node, chr, lineText, title, snippet, nameOf, pretty, placeWord, placeName, refTint, inked, nameEl, noise, noiseSound, noiseName, begin, choose, story, bands };
};

/* ---------- Partage en lecture ---------- */
/** Ne garde que ce qui se lit : ni notes, ni commandes, ni nœuds inaccessibles depuis `start`. */
function readable(P, start) {
  const by = new Map(P.nodes.map(n => [n.id, n])), ids = new Map(), out = [], todo = [start];
  const ref = to => { if (!to || to[0] === '@') return to || null; if (!by.has(to)) return null; if (!ids.has(to)) { ids.set(to, 'n' + ids.size); todo.push(to); } return ids.get(to); };
  const acts = new Map(), chars = new Set(), places = new Set(), noises = new Map();
  const link = l => { W.named(P, l.text || '').forEach(x => chars.add(x)); const t = (l.tags || []).filter(x => x[0] === 'l' && P.places.includes(x.slice(2))); t.forEach(x => places.add(x.slice(2))); return t.length ? t : undefined; };
  const lines = ls => ls.map(l => {
    if (l.t === 'say') { if (!l.text.trim()) return null; if (l.who) chars.add(l.who); return { t: 'say', who: l.who || undefined, text: l.text, tags: link(l) }; }
    if (l.t === 'act') { const a = P.acts.find(x => x.id === l.act); if (!a) return null; if (!acts.has(a.id)) acts.set(a.id, { id: 'a' + acts.size, name: a.name }); if (l.who) chars.add(l.who); return { t: 'act', who: l.who || undefined, act: acts.get(a.id).id }; }
    if (l.t === 'tel') { chars.add(l.who); return { t: 'tel', dir: l.dir, who: l.who, text: l.text, tags: link(l) }; }
    if (l.t === 'jalon') return { t: 'jalon', name: l.name, op: l.op, val: l.val };
    if (l.t === 'emo') return { t: 'emo', ax: l.ax };
    if (l.t === 'lieu') return { t: 'lieu', place: l.place };
    if (l.t === 'call') return l.to ? { t: 'call', to: ref(l.to) } : null;
    const z = W.noiseOf(l); if (z) { if (z.id2 !== '*') { const o = noises.get(z.id2) || {}, d = (P.noises || []).find(x => x.id === z.id2) || {}; noises.set(z.id2, { text: d.text || o.text || z.text || d.name || z.id2, color: d.color }); } return { t: 'bruit', id2: z.id2, act: z.act, vol: z.vol, say: l.t === 'raw' ? z.text : undefined }; }
    return null;
  }).filter(Boolean);
  ref(start); todo.shift();
  while (todo.length) {
    const n = by.get(todo.shift()), m = { id: ids.get(n.id), label: n.label, title: n.title || undefined, lines: lines(n.lines), exit: n.exit };
    if (n.exit === 'next' || n.exit === 'bulles') m.to = ref(n.to);
    if (n.exit === 'bulles') m.dur = n.dur;
    if (n.exit !== 'next') n.branches.forEach(link);
    if (n.exit !== 'next') m.branches = n.branches.map(b => ({ text: b.text || undefined, cond: b.cond || undefined, sinon: b.sinon || undefined, color: n.exit === 'bulles' ? b.color : undefined, tint: (n.exit === 'choix' && b.tint) || undefined, lines: lines(b.lines), to: ref(b.to) }));
    out.push(m);
  }
  return { fil: 1, name: P.name, start: 'n0', chars: P.chars.filter(c => chars.has(c.id)).map(c => ({ id: c.id, name: c.name, color: c.color })), acts: [...acts.values()], noises: noises.size ? [...noises].map(([id, z]) => [id, z.text, z.color]) : undefined, places: places.size ? [...places].map(x => [x, W.placeWord(P, x), (P.placeColors || {})[x]]) : undefined, nodes: out };
}
/** Remet les champs omis, et refuse ce qui n'est pas une histoire. */
function revive(d) {
  if (!d || d.fil !== 1 || !Array.isArray(d.nodes) || !d.nodes.length) throw new Error('histoire illisible');
  const lines = ls => (Array.isArray(ls) ? ls : []).map(l => ({ who: '', expr: '', text: '', ...l, text: String(l.text || '') }));
  const pl = (Array.isArray(d.places) ? d.places : []).map(x => x.map(String)), by = k => Object.fromEntries(pl.map(x => [x[0], x[k]]));
  return { noises: (Array.isArray(d.noises) ? d.noises : []).map(z => ({ id: String(z[0]), name: String(z[1]), text: String(z[1]), color: String(z[2]) })), places: pl.map(x => x[0]), placeNames: by(1), placeColors: by(2), name: String(d.name || 'Histoire'), start: d.start, chars: d.chars || [], acts: d.acts || [], nodes: d.nodes.map(n => ({ title: '', to: null, dur: '', ...n, lines: lines(n.lines), branches: (n.branches || []).map(b => ({ cond: '', to: null, ...b, text: String(b.text || ''), lines: lines(b.lines) })) })) };
}
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
async function pack(d) { const u = new TextEncoder().encode(JSON.stringify(d)); return root.CompressionStream ? 'z' + b64(await pipe(u, new CompressionStream('deflate'))) : 'j' + b64(u); }
async function unpack(s) { let u = un64(s.slice(1)); if (s[0] === 'z') { if (!root.DecompressionStream) throw new Error('navigateur trop ancien'); u = await pipe(u, new DecompressionStream('deflate')); } return JSON.parse(new TextDecoder().decode(u)); }
Object.assign(root.Lecteur, { readable, revive, pack, unpack });
})(window);
