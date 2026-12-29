/* Format .wall : lecture, écriture, conditions, vérification.
   Aucun accès à l'interface ici : ce fichier se teste seul. */
(function (root) {
'use strict';

const COMMANDS = ['decor','montre','cache','attends','jalon','emotion','va','appelle','retour','fin','lieu','recoit','envoie','revele','sortie','si','mur','silence','style_mur','planche','calque','sequence','quand','evenement','bulle','reservoir','musique','ambiance','bruitage','lumiere','sinon','choix','bulles','perso','a'];
const AXES = { confidence:'Confiance', lucidity:'Lucidité', pride:'Fierté', openness:'Ouverture', energy:'Énergie', sexuality:'Sexualité assumée' };
const PALETTE = { ambre:'#e8b45a', sarcelle:'#3fd0c9', corail:'#ff7a7d', lavande:'#b7a6f0', danger:'#ff4d4f', encre:'#e9ecf0' };
const BUBBLES = { gris:'#8c98a4', bleu:'#5892ef', rouge:'#ff4d4f', rose:'#ef80bc' };
/** Couleur d'une option de choix (b.tint). Sans valeur : blanc. Écrite en commentaire : # @rose */
const TINTS = { blanc:'#ffffff', rose:BUBBLES.rose, bleu:BUBBLES.bleu };
const BUBBLE_ALIAS = { positif:'bleu', negatif:'rouge', neutre:'gris', intrusif:'rose' };
const QUOTES = { '"':['"','”'], '«':['»'], '“':['”','"'] };
const isSpace = c => c === ' ' || c === '\t' || c === '\u00a0' || c === '\u202f';

const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slug = s => fold(s).replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32).replace(/_+$/,'');
const cleanLabel = s => fold(s).replace(/[^a-z0-9_.]+/g, '_').replace(/^[._]+|[._]+$/g, '');
const uid = () => 'n' + Math.random().toString(36).slice(2, 9);
const num = s => String(s).replace(/(\d),(\d)/g, '$1.$2');
const isNum = s => /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s);

/* ---------- Découpage ---------- */
function splitComment(line) {
  let closers = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (closers) {
      if (c === '\\') { i++; continue; }
      if (closers.includes(c)) closers = null;
    } else if (QUOTES[c]) closers = QUOTES[c];
    else if (c === '#') {
      const b = i === 0 || line[i-1] === ' ' || line[i-1] === '\t';
      const a = i + 1 >= line.length || line[i+1] === ' ' || line[i+1] === '\t';
      if (b && a) return [line.slice(0, i), line.slice(i + 1).trim()];
    }
  }
  return [line, ''];
}
function tokenize(src) {
  const out = []; let i = 0;
  while (i < src.length) {
    if (isSpace(src[i])) { i++; continue; }
    const start = i, c = src[i];
    if (QUOTES[c]) {
      let t = '', j = i + 1;
      while (j < src.length && !QUOTES[c].includes(src[j])) {
        if (src[j] === '\\' && j + 1 < src.length) { t += src[j+1] === 'n' ? '\n' : src[j+1]; j += 2; continue; }
        t += src[j++];
      }
      if (c === '«') t = t.replace(/^[ \t\u00a0\u202f]+|[ \t\u00a0\u202f]+$/g, '');
      i = j + 1;
      out.push({ s: t, raw: t, q: true, start, end: i });
    } else {
      while (i < src.length && !isSpace(src[i])) i++;
      const raw = src.slice(start, i);
      out.push({ s: num(fold(raw)), raw, q: false, start, end: i });
    }
  }
  return out;
}
const firstWord = t => { const m = /^[^ \t\u00a0\u202f]*/.exec(t); return fold(m[0]); };
const restOf = t => t.replace(/^[^ \t\u00a0\u202f]*[ \t\u00a0\u202f]*/, '');

function parseTree(text) {
  const src = text.replace(/\r/g, '').split('\n');
  const rootItem = { indent: -1, kids: [] };
  let stack = [rootItem];
  src.forEach((raw, n) => {
    const m = /^[ \t]*/.exec(raw)[0];
    const indent = [...m].reduce((a, c) => a + (c === '\t' ? 4 : 1), 0);
    const [code, note] = splitComment(raw);
    const t = code.trim();
    if (!t && !raw.trim()) return;
    if (!t || t.startsWith('#') || t.startsWith('//')) {
      const it = { indent, comment: raw.trim(), n, end: n, kids: [] };
      let k = stack.length - 1;
      while (k > 0 && stack[k].indent >= indent) k--;
      stack[k].kids.push(it);
      return;
    }
    const it = { indent, text: t, note, n, end: n, kids: [] };
    while (stack.length > 1 && stack[stack.length-1].indent >= indent) stack.pop();
    stack[stack.length-1].kids.push(it);
    stack.push(it);
    stack.forEach(s => { s.end = n; });
  });
  return { src, items: rootItem.kids };
}

/* ---------- Projet ---------- */
const DEFAULT_ACTIONS = () => [
  { id: uid(), name: 'Entre en scène', code: 'montre {perso}' },
  { id: uid(), name: 'Sort', code: 'cache {perso}' },
];
function newProject(name) {
  const f = { id: uid(), path: 'story/chapitre_1.wall', name: 'Chapitre 1', header: '' };
  return { v: 1, name: name || 'Mon histoire', chars: [], acts: DEFAULT_ACTIONS(), contacts: [], places: [], persoPath: 'story/personnages.wall', persoRaw: '', keepPos: true, files: [f], nodes: [], updated: 0 };
}
const baseOf = f => f.path.split('/').pop().replace(/\.wall$/i, '');
const pretty = s => s.replace(/_/g, ' ').trim().replace(/^./, c => c.toUpperCase());
/** Nom technique du chapitre : « Intro » → intro, et ses nœuds s'appellent intro.001, intro.002… */
const filePrefix = f => slug(f.name || baseOf(f)).replace(/^(?=\d)/, 'c') || 'scene';
/** Nom d'un chapitre importé : le début le plus fréquent de ses labels, sinon le nom du fichier sans son numéro. */
function guessName(p, f) {
  const k = {}; p.nodes.forEach(n => { if (n.file === f.id && !n.auto && n.label.includes('.')) { const a = n.label.split('.')[0]; k[a] = (k[a] || 0) + 1; } });
  const best = Object.keys(k).sort((a, b) => k[b] - k[a])[0];
  return pretty(best || baseOf(f).replace(/_0\d+$/, '')) || 'Chapitre';
}
function newNode(p, fileId, o) {
  const n = Object.assign({ id: uid(), file: fileId, x: 0, y: 0, title: '', label: '', auto: true, pre: '', trig: null, lines: [], exit: 'next', to: null, branches: [], dur: '' }, o || {});
  if (!n.label) n.label = autoLabel(p, n);
  return n;
}
function uniqueLabel(p, base, exceptId) {
  const used = new Set(p.nodes.filter(n => n.id !== exceptId).map(n => n.label));
  let l = base, k = 2;
  while (used.has(l)) l = base + '_' + k++;
  return l;
}
const pad = k => String(k).padStart(3, '0');
/** Prochain numéro libre du chapitre : intro.004 après intro.003 (ou intro.003.suite). */
function autoLabel(p, n) {
  const pre = filePrefix(p.files.find(f => f.id === n.file)) + '.'; let k = 0;
  p.nodes.forEach(m => { const x = m.id !== n.id && m.label.startsWith(pre) && /^\d+/.exec(m.label.slice(pre.length)); if (x) k = Math.max(k, +x[0]); });
  return pre + pad(k + 1);
}
/** Ordre de lecture d'un chapitre : un nœud vient après tous ceux qui y mènent (hors retours en arrière). */
function readingOrder(p, fileId) {
  const ns = p.nodes.filter(n => n.file === fileId), by = new Map(ns.map(n => [n.id, n])), inc = new Set(), out = [], seen = new Set();
  const kids = n => [...noisesOf(n), ...ports(n).map(q => q.to)];
  ns.forEach(n => kids(n).forEach(x => { if (x !== n.id) inc.add(x); }));
  const rank = n => n.trig && n.trig.debut ? 0 : !inc.has(n.id) ? 1 : 2;
  const visit = n => { seen.add(n.id); kids(n).reverse().forEach(x => { const m = by.get(x); if (m && !seen.has(m.id)) visit(m); }); out.unshift(n); };
  const roots = [...ns].sort((a, b) => rank(a) - rank(b) || a.y - b.y || a.x - b.x), first = roots.filter(n => rank(n) < 2);
  first.reverse().forEach(n => { if (!seen.has(n.id)) visit(n); });
  const loops = []; roots.forEach(n => { if (!seen.has(n.id)) { const k = out.length; visit(n); loops.push(...out.splice(0, out.length - k)); } });
  return [...out, ...loops];
}
/** Renumérote tout le chapitre dans l'ordre de lecture ; les liens et les conditions suivent. */
function renumber(p, fileId) {
  const f = p.files.find(x => x.id === fileId), pre = filePrefix(f) + '.', order = readingOrder(p, fileId);
  const taken = new Set(p.nodes.filter(n => n.file !== fileId && n.label.startsWith(pre)).map(n => (/^\d+/.exec(n.label.slice(pre.length)) || [''])[0]).filter(Boolean).map(Number));
  order.forEach(n => { const s = n.label.split('.').pop(); if (!n.title && !n.auto && !/^[a-z]?\d+$/.test(s)) n.title = pretty(s); });   // « apres_coupe » devient un titre
  order.forEach((n, i) => renameLabel(p, n, 'tmp_fil.' + i));
  let k = 0; order.forEach(n => { do k++; while (taken.has(k)); renameLabel(p, n, pre + pad(k)); n.auto = true; });
  const rest = p.nodes.filter(n => n.file !== fileId), at = p.nodes.findIndex(n => n.file === fileId);
  p.nodes = [...rest.slice(0, Math.max(0, at)), ...order, ...rest.slice(Math.max(0, at))];
}
/** Change le nom d'un chapitre ; ses nœuds « ancien.xxx » deviennent « nouveau.xxx ». */
function renameFile(p, f, name) {
  const old = filePrefix(f) + '.'; f.name = name; const neu = filePrefix(f) + '.'; if (neu === old) return;
  p.nodes.filter(n => n.file === f.id && n.label.startsWith(old)).forEach(n => renameLabel(p, n, neu + n.label.slice(old.length)));
}
/** Projets d'avant les noms de chapitres : nomme les chapitres et numérote les nœuds nommés par l'app. */
function upgradeNames(p) {
  /* Une version de décembre 2026 avait des lignes « bruit » : elles deviennent de simples notes. */
  const V = ['', 'faible', 'moyen', 'fort'], A = { on: 'commence', set: 'change', off: 's\'arrête', one: 'une fois' };
  p.nodes.forEach(n => eachLines(n, ls => ls.forEach(l => { if (l.t !== 'bruit') return; const z = (p.noises || []).find(x => x.id === l.id2); l.text = 'Bruit : ' + (z ? z.name + (z.text ? ' « ' + z.text + ' »' : '') : l.id2 === '*' ? 'tous' : l.id2) + ', ' + A[l.act] + (l.vol ? ' (' + V[l.vol] + ')' : ''); l.t = 'note'; delete l.id2; delete l.act; delete l.vol; })));
  delete p.noises;
  p.files.forEach(f => {
    if (f.name) return; f.name = guessName(p, f);
    p.nodes.filter(n => n.file === f.id && n.auto).sort((a, b) => a.x - b.x || a.y - b.y).forEach(n => renameLabel(p, n, autoLabel(p, n)));
  });
}
const newBranch = o => Object.assign({ id: uid(), text: '', cond: '', color: 'gris', opts: '', lines: [], to: null }, o || {});
const newLine = (t, o) => Object.assign({ id: uid(), t }, o || {});
const isRef = to => !!to && to[0] !== '@' && to[0] !== '#';

/** Sorties d'un nœud, dans l'ordre d'affichage. */
function ports(n) {
  const out = [];
  if (n.exit !== 'next') n.branches.forEach(b => out.push({ key: b.id, b, get to() { return b.to; } }));
  if (n.exit === 'next' || n.exit === 'bulles') out.push({ key: 'main', b: null, get to() { return n.to; } });
  return out;
}
/** Porteur d'une sortie : le nœud lui-même ou l'une de ses options. Il a `to` (la suite) et `also`
    (des bruits qui démarrent en même temps que cette suite). `n.par` : bruits joués pendant le nœud.
    `n.after` : bruits que le nœud attend pour commencer.
    `n.loop` : { back, until } sur un bruit : après lui, la piste reprend à `back` (lui-même par défaut), jusqu'à ce
    qu'un des nœuds `until` arrive ; sans `until`, jusqu'à ce que le bruit suivant soit déclenché, ou jusqu'à la fin. */
const holder = (n, key) => key === 'main' ? n : n.branches.find(b => b.id === key);
const holders = n => [n, ...n.branches];
function setPort(n, key, to) { const h = holder(n, key); h.to = to; if (!to && h.also && h.also.length) { h.to = h.also.shift(); if (!h.also.length) delete h.also; } }
const addTo = (o, k, id) => { o[k] = [...new Set([...(o[k] || []), id])]; };
const dropFrom = (o, k, id) => { if (!o[k]) return; o[k] = o[k].filter(x => x !== id); if (!o[k].length) delete o[k]; };
/** Bruits lancés par un nœud, pendant lui ou avec sa suite. */
const noisesOf = n => [...(n.par || []), ...ports(n).flatMap(q => holder(n, q.key).also || [])];
/** Transforme toutes les références entre nœuds. */
function mapRefs(p, fix) {
  p.nodes.forEach(n => {
    const list = (o, k) => { if (!o[k]) return; o[k] = [...new Set(o[k].map(fix).filter(Boolean))]; if (!o[k].length) delete o[k]; };
    list(n, 'par'); list(n, 'after'); if (n.loop) { list(n.loop, 'until'); if (n.loop.back) { n.loop.back = fix(n.loop.back); if (!n.loop.back) delete n.loop.back; } }
    holders(n).forEach(h => { h.to = fix(h.to); list(h, 'also'); if (!h.to && h.also) { h.to = h.also.shift(); if (!h.also.length) delete h.also; } });
    eachLines(n, ls => ls.forEach(l => { if (l.t === 'call') l.to = fix(l.to); }));
  });
}
/** Nœuds « derrière le mur » qui ne se jouent qu'en parallèle du récit. */
function threads(p) {
  const by = new Map(p.nodes.map(n => [n.id, n])), inc = new Set(), main = new Set(), Q = [];
  const calls = n => { const c = []; eachLines(n, ls => ls.forEach(l => { if (l.t === 'call') c.push(l.to); })); return c; };
  p.nodes.forEach(n => [...ports(n).map(q => q.to), ...calls(n), ...noisesOf(n)].forEach(x => { if (x !== n.id) inc.add(x); }));
  const add = id => { if (by.has(id) && !main.has(id)) { main.add(id); Q.push(id); } };
  /* Une piste que personne ne lance, mais dont une phrase est liée au récit, reste une piste. */
  const cue = new Set(p.nodes.flatMap(n => [...noisesOf(n), ...(n.after || [])]));
  const tied = n => { const S = new Set([n.id]), K = [n]; while (K.length) { const m = K.pop(); if (cue.has(m.id)) return true; ports(m).forEach(q => { const t = by.get(q.to); if (t && t.wall && !S.has(t.id)) { S.add(t.id); K.push(t); } }); } return false; };
  p.nodes.forEach(n => { if (!n.wall || n.trig || (!inc.has(n.id) && !(cue.size && tied(n)))) add(n.id); });
  while (Q.length) { const n = by.get(Q.shift()); ports(n).forEach(q => add(q.to)); calls(n).forEach(add); }
  return new Set(p.nodes.filter(n => n.wall && !main.has(n.id)).map(n => n.id));
}
/** Bruits répétés par la boucle que porte n, dans l'ordre. */
function loopBody(p, n) {
  if (!n.loop) return []; const back = n.loop.back || n.id, up = new Map([[n.id, null]]), Q = [n.id];
  while (Q.length && !up.has(back)) { const c = Q.shift(); p.nodes.forEach(m => { if (m.wall && !up.has(m.id) && ports(m).some(q => q.to === c)) { up.set(m.id, c); Q.push(m.id); } }); }
  const out = []; for (let c = up.has(back) ? back : n.id; c; c = up.get(c)) out.push(c); return out;
}
/** Ce qu'on peut rencontrer en lisant depuis `start` : `main`, le récit ; `ids`, avec les bruits ; `pred`, les bruits
    qui en suivent un autre ; `head(x)`, le début d'une piste que personne ne lance et qui mène à x (ou null). */
function scope(p, start) {
  const by = new Map(p.nodes.map(n => [n.id, n])), main = new Set(), ids = new Set(), run = new Set(), Q = [start], cue = [];
  while (Q.length) { const n = by.get(Q.pop()); if (!n || main.has(n.id)) continue; main.add(n.id); ports(n).forEach(q => Q.push(q.to)); eachLines(n, ls => ls.forEach(l => { if (l.t === 'call') Q.push(l.to); })); }
  main.forEach(k => { const n = by.get(k); ids.add(k); noisesOf(n).forEach(x => { run.add(x); cue.push(x); }); (n.after || []).forEach(x => cue.push(x)); });
  const K = [...cue]; while (K.length) { const n = by.get(K.pop()); if (!n || !n.wall || ids.has(n.id)) continue; ids.add(n.id); ports(n).forEach(q => K.push(q.to)); noisesOf(n).forEach(x => { run.add(x); K.push(x); }); }
  const head = x => {
    if (main.has(x)) return null; const seen = new Set(); let c = x;
    while (!seen.has(c)) { seen.add(c); if (c !== x && run.has(c)) return null; const b = p.nodes.find(n => n.wall && !main.has(n.id) && !seen.has(n.id) && ports(n).some(q => q.to === c)); if (!b) break; c = b.id; }
    return c === x ? null : { id: c, all: seen };
  };
  cue.forEach(x => { const o = head(x); if (o) o.all.forEach(k => ids.add(k)); });
  const pred = new Set(); ids.forEach(k => { const n = by.get(k); if (n && !main.has(k)) ports(n).forEach(q => { if (q.to) pred.add(q.to); }); });
  return { main, ids, pred, head };
}
/** Un nœud redevenu normal ne peut plus jouer en parallèle. */
const unpar = (p, id) => p.nodes.forEach(n => { dropFrom(n, 'par', id); dropFrom(n, 'after', id); holders(n).forEach(h => dropFrom(h, 'also', id)); });
function eachLines(n, fn) { fn(n.lines, n, null); if (n.exit !== 'next') n.branches.forEach(b => fn(b.lines, n, b)); }

/** Change le nom technique d'un nœud, et les références écrites à la main. */
function renameLabel(p, n, label) {
  const old = n.label;
  label = uniqueLabel(p, label, n.id);
  if (!label || label === old) return;
  n.label = label;
  const esc = old.replace(/[.]/g, '\\.');
  const vu = new RegExp('(^|[^\\w.])vu\\.' + esc + '(?![\\w.]*\\w)', 'g');
  const va = new RegExp('(^|\\n)([ \\t]*(?:va|appelle)[ \\t]+)' + esc + '(?=[ \\t]*(?:\\n|$|#))', 'g');
  const c = s => s ? s.replace(vu, '$1vu.' + label) : s;
  p.nodes.forEach(m => {
    if (m.trig) m.trig.si = c(m.trig.si);
    m.branches.forEach(b => { b.cond = c(b.cond); });
    eachLines(m, ls => ls.forEach(l => {
      if (l.t === 'raw') l.text = c(l.text).replace(va, '$1$2' + label);
      if (l.t === 'jalon') l.val = c(l.val);
    }));
  });
}
const parseLabelRef = (p, l) => { const n = p.nodes.find(m => m.label === l); return n ? n.id : '#' + l; };
function resolveRefs(p) {
  mapRefs(p, to => to && to[0] === '#' ? parseLabelRef(p, to.slice(1)) : to);
}
function removeNodes(p, ids, keepLabels) {
  const set = new Set(ids), lab = {};
  p.nodes.forEach(n => { if (set.has(n.id)) lab[n.id] = n.label; });
  p.nodes = p.nodes.filter(n => !set.has(n.id));
  mapRefs(p, to => set.has(to) ? (keepLabels ? '#' + lab[to] : null) : to);
}

/** Retire un nœud ; renvoie vrai si ses liens entrants ont été recollés à sa suite. */
function dropNode(p, n) {
  const outs = new Set(ports(n).filter(q => !(n.exit === 'bulles' && q.b && (!q.to || q.to === '@suite'))).map(q => q.to));
  const to = outs.size === 1 ? [...outs][0] : null, next = to && to !== n.id ? to : null;
  let k = 0; const fix = (o, key) => { if (o[key] === n.id) { o[key] = next; if (next) k++; } };
  p.nodes.forEach(m => { if (m === n) return; fix(m, 'to'); m.branches.forEach(b => fix(b, 'to')); });
  const t = next && isRef(next) && p.nodes.find(m => m.id === next);
  /* Dans une piste de bruits, le suivant prend la place ; les bruits qu'il lançait passent à la suite. */
  p.nodes.forEach(m => [[m, 'par'], [m, 'after'], ...holders(m).map(h => [h, 'also'])].forEach(([o, key]) => { if (!o[key] || !o[key].includes(n.id)) return; if (t && t.wall && !o[key].includes(t.id)) { o[key] = o[key].map(x => x === n.id ? t.id : x); k++; } else dropFrom(o, key, n.id); }));
  p.nodes.forEach(m => { const l = m.loop; if (!l) return; const nx = isRef(next) ? next : null; if (l.until && l.until.includes(n.id)) { l.until = [...new Set(l.until.map(x => x === n.id ? nx : x).filter(Boolean))]; if (!l.until.length) delete l.until; } if (l.back === n.id) { if (nx && nx !== m.id) l.back = nx; else delete l.back; } });
  if (t) noisesOf(n).forEach(x => { if (x !== t.id && x !== n.id) addTo(t, 'par', x); });
  if (t && n.trig && !t.trig) t.trig = n.trig;                      // le début de l'histoire passe au nœud suivant
  removeNodes(p, [n.id]);
  return k > 0;
}

/* ---------- Écriture ---------- */
const quote = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/”/g, '\\”').replace(/\r?\n/g, '\\n') + '"';
const signed = v => { v = Math.round(v * 1000) / 1000; return (v < 0 ? '' : '+') + v; };
function actionCode(p, l) {
  const a = p.acts.find(x => x.id === l.act);
  if (!a) return '';
  let code = a.code || ('evenement {perso}.' + slug(a.name));
  if (l.who) return code.replace(/\{perso\}/g, l.who);
  return code.replace(/\{perso\}[._]/g, '').replace(/[ \t]*\{perso\}/g, '');
}
/** Vrai si l'action n'a pas de sens sans personnage (« montre {perso} »). */
const needsWho = a => /\{perso\}(?![._])/.test(a.code || '');
const labelOf = (p, to) => to[0] === '#' ? to.slice(1) : ((p.nodes.find(n => n.id === to) || {}).label || '');
function lineCode(p, l) {
  switch (l.t) {
    case 'say': return l.text.trim() || l.text === ' ' ? [(l.who ? l.who + ' ' + (l.expr ? l.expr + ' ' : '') : '') + quote(l.text.trim() ? l.text.replace(/ +$/, '') : l.text)] : [];
    case 'act': { const c = actionCode(p, l); return c ? c.split('\n') : []; }
    case 'jalon': return l.name ? ['jalon ' + l.name + ((l.op || '=') === '=' && (!l.val || l.val === 'vrai') ? '' : ' ' + l.op + ' ' + (l.val || '1'))] : [];
    case 'emo': { const k = Object.keys(l.ax || {}).filter(a => l.ax[a]); return k.length ? ['emotion ' + k.map(a => a + ' ' + signed(l.ax[a])).join(' ')] : []; }
    case 'wait': return l.sec ? ['attends ' + l.sec] : [];
    case 'tel': return l.who && l.text ? [(l.dir === 'out' ? 'envoie ' : 'recoit ') + l.who + ' ' + quote(l.text)] : [];
    case 'lieu': return l.place ? ['lieu ' + l.place.replace(':', ' ')] : [];
    case 'call': return l.to ? ['appelle ' + labelOf(p, l.to)] : [];
    case 'note': return l.text.trim() ? l.text.split('\n').map(x => /^(#|\/\/)/.test(x.trim()) ? x : '# ' + x) : [];
    case 'raw': return l.text.trim() ? l.text.replace(/\s+$/, '').split('\n') : [];
  }
  return [];
}
/* Liens d'une ligne vers la liste des personnages et des lieux : l.tags = ['c:nora', 'l:bar:salle'].
   Dans le .wall, ils voyagent dans le commentaire de fin de ligne : # @nora @lieu:bar:salle */
const tagText = l => (l.tags || []).map(t => t[0] === 'l' ? '@lieu:' + t.slice(2) : '@' + t.slice(2)).join(' ');
function readTags(p, note) {
  const m = /^(?:@[a-z0-9_:]+(?:\s+|$))+/.exec(note || ''), o = {}; if (!m) return note ? { c: note } : o;
  o.tags = m[0].trim().split(/\s+/).map(t => { if (t.startsWith('@lieu:')) { addPlace(p, t.slice(6)); return 'l:' + t.slice(6); } return 'c:' + t.slice(1); });
  const rest = note.slice(m[0].length).trim(); if (rest) o.c = rest; return o;
}
/* Bulles et bruits du mur se règlent dans Godot : ici, ils ne sont que des commentaires, « #| » devant
   la ligne. L'import retire ce préfixe et retrouve tout. */
const hush = s => '#|' + (s ? ' ' + s : '');
const SOUND = /^\s*(mur|silence|bulles|bulle|reservoir|sequence)(\s|$)/i;
/** `wall` : on est derrière le mur, le texte et la mise en scène se taisent (jalons et émotions restent actifs). */
function writeLines(p, lines, pad, out, wall) {
  lines.forEach(l => {
    const code = lineCode(p, l);
    if (!code.length) return;
    const cm = l.t === 'note' ? '' : [tagText(l), l.c].filter(Boolean).join(' ').replace(/\n/g, ' ');
    if (cm) code[code.length-1] += '   # ' + cm;
    const quiet = (wall && ['say', 'act', 'wait', 'raw'].includes(l.t)) || (l.t === 'raw' && SOUND.test(l.text));
    code.forEach(c => { const s = c.trim() ? pad + c : ''; out.push(quiet ? hush(s) : s); });
  });
}
function goto(p, h, thr) {
  const to = h.to, also = (h.also || []).map(x => labelOf(p, x)).filter(Boolean), more = also.length ? '   # + ' + also.join(' ') : '';
  if (!to) return thr ? 'fin   # fin du bruit' : 'fin   # à écrire';
  if (to === '@fin') return 'fin' + more;
  if (to === '@retour') return 'retour' + more;
  return 'va ' + labelOf(p, to) + more;
}
const okCond = c => c && c.trim();
function writeNode(p, n, set, gs) {
  const out = [], thr = (set || threads(p)).has(n.id);
  if (n.pre) out.push(...n.pre.split('\n'));
  out.push('=== ' + n.label);
  if (n.wall) out.push('# @mur');
  if (n.phone != null) out.push('# @tel' + (n.phone ? ' ' + n.phone : ''));      // conversation par messages, avec ce contact
  if (gs && n.g) {      // les groupes sont décrits par leur premier nœud
    const def = g => { if (!g || gs.has(g.id)) return; def(groupOf(p, g.up)); gs.set(g.id, gs.size + 1); out.push('#@groupe ' + gs.get(g.id) + ' ' + Math.round(g.x) + ',' + Math.round(g.y) + (g.up ? ' <' + gs.get(g.up) : '') + ' ' + String(g.name).replace(/\s+/g, ' ').trim()); };
    def(groupOf(p, n.g)); if (gs.has(n.g)) out.push('# @groupe ' + gs.get(n.g));
  }
  if (n.wall && n.loop) out.push('# @boucle ' + (labelOf(p, n.loop.back || n.id) || n.label) + ((n.loop.until || []).length ? ' > ' + n.loop.until.map(x => labelOf(p, x)).filter(Boolean).join(' ') : ''));
  if (n.after && n.after.length) out.push('# @apres ' + n.after.map(x => labelOf(p, x)).filter(Boolean).join(' '));
  if (n.par && n.par.length) out.push('# @avec ' + n.par.map(x => labelOf(p, x)).filter(Boolean).join(' '));
  const t = n.trig;
  if (t) {
    if (t.debut) out.push('@debut');
    if (t.lieu) out.push('@lieu ' + t.lieu);
    if (okCond(t.si)) out.push('@si ' + t.si.trim());
    if (t.once) out.push('@une_fois');
    if (+t.prio) out.push('@priorite ' + (+t.prio));
  }
  if (p.keepPos) out.push('#@ ' + Math.round(n.x) + ',' + Math.round(n.y) + (n.title ? ' ' + n.title.replace(/\n/g, ' ') : ''));
  writeLines(p, n.lines, '', out, n.wall);
  const B = n.branches, I = '    ';
  if (n.exit === 'choix') {
    if (!B.length) out.push('fin   # à écrire');
    else {
      out.push('', 'choix');
      B.forEach(b => {
        out.push(I + '* ' + quote(b.text || '…') + (okCond(b.cond) ? ' si ' + b.cond.trim() : '') + ((b.tint && TINTS[b.tint]) || b.mute ? '   #' + (TINTS[b.tint] ? ' @' + b.tint : '') + (b.mute ? ' @geste' : '') : ''));
        writeLines(p, b.lines, I + I, out, n.wall);
        out.push(I + I + goto(p, b, thr));
      });
    }
  } else if (n.exit === 'cond') {
    out.push('');
    const conds = B.filter(b => !b.sinon), other = B.find(b => b.sinon);
    conds.forEach((b, i) => {
      out.push((i ? 'sinon si ' : 'si ') + (okCond(b.cond) ? b.cond.trim() : 'faux   # condition à écrire'));
      writeLines(p, b.lines, I, out, n.wall);
      out.push(I + goto(p, b, thr));
    });
    if (other) {
      const pad = conds.length ? I : '';
      if (conds.length) out.push('sinon');
      writeLines(p, other.lines, pad, out, n.wall);
      out.push(pad + goto(p, other, thr));
    } else out.push('fin   # à écrire');
  } else if (n.exit === 'bulles') {
    if (B.length) {
      const q = ['bulles' + (n.dur ? ' ' + n.dur + 's' : '')];
      B.forEach(b => {
        q.push(I + '* ' + (b.color || 'gris') + ' ' + quote(b.text || '…') + (b.opts ? ' ' + b.opts.trim() : '') + (b.to === '@suite' ? ' sortie' : '') + (okCond(b.cond) ? ' si ' + b.cond.trim() : ''));
        { const x = []; writeLines(p, b.lines, I + I, x); q.push(...x.map(s => s.replace(/^#\| ?/, ''))); }
        if (b.to && b.to !== '@suite') q.push(I + I + goto(p, b, thr));
      });
      out.push('', ...q.map(hush));
    }
    out.push(goto(p, n, thr));
  } else out.push(goto(p, n, thr));
  return out.join('\n');
}
function writeFile(p, f) {
  const parts = [];
  if (f.header && f.header.trim()) parts.push(f.header.replace(/\s+$/, ''));
  const set = threads(p), gs = new Map();
  p.nodes.filter(n => n.file === f.id).forEach(n => parts.push(writeNode(p, n, set, gs)));
  return parts.join('\n\n') + '\n';
}
function writeCharacters(p) {
  const line = c => 'perso ' + c.id + ' ' + quote(c.name) + ' couleur ' + c.color;
  let src = p.persoRaw || '# Personnages de l\'histoire.\n# perso <id> "Nom affiché" couleur <nom de palette|#rrggbb>\n\n# Fin des personnages\n';
  const ids = new Set(p.chars.map(c => c.id)), done = new Set();
  let last = -1; const out = [];
  src.replace(/\r/g, '').split('\n').forEach(l => {
    const m = /^\s*perso\s+(\S+)/i.exec(l);
    if (!m) { out.push(l); return; }
    const id = fold(m[1]);
    if (!ids.has(id) || done.has(id)) return;
    done.add(id);
    const [, note] = splitComment(l);
    out.push(line(p.chars.find(c => c.id === id)) + (note ? '   # ' + note : ''));
    last = out.length;
  });
  const extra = p.chars.filter(c => !done.has(c.id)).map(line);
  if (last < 0) { last = out.findIndex(l => l.trim() && !l.trim().startsWith('#')); const mk = out.indexOf('# Fin des personnages'); if (mk >= 0) { out.splice(mk, 1); last = mk; } if (last < 0) last = out.length; }
  out.splice(last, 0, ...extra);
  return out.join('\n').replace(/\s+$/, '') + '\n';
}

/* ---------- Lecture ---------- */
function addChar(p, id, o) {
  let c = p.chars.find(x => x.id === id);
  if (!c) { c = { id, name: id[0].toUpperCase() + id.slice(1).replace(/_/g, ' '), color: 'ambre', exprs: [] }; p.chars.push(c); }
  return Object.assign(c, o || {});
}
function matchAction(p, text) {
  for (const a of p.acts) {
    const code = a.code || ('evenement {perso}.' + slug(a.name));
    if (code.includes('\n')) continue;
    if (code.includes('{perso}')) for (const c of p.chars) if (code.replace(/\{perso\}/g, c.id) === text) return { act: a.id, who: c.id };
    if (actionCode(p, { act: a.id, who: '' }) === text) return { act: a.id, who: '' };
  }
  return null;
}
function readLine(p, it, src) {
  const C = readTags(p, it.note);
  const raw = () => newLine('raw', it.kids.length ? { text: blockText(it, src) } : Object.assign({ text: it.text }, C));
  if (it.kids.length) return raw();
  const tk = tokenize(it.text);
  if (tk[0].q) return tk.length === 1 ? newLine('say', { who: '', expr: '', text: tk[0].s, ...C }) : raw();
  const w = tk[0].s, a = tk.slice(1);
  if (w === 'jalon') {
    const m = /^([^\s=+\-]+)\s*(\+=|-=|=)?\s*(.*)$/.exec(num(restOf(it.text)));
    if (m && (m[2] || !m[3])) return newLine('jalon', { name: fold(m[1]), op: m[2] || '=', val: m[2] ? m[3].trim() : 'vrai', ...C });
  } else if (w === 'emotion') {
    const ax = {}; let ok = a.length > 0 && a.length % 2 === 0;
    for (let i = 0; ok && i < a.length; i += 2) { if (AXES[a[i].s] && isNum(a[i+1].s)) ax[a[i].s] = +a[i+1].s; else ok = false; }
    if (ok) return newLine('emo', { ax, ...C });
  } else if (w === 'attends') {
    if (a.length === 1 && isNum(a[0].s.replace(/s$/, ''))) return newLine('wait', { sec: +a[0].s.replace(/s$/, ''), ...C });
  } else if (w === 'recoit' || w === 'envoie') {
    if (a.length === 2 && a[1].q) { if (!p.contacts.includes(a[0].s)) p.contacts.push(a[0].s); return newLine('tel', { dir: w === 'envoie' ? 'out' : 'in', who: a[0].s, text: a[1].s, ...C }); }
  } else if (w === 'lieu') {
    if (a.length === 1 || a.length === 2) { const pl = a.map(x => x.s).join(':'); addPlace(p, pl); return newLine('lieu', { place: pl, ...C }); }
  } else if (w === 'appelle') {
    if (a.length === 1) return newLine('call', { to: '#' + a[0].s, ...C });
  } else if (!COMMANDS.includes(w)) {
    if (a.length === 1 && a[0].q) { addChar(p, w); return newLine('say', { who: w, expr: '', text: a[0].s, ...C }); }
    if (a.length === 2 && !a[0].q && a[1].q) {
      const c = addChar(p, w); if (!c.exprs.includes(a[0].s)) c.exprs.push(a[0].s);
      return newLine('say', { who: w, expr: a[0].s, text: a[1].s, ...C });
    }
  }
  const m = matchAction(p, it.text);
  if (m) return newLine('act', { ...m, ...C });
  if (w === 'evenement' && a.length === 1) {
    const parts = a[0].s.split('.'), who = parts.length > 1 && p.chars.some(c => c.id === parts[0]) ? parts.shift() : '';
    const key = parts.join('.');
    const act = { id: uid(), name: key.replace(/[_.]/g, ' ').replace(/^./, c => c.toUpperCase()), code: who ? 'evenement {perso}.' + key : 'evenement ' + key };
    p.acts.push(act);
    return newLine('act', { act: act.id, who, ...C });
  }
  return raw();
}
function addPlace(p, pl) { if (pl && !p.places.includes(pl)) p.places.push(pl); }
function blockText(it, src) {
  const ls = src.slice(it.n, it.end + 1), cut = /^[ \t]*/.exec(ls[0])[0].length;
  return ls.map(l => l.slice(Math.min(cut, /^[ \t]*/.exec(l)[0].length)).replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
}
const isBlock = it => { if (it.comment) return false; const w = firstWord(it.text); return w === 'choix' || w === 'si' || (w === 'bulles' && simpleBubbles(it)); };
function simpleBubbles(it) {
  const a = tokenize(restOf(it.text));
  if (a.length > 1 || (a.length && !isNum(a[0].s.replace(/s$/, '')))) return false;
  return it.kids.every(k => k.comment || k.text.startsWith('*'));
}
const stripComment = c => c.replace(/^#+\s?/, '');

function importFile(p, path, text) {
  text = text.replace(/\r/g, '').replace(/^#\| ?/gm, '');
  const { src, items } = parseTree(text);
  for (const l of src) {                                   // personnages déclarés dans ce fichier
    const t = splitComment(l)[0].trim();
    if (firstWord(t) !== 'perso') continue;
    const tk = tokenize(t);
    if (tk.length >= 3 && tk[2].q) addChar(p, tk[1].s, { name: tk[2].s, color: tk[4] ? tk[4].s : 'ambre' });
  }
  const first = items.findIndex(i => i.text && i.text.startsWith('==='));
  if (first < 0) { p.persoRaw = text; p.persoPath = path; return { kind: 'perso', chars: p.chars.length }; }

  let f = p.files.find(x => x.path === path);
  if (f) removeNodes(p, p.nodes.filter(n => n.file === f.id).map(n => n.id), true);
  else {
    if (p.files.length === 1 && !p.nodes.length) p.files = [];
    f = { id: uid(), path, header: '' }; p.files.push(f);
  }
  f.header = src.slice(0, items[first].n).join('\n').replace(/\s+$/, '');

  /* Une scène par label ; les commentaires collés au-dessus d'un label le suivent. */
  const scenes = []; let cur = null;
  items.slice(first).forEach(it => {
    if (it.text && it.text.startsWith('===')) { cur = { it, body: [...it.kids], pre: '' }; scenes.push(cur); return; }
    cur.body.push(it);
  });
  scenes.forEach((s, i) => {
    if (!scenes[i+1]) return;
    let k = s.body.length;
    while (k && s.body[k-1].comment) k--;
    if (k < s.body.length && k > 0) { scenes[i+1].pre = s.body.splice(k).map(c => c.comment).join('\n'); }
  });
  let placed = true;
  scenes.forEach(s => {
    s.label = cleanLabel(s.it.text.replace(/^=+\s*|\s*=+$/g, ''));
    s.node = newNode(p, f.id, { label: uniqueLabel(p, s.label), auto: false, pre: s.pre });
    const banner = /[─=—-]{2,}\s*([^─=].*?)\s*[─=]*\s*$/.exec((s.pre.split('\n').filter(l => /[─]{2,}/.test(l)).pop() || ''));
    if (banner) s.node.title = banner[1].trim();
    p.nodes.push(s.node);
  });
  const ctx = { p, src, f };
  p.groups = (p.groups || []).filter(g => g.file !== f.id); const gm = new Map();
  const grp = k => { if (!gm.has(k)) { const g = { id: 'g' + uid().slice(1), file: f.id, name: 'Groupe ' + k, x: 40, y: 40 }; gm.set(k, g); p.groups.push(g); } return gm.get(k); };
  scenes.forEach((s, i) => {
    const n = s.node; let body = s.body;
    body = body.filter(it => {
      if (it.comment) {
        if (/^#\s*@mur$/.test(it.comment)) { n.wall = true; return false; }
        const ph = /^#\s*@tel(?:\s+(\S+))?$/.exec(it.comment); if (ph) { n.phone = ph[1] || ''; if (n.phone && !p.contacts.includes(n.phone)) p.contacts.push(n.phone); return false; }
        const gd = /^#@groupe (\d+) (-?\d+),(-?\d+)(?: <(\d+))?(?: (.*))?$/.exec(it.comment); if (gd) { const g = grp(gd[1]); g.x = +gd[2]; g.y = +gd[3]; if (gd[4] && gd[4] !== gd[1]) g.up = grp(gd[4]).id; if (gd[5]) g.name = gd[5]; return false; }
        const gn = /^#\s*@groupe (\d+)$/.exec(it.comment); if (gn) { n.g = grp(gn[1]).id; return false; }
        const wb = /^#\s*@boucle\s+(\S+)(?:\s*>\s*(.+))?$/.exec(it.comment); if (wb) { n.loop = {}; if (cleanLabel(wb[1]) !== n.label) n.loop.back = '#' + cleanLabel(wb[1]); if (wb[2]) n.loop.until = wb[2].trim().split(/\s+/).map(x => '#' + cleanLabel(x)); return false; }
        const wa = /^#\s*@apres\s+(.+)$/.exec(it.comment); if (wa) { n.after = wa[1].trim().split(/\s+/).map(x => '#' + cleanLabel(x)); return false; }
        const w = /^#\s*@avec\s+(.+)$/.exec(it.comment); if (w) { n.par = w[1].trim().split(/\s+/).map(x => '#' + cleanLabel(x)); return false; }
        const m = /^#@ (-?\d+),(-?\d+)(?: (.*))?$/.exec(it.comment);
        if (m && n.x === 0 && !n._pos) { n.x = +m[1]; n.y = +m[2]; n._pos = 1; if (m[3]) n.title = m[3]; return false; }
        return true;
      }
      if (!it.text.startsWith('@')) return true;
      const t = n.trig = n.trig || { debut: false, lieu: '', si: '', once: false, prio: 0 };
      const w = firstWord(it.text.slice(1)), r = restOf(it.text.slice(1).trim());
      if (w === 'debut') t.debut = true;
      else if (w === 'lieu') { t.lieu = (t.lieu + ' ' + fold(r)).trim(); fold(r).split(/\s+/).forEach(x => addPlace(p, x)); }
      else if (w === 'si') t.si = t.si ? '(' + t.si + ') et (' + r + ')' : r;
      else if (w === 'une_fois') t.once = true;
      else if (w === 'priorite') t.prio = parseInt(r, 10) || 0;
      return false;
    });
    if (!n._pos) placed = false;
    delete n._pos;
    fill(ctx, n, body, scenes[i+1] ? scenes[i+1].node.id : '@fin', n);
  });
  if (!f.name) f.name = guessName(p, f);
  resolveRefs(p); pruneGroups(p);
  if (!placed) layout(p, f.id);
  return { kind: 'story', file: f.id, nodes: p.nodes.filter(n => n.file === f.id).length };
}
function terminator(it) {
  const w = firstWord(it.text), m = /^\+\s+(.+)$/.exec(it.note || ''), also = m ? { also: m[1].trim().split(/\s+/).map(x => '#' + cleanLabel(x)) } : {};
  if (w === 'fin') return it.note === 'à écrire' || it.note === 'fin du bruit' ? { to: null } : { to: '@fin', ...also };
  if (w === 'retour') return { to: '@retour', ...also };
  if (w === 'va') return { to: '#' + cleanLabel(restOf(it.text)), ...also };
  return null;
}
/** Cible de « tout ce qui suit » : un nœud neuf, ou directement la destination. */
function target(ctx, items, cont, after) {
  const real = items.filter(i => !i.comment);
  if (!real.length) return cont;
  const t = terminator(real[0]);
  if (t && real[0] === items[0]) return t.to;
  const { p, f } = ctx;
  let k = 2; const base = after.label.replace(/\.s\d+$/, '');
  while (p.nodes.some(n => n.label === base + '.s' + k)) k++;
  const n = newNode(p, f.id, { label: base + '.s' + k, auto: false });
  const at = p.nodes.indexOf(after);
  let j = at + 1; while (j < p.nodes.length && p.nodes[j].label.startsWith(base + '.s')) j++;
  p.nodes.splice(j, 0, n);
  fill(ctx, n, items, cont, n);
  return n.id;
}
function simple(ctx, it) {
  return it.comment ? newLine('note', { text: stripComment(it.comment) }) : readLine(ctx.p, it, ctx.src);
}
function pushNotes(lines, items) { items.forEach(i => { if (i.comment) lines.push(newLine('note', { text: stripComment(i.comment) })); }); }

function fill(ctx, n, items, cont) {
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.comment) { mergeNote(n.lines, simple(ctx, it)); continue; }
    const w = firstWord(it.text), t = terminator(it);
    if (t) { Object.assign(n, t); return; }
    if (!isBlock(it)) { n.lines.push(simple(ctx, it)); continue; }
    if (w === 'choix' || w === 'bulles') {
      const rest = items.slice(i + 1);
      if (rest.every(r => r.comment)) pushNotes(n.lines, rest);
      const after = target(ctx, rest, cont, n);
      n.exit = w;
      if (w === 'bulles') { n.dur = num(restOf(it.text)).replace(/s$/, '').trim(); n.to = after; const e = rest[0] && !rest[0].comment && terminator(rest[0]); if (e && e.also) n.also = e.also; }
      it.kids.forEach(k => {
        if (k.comment) { mergeNote(n.lines, simple(ctx, k)); return; }
        n.branches.push(w === 'choix' ? readOption(ctx, k, after, n) : readBubble(ctx, k, n));
      });
      return;
    }
    /* si / sinon si / sinon */
    const chain = [it]; let j = i + 1;
    while (j < items.length) {
      if (items[j].comment) { let k = j; while (k < items.length && items[k].comment) k++; if (k < items.length && firstWord(items[k].text) === 'sinon') { pushNotes(n.lines, items.slice(j, k)); j = k; } else break; }
      if (firstWord(items[j].text) !== 'sinon') break;
      chain.push(items[j]); j++;
      if (firstWord(restOf(chain[chain.length-1].text)) !== 'si') break;
    }
    const rest = items.slice(j);
    if (rest.every(r => r.comment)) pushNotes(n.lines, rest);
    const after = target(ctx, rest, cont, n);
    n.exit = 'cond';
    chain.forEach((c, k) => {
      const r = k ? restOf(c.text) : c.text, has = firstWord(r) === 'si';
      const b = newBranch(has ? { cond: restOf(r) } : { sinon: true });
      fillBranch(ctx, b, c.kids, after, n);
      n.branches.push(b);
    });
    if (!n.branches.some(b => b.sinon)) n.branches.push(newBranch({ sinon: true, to: after }));
    return;
  }
  n.to = cont;
}
function mergeNote(lines, l) { const q = lines[lines.length-1]; if (q && q.t === 'note') q.text += '\n' + l.text; else lines.push(l); }
function fillBranch(ctx, b, items, after, n) {
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.comment) { mergeNote(b.lines, simple(ctx, it)); continue; }
    const t = terminator(it);
    if (t) { Object.assign(b, t); return; }
    if (isBlock(it)) { b.to = target(ctx, items.slice(i), after, n); return; }
    b.lines.push(simple(ctx, it));
  }
  b.to = after;
}
function readOption(ctx, k, after, n) {
  const src = k.text.slice(1), tk = tokenize(src);
  const b = newBranch({ text: tk[0] && tk[0].q ? tk[0].s : '' });
  if (tk[1] && tk[1].s === 'si') b.cond = src.slice(tk[1].end).trim();
  const tm = /^@(rose|bleu)(?:\s+|$)/.exec(k.note || ''), n0 = tm ? k.note.slice(tm[0].length) : k.note || '', gm = /^@geste(?:\s+|$)/.exec(n0), note = gm ? n0.slice(gm[0].length) : n0;
  if (tm) b.tint = tm[1];
  if (gm) b.mute = true;
  if (note) b.lines.push(newLine('note', { text: note }));
  fillBranch(ctx, b, k.kids, after, n);
  return b;
}
function readBubble(ctx, k) {
  const src = k.text.slice(1), tk = tokenize(src), b = newBranch(), opts = [];
  for (let i = 0; i < tk.length; i++) {
    const t = tk[i];
    if (t.q) b.text = t.s;
    else if (t.s === 'si') { b.cond = src.slice(t.end).trim(); break; }
    else if (BUBBLES[t.s] || BUBBLE_ALIAS[t.s]) b.color = BUBBLE_ALIAS[t.s] || t.s;
    else if (t.s === 'sortie') b.to = '@suite';
    else opts.push(t.raw);
  }
  b.opts = opts.join(' ');
  if (k.note) b.lines.push(newLine('note', { text: k.note }));
  for (const it of k.kids) {
    if (it.comment) { mergeNote(b.lines, simple(ctx, it)); continue; }
    const w = firstWord(it.text), t = terminator(it);
    if (t) { Object.assign(b, t); if (!b.to) b.to = '@fin'; break; }
    if (w === 'sortie') { b.to = '@suite'; break; }
    if (w === 'sinon' && b.lines.length && b.lines[b.lines.length-1].t === 'raw') { b.lines[b.lines.length-1].text += '\n' + blockText(it, ctx.src); continue; }
    b.lines.push(simple(ctx, it));
  }
  return b;
}

/* ---------- Géométrie et rangement ---------- */
const G = { W: 240, HEAD: 40, LINE: 23, ROW: 36, PAD: 10, MAXL: 4 };
const shownLines = n => n.lines.filter(l => l.t !== 'note' || n.lines.length === 1);
/** Une carte courte montre ses phrases en entier : nombre de lignes occupées par chacune. L'interface
    fournit une mesure exacte dans G.measure. */
G.measure = l => Math.ceil(String(l.text || '').length / 30);
const lineRows = (n, l) => shownLines(n).length > 2 || !(l.t === 'say' || (n.phone != null && l.t === 'tel')) ? 1 : Math.max(1, Math.min(7, G.measure(l)));
function bodyHeight(n) {
  const ls = shownLines(n), rows = ls.slice(0, G.MAXL).reduce((a, l) => a + lineRows(n, l), 0) + (ls.length > G.MAXL ? 1 : 0);
  return n.H || (rows ? rows * G.LINE + G.PAD : 0);
}
const nodeHeight = n => G.HEAD + bodyHeight(n) + ports(n).length * G.ROW + 4;
function portY(n, key) {
  return n.y + G.HEAD + bodyHeight(n) + ports(n).findIndex(q => q.key === key) * G.ROW + G.ROW / 2;
}
/* ---------- Groupes ----------
   p.groups = [{ id, file, name, x, y, up }] ; un nœud y entre par n.g, un groupe dans un autre par g.up.
   Un « niveau » est ce qu'on voit d'un coup : '' pour le chapitre, sinon l'identifiant d'un groupe. */
const STEP = G.W + 110, GBODY = 2 * G.LINE + G.PAD;
const groupOf = (p, id) => (p.groups || []).find(g => g.id === id);
const upOf = o => (o.lines ? o.g : o.up) || '';
const setUp = (o, v) => { const k = o.lines ? 'g' : 'up'; if (v) o[k] = v; else delete o[k]; };
/** Ce qui représente un nœud (ou un groupe) à un niveau : lui-même, le groupe qui le contient, ou null s'il est ailleurs. */
function repOf(p, o, lvl) { for (let i = 0; o && i < 60; i++) { const u = upOf(o); if (u === lvl) return o; if (!u) return null; o = groupOf(p, u); } return null; }
const isIn = (p, o, gid) => { for (let i = 0; o && i < 60; i++) { const u = upOf(o); if (u === gid) return true; if (!u) return false; o = groupOf(p, u); } return false; };
const members = (p, g) => p.nodes.filter(n => isIn(p, n, g.id));
const peers = (p, fileId, lvl) => [...p.nodes, ...(p.groups || [])].filter(o => o.file === fileId && upOf(o) === lvl);
/** Sorties d'un groupe : une par destination extérieure, une par fil encore à écrire. */
function exits(p, g, thr) {
  const ms = members(p, g), set = new Set(ms.map(n => n.id)), at = new Map(), out = []; let more = 0, open = 0;
  ms.forEach(n => ports(n).forEach(q => {
    const to = q.to, b = q.b; if (to && (to[0] === '@' || set.has(to))) return;
    if (!to && (thr.has(n.id) || (b && n.exit === 'bulles'))) return;
    const e = { to: to || null, src: [{ n: n.id, key: q.key }], label: b ? b.text || (b.sinon ? 'Sinon' : b.cond) || '' : '', b: n.exit === 'choix' ? b : null };
    if (to) { const o = at.get(to); if (o) { o.src.push(e.src[0]); o.label = ''; o.b = null; return; } at.set(to, e); } else if (++open > 4) { more++; return; }
    out.push(e);
  }));
  if (more) out.push({ to: null, src: [], more });
  if (!out.length) out.push({ to: '@fin', src: [], wall: ms.length > 0 && ms.every(n => thr.has(n.id)) });
  return out;
}
/** Nœuds d'un ensemble dans l'ordre où on les entend, piste après piste. */
function inOrder(ms) {
  const by = new Map(ms.map(n => [n.id, n])), inn = new Set(ms.flatMap(n => [...ports(n).map(q => q.to), ...noisesOf(n)].filter(x => x !== n.id))), out = new Set();
  const go = r => { const K = [r]; while (K.length) { const n = K.pop(); if (out.has(n)) continue; out.add(n); [...ports(n).map(q => q.to), ...noisesOf(n)].reverse().forEach(x => { const t = by.get(x); if (t && !out.has(t)) K.push(t); }); } };
  ms.filter(n => !inn.has(n.id)).forEach(go); ms.forEach(go); return [...out];
}
/** Repères d'un groupe : ce qu'un nœud du dehors y déclenche (in), ou ce qui, dedans, déclenche un nœud du dehors (out). */
function cues(p, g) {
  const ms = members(p, g), set = new Set(ms.map(n => n.id)), at = new Map(), put = (x, c) => { if (set.has(x)) at.set(x, [...(at.get(x) || []), { x, ...c }]); };
  p.nodes.forEach(n => { if (set.has(n.id)) return; (n.par || []).forEach(x => put(x, { n: n.id, key: '@par', dir: 'in' })); ports(n).forEach(q => (holder(n, q.key).also || []).forEach(x => put(x, { n: n.id, key: q.key, dir: 'in' }))); });
  ms.forEach(m => { if (m.wall && m.loop) (m.loop.until || []).forEach(k => { if (!set.has(k) && p.nodes.some(n => n.id === k)) put(m.id, { n: k, key: '@loop', dir: 'in' }); }); });
  p.nodes.forEach(n => { if (!set.has(n.id)) (n.after || []).forEach(x => put(x, { n: n.id, key: '@after', dir: 'out' })); });
  return at.size ? inOrder(ms).flatMap(n => at.get(n.id) || []) : [];
}
const groupBody = (p, g) => GBODY + cues(p, g).length * G.ROW;
const itemHeight = (p, o, thr) => o.lines ? nodeHeight(o) : G.HEAD + groupBody(p, o) + exits(p, o, thr || threads(p)).length * G.ROW + 4;
/** Par où on entre dans un groupe, ou dans une liste de nœuds. */
function entryOf(p, g) {
  const ms = Array.isArray(g) ? g : members(p, g), set = new Set(ms.map(n => n.id)), from = inn => { const s = new Set(); p.nodes.forEach(n => { if (set.has(n.id) === inn) [...ports(n).map(q => q.to), ...noisesOf(n)].forEach(x => { if (x !== n.id) s.add(x); }); }); return s; };
  const a = from(false), b = from(true); return ms.find(n => n.trig && n.trig.debut) || ms.find(n => a.has(n.id)) || ms.find(n => !b.has(n.id)) || ms[0] || null;
}
/** Un niveau sous forme de nœuds simples, groupes compris, avec des liens ramenés à ce niveau. */
function level(p, fileId, lvl) {
  const thr = threads(p), by = new Map(p.nodes.map(n => [n.id, n])), first = new Map(), out = [], T = new Set();
  const ref = (to, me) => { const n = to && by.get(to), o = n && n.file === fileId && repOf(p, n, lvl); return o && o.id !== me ? o.id : null; };
  const refs = (l, me) => [...new Set((l || []).map(x => ref(x, me)).filter(Boolean))];
  p.nodes.forEach((n, i) => { const o = n.file === fileId && repOf(p, n, lvl); if (o && !first.has(o.id)) first.set(o.id, i); });
  peers(p, fileId, lvl).forEach(o => {
    if (o.lines) { if (thr.has(o.id)) T.add(o.id); out.push({ ...o, src: o, to: ref(o.to), par: o.par && refs(o.par), after: refs(o.after), also: refs(o.also), branches: o.branches.map(b => ({ ...b, to: ref(b.to), also: refs(b.also) })) }); return; }
    const ms = members(p, o); if (ms.length && ms.every(n => thr.has(n.id))) T.add(o.id);
    out.push({ id: o.id, src: o, x: o.x, y: o.y, H: groupBody(p, o), lines: [], exit: 'choix', to: null, trig: ms.some(n => n.trig && n.trig.debut) ? { debut: true } : null, par: refs(ms.flatMap(noisesOf), o.id), after: refs(ms.flatMap(n => n.after || []), o.id), branches: exits(p, o, thr).map((e, i) => ({ id: 'x' + i, to: ref(e.to, o.id), lines: [] })) });
  });
  const k = o => first.has(o.id) ? first.get(o.id) : 1e9; out.sort((a, b) => k(a) - k(b)); return { items: out, thr: T };
}
/** Descend un élément jusqu'à ce qu'il ne recouvre plus rien. */
function settle(p, o) {
  const thr = threads(p), ps = peers(p, o.file, upOf(o)).filter(m => m !== o).map(m => ({ m, h: itemHeight(p, m, thr) })), h = itemHeight(p, o, thr);
  for (let k = 0; k < 80; k++) { const t = ps.find(({ m, h: mh }) => m.x < o.x + G.W + 20 && m.x + G.W + 20 > o.x && m.y < o.y + h + 20 && m.y + mh + 20 > o.y); if (!t) return; o.y = t.m.y + t.h + 30; }
}
/** Les éléments choisis d'un niveau, plus les bruits lancés seulement par eux. */
function withNoises(p, fileId, lvl, ids) {
  const { items, thr } = level(p, fileId, lvl), set = new Set(ids), kids = i => [...ports(i).map(q => q.to), ...noisesOf(i)];
  for (let go = true; go;) { go = false; items.forEach(i => { if (set.has(i.id) || !thr.has(i.id)) return; const by = items.filter(o => o !== i && kids(o).includes(i.id)); if (by.length && by.every(o => set.has(o.id))) { set.add(i.id); go = true; } }); }
  return items.filter(i => set.has(i.id)).map(i => i.src);
}
/** Tout ce que contiennent des éléments : leurs nœuds et les groupes, imbriqués compris. */
function contents(p, os) { const inn = o => os.includes(o) || os.some(g => !g.lines && isIn(p, o, g.id)); return { nodes: p.nodes.filter(inn), groups: (p.groups || []).filter(inn) }; }
/** Pose des éléments à un niveau, coin haut gauche en x, y ; ils gardent leur disposition. Faux si c'est impossible. */
function moveTo(p, os, fileId, lvl, x, y) {
  const c = contents(p, os), t = lvl && groupOf(p, lvl); if (t && c.groups.includes(t)) return false;
  const x0 = Math.min(...os.map(o => o.x)), y0 = Math.min(...os.map(o => o.y));
  c.groups.forEach(g => { g.file = fileId; });
  c.nodes.forEach(n => { if (n.file === fileId) return; n.file = fileId; if (n.auto) renameLabel(p, n, autoLabel(p, n)); });
  os.forEach(o => { setUp(o, lvl); o.x = Math.round(o.x - x0 + x); o.y = Math.round(o.y - y0 + y); });
  [...os].sort((a, b) => a.x - b.x || a.y - b.y).forEach(o => settle(p, o)); return true;
}
/** Copie détachée : les liens internes restent, ceux qui sortent sont à écrire. */
const copyOf = (p, os) => JSON.parse(JSON.stringify({ ...contents(p, os), roots: os.map(o => o.id) }));
function pasteCopy(p, data, fileId, lvl, x, y) {
  const d = JSON.parse(JSON.stringify(data)), ids = new Map([...d.nodes, ...d.groups].map(o => [o.id, uid()])), roots = [];
  d.groups.forEach(g => { g.id = ids.get(g.id); if (g.up) g.up = ids.get(g.up); g.file = fileId; });
  d.nodes.forEach(n => { n.id = ids.get(n.id); if (n.g) n.g = ids.get(n.g); n.file = fileId; n.trig = null; n.pre = ''; n.auto = true; eachLines(n, ls => ls.forEach(l => { l.id = uid(); })); n.branches.forEach(b => { b.id = uid(); }); });
  mapRefs({ nodes: d.nodes }, to => to && to[0] !== '@' && to[0] !== '#' ? ids.get(to) || null : to);
  d.nodes.forEach(n => { n.label = ''; n.label = autoLabel(p, n); p.nodes.push(n); }); if (d.groups.length) p.groups = [...(p.groups || []), ...d.groups];
  const all = [...d.nodes, ...d.groups]; data.roots.forEach(k => { const o = all.find(z => z.id === ids.get(k)); if (o) { setUp(o, ''); roots.push(o); } });
  moveTo(p, roots, fileId, lvl, x, y); return roots;
}
/** Destinations extérieures d'un ensemble de nœuds. */
const outsOf = ns => { const set = new Set(ns.map(n => n.id)); return [...new Set(ns.flatMap(n => ports(n).map(q => q.to)).filter(to => isRef(to) && !set.has(to)))]; };
/** Détache une série du fil : ce qui y menait va directement à sa suite. */
function unhook(p, ns) {
  const set = new Set(ns.map(n => n.id)), next = outsOf(ns)[0] || null, wall = next && (p.nodes.find(n => n.id === next) || {}).wall;
  p.nodes.forEach(m => {
    if (set.has(m.id)) return; const list = (o, k) => { if (o[k]) { o[k] = [...new Set(o[k].map(x => set.has(x) ? (wall ? next : null) : x).filter(Boolean))]; if (!o[k].length) delete o[k]; } };
    list(m, 'par'); list(m, 'after'); holders(m).forEach(h => { list(h, 'also'); if (set.has(h.to)) h.to = next; });
  });
  ns.forEach(n => ports(n).forEach(q => { if (q.to === next) holder(n, q.key).to = null; }));
}
/** Par où entre-t-on dans une série de nœuds, et ses fils restés ouverts vers `to`. */
function hookEnds(p, ns, to) { const thr = threads(p); ns.forEach(n => { ports(n).forEach(q => { if (!q.to && !(q.b && n.exit === 'bulles') && (!thr.has(n.id) || !ns.some(m => !thr.has(m.id)))) holder(n, q.key).to = to; }); }); }
/** Ferme une série dans un groupe. Les bruits lancés seulement par elle la suivent. */
function makeGroup(p, fileId, lvl, ids, name) {
  const inn = withNoises(p, fileId, lvl, ids); if (!inn.length) return null;
  const x0 = Math.min(...inn.map(o => o.x)), y0 = Math.min(...inn.map(o => o.y)), x1 = Math.max(...inn.map(o => o.x)), lead = inn.find(o => o.x === x0);
  const g = { id: 'g' + uid().slice(1), file: fileId, name, x: x0, y: lead.y }; if (lvl) g.up = lvl;
  const rest = peers(p, fileId, lvl).filter(o => !inn.includes(o) && o.x > x1).sort((a, b) => a.x - b.x || a.y - b.y);
  (p.groups = p.groups || []).push(g);
  inn.forEach(o => { setUp(o, g.id); o.x += 40 - x0; o.y += 40 - y0; }); rest.forEach(o => { o.x -= x1 - x0; });
  settle(p, g); rest.forEach(o => settle(p, o)); return g;
}
/** Rouvre un groupe : son contenu revient à sa place. */
function dissolve(p, g) {
  const lvl = upOf(g), inn = peers(p, g.file, g.id), rest = peers(p, g.file, lvl).filter(o => o !== g).sort((a, b) => a.x - b.x || a.y - b.y);
  p.groups = p.groups.filter(x => x !== g); if (!inn.length) return;
  const x0 = Math.min(...inn.map(o => o.x)), x1 = Math.max(...inn.map(o => o.x)), lead = inn.find(o => o.x === x0), y0 = lead.y;
  rest.forEach(o => { if (o.x > g.x + G.W / 2) o.x += x1 - x0; }); inn.forEach(o => { setUp(o, lvl); o.x += g.x - x0; o.y += g.y - y0; }); rest.forEach(o => settle(p, o));
}
/** Range un nœud ou un groupe dans un groupe, à droite de ce qui y mène. */
function moveInto(p, o, gid) {
  const inn = peers(p, o.file, gid).filter(m => m !== o), ids = o.lines ? [o.id] : members(p, o).map(n => n.id), from = p.nodes.find(n => !ids.includes(n.id) && isIn(p, n, gid) && ports(n).some(q => ids.includes(q.to)));
  const a = (from && repOf(p, from, gid)) || inn.sort((x, y) => y.x - x.x)[0]; setUp(o, gid); o.x = a ? a.x + STEP : 40; o.y = a ? a.y : 40; settle(p, o);
}
function moveOut(p, o) { const g = groupOf(p, upOf(o)); if (!g) return; setUp(o, upOf(g)); o.x = g.x + STEP; o.y = g.y; settle(p, o); }
/** Retire les groupes vides (sauf `keep` et ce qui le contient) et les appartenances perdues. */
function pruneGroups(p, keep) {
  if (!p.groups) return; const fix = o => { const g = groupOf(p, upOf(o)); if (upOf(o) && (!g || g.file !== o.file || g === o)) setUp(o, ''); };
  p.nodes.forEach(fix); p.groups.forEach(fix);
  const k = keep && groupOf(p, keep); p.groups = p.groups.filter(g => g === k || (k && isIn(p, k, g.id)) || p.nodes.some(n => isIn(p, n, g.id)));
  p.groups.forEach(fix); if (!p.groups.length) delete p.groups;
}
/** Range un niveau ; sans niveau, tout le chapitre et ses groupes. */
function layout(p, fileId, lvl) {
  if (lvl === undefined) return ['', ...(p.groups || []).filter(g => g.file === fileId).map(g => g.id)].forEach(l => layout(p, fileId, l));
  const { items, thr } = level(p, fileId, lvl); place(items, thr); items.forEach(i => { i.src.x = i.x; i.src.y = i.y; });
}
/* L'histoire avance en ligne droite : une suite garde la même hauteur, la première option d'un choix reste sur la ligne,
   les autres partent dessous. Les bruits sont juste sous le nœud qui les lance, et calés sur ce qui les déclenche. */
function place(all, thr) {
  const by = new Map(all.map(n => [n.id, n])), out = new Map(), tos = n => ports(n).map(q => q.to).filter(x => by.has(x) && x !== n.id);
  all.forEach(n => out.set(n.id, [])); const link = (a, b, w) => out.get(a).push({ to: b, w });
  /* 1. Colonnes : le plus long chemin, sans les retours en arrière. */
  const state = new Map(), dfs = r => { const K = [[r, 0]]; state.set(r, 1); while (K.length) { const top = K[K.length - 1], t = tos(by.get(top[0])); if (top[1] >= t.length) { state.set(top[0], 2); K.pop(); continue; } const c = t[top[1]++]; if (state.get(c) === 1) continue; link(top[0], c, 1); if (!state.has(c)) { state.set(c, 1); K.push([c, 0]); } } };
  const inc = new Set(all.flatMap(tos)), launched = new Set(all.flatMap(noisesOf)), starts = n => n.trig && n.trig.debut ? 0 : thr.has(n.id) ? 3 : n.trig ? 1 : 2;
  const roots = [...all.filter(n => (n.trig || !inc.has(n.id)) && !(thr.has(n.id) && launched.has(n.id)))].sort((a, b) => starts(a) - starts(b));
  [...roots, ...all].forEach(n => { if (!state.has(n.id)) dfs(n.id); });
  const reach = (a, b) => { const S = new Set([a]), Q = [a]; while (Q.length) { const c = Q.pop(); if (c === b) return true; out.get(c).forEach(e => { if (!S.has(e.to)) { S.add(e.to); Q.push(e.to); } }); } return false; };
  const columns = () => { const deg = new Map(all.map(n => [n.id, 0])), col = new Map(all.map(n => [n.id, 0])); out.forEach(l => l.forEach(e => deg.set(e.to, deg.get(e.to) + 1))); const Q = all.filter(n => !deg.get(n.id)).map(n => n.id); while (Q.length) { const c = Q.shift(); out.get(c).forEach(e => { col.set(e.to, Math.max(col.get(e.to), col.get(c) + e.w)); deg.set(e.to, deg.get(e.to) - 1); if (!deg.get(e.to)) Q.push(e.to); }); } return col; };
  /* Liens entre récit et bruits : ils calent les colonnes, sauf s'ils se contredisent ou étirent trop le plan. */
  const tie = (a, b, w, far) => { if (!by.has(a) || !by.has(b) || a === b || reach(b, a)) return; if (!far) { const c = columns(); if (c.get(a) + w - c.get(b) > 4) return; } link(a, b, w); };
  const head = x => !all.some(m => thr.has(m.id) && tos(m).includes(x));
  all.forEach(n => { (n.par || []).forEach(x => { if (head(x)) tie(n.id, x, 0, true); }); ports(n).forEach(q => (holder(n, q.key).also || []).forEach(x => { if (head(x)) tie(n.id, x, 1, true); })); });
  all.forEach(n => { noisesOf(n).forEach(x => { if (!head(x)) tie(n.id, x, 0); }); (n.after || []).forEach(x => tie(x, n.id, 1)); });
  const col = columns();
  /* 2. Hauteurs : on pose chaque suite d'un bloc, au plus près sous ce qui la précède. */
  const GAP = 48, boxes = [], done = new Set(), tall = n => nodeHeight(n) + (n.loop ? 46 : 0);
  const free = (parts, y) => { for (let go = true, k = 0; go && k < 2000; k++) { go = false; for (const p of parts) for (const b of boxes) if (b.c1 >= p.c0 && b.c0 <= p.c1 && y + p.dy < b.y1 + GAP && b.y0 < y + p.dy + p.h + GAP) { y = b.y1 + GAP - p.dy; go = true; } } return y; };
  const lay = (first, y0) => {
    const chain = []; for (let m = first; m && !done.has(m.id);) { chain.push(m); done.add(m.id); const nx = tos(m).map(x => by.get(x)).find(x => !done.has(x.id) && col.get(x.id) > col.get(m.id) && thr.has(x.id) === thr.has(m.id)); m = nx; }
    const parts = []; chain.forEach((n, i) => {
      const c = col.get(n.id); parts.push({ c0: c, c1: c, dy: 0, h: tall(n) });
      const nx = chain[i + 1], far = nx ? col.get(nx.id) : Math.max(0, ...tos(n).map(x => done.has(x) ? col.get(x) : 0)); if (far > c + 1) parts.push({ c0: c + 1, c1: far - 1, dy: 0, h: Math.min(tall(n), 80) });      // passage du fil
    });
    const y = free(parts, y0); chain.forEach(n => { n.x = 40 + col.get(n.id) * STEP; n.y = Math.round(y); }); parts.forEach(p => boxes.push({ c0: p.c0, c1: p.c1, y0: y + p.dy, y1: y + p.dy + p.h }));
    /* Les bruits d'abord, au plus près ; puis les branches, de droite à gauche : ce qui part plus tôt passe dessous. */
    const back = [...chain].reverse(); back.forEach(n => noisesOf(n).forEach(x => { const m = by.get(x); if (m && !done.has(x) && head(x)) lay(m, y + 1); }));
    back.forEach(n => { ports(n).forEach(q => { const m = by.get(q.to); if (m && !done.has(m.id)) lay(m, y + 1); }); });
  };
  const alone = n => !n.par && !tos(n).length && !inc.has(n.id) && !launched.has(n.id) && !(n.after || []).length && !(n.trig && n.trig.debut), under = () => boxes.length ? Math.max(...boxes.map(b => b.y1)) + 96 : 40;
  roots.forEach(n => { if (!done.has(n.id) && !(alone(n) && all.length > 1)) lay(n, under()); });
  all.forEach(n => { if (!done.has(n.id) && !alone(n)) lay(n, under()); });
  /* 3. Les nœuds sans aucun lien, en grille tout en bas. */
  let k = 0, y = under(), low = 0; all.forEach(n => { if (done.has(n.id)) return; if (k === 5) { k = 0; y += low + GAP; low = 0; } n.x = 40 + k++ * STEP; n.y = Math.round(y); low = Math.max(low, tall(n)); });
}
/** « Un nœud par phrase » : chaque réplique, narration ou message prend son propre nœud. Renvoie les nouveaux. */
const isPhrase = l => l.t === 'say' || l.t === 'tel';
function splitPhrases(p, n) {
  const seg = [[]]; let had = false;
  n.lines.forEach(l => { if (isPhrase(l)) { if (had) seg.push([]); had = true; } seg[seg.length-1].push(l); });
  if (seg.length < 2 || n.phone != null) return [];      // une conversation reste entière
  const tail = { exit: n.exit, to: n.to, branches: n.branches, dur: n.dur, also: n.also }, made = [], loop = n.loop && { ...n.loop, back: n.loop.back || n.id }; delete n.loop; let prev = n;
  n.lines = seg[0];
  seg.slice(1).forEach((ls, i) => {
    const m = newNode(p, n.file, { x: n.x + (i + 1) * (G.W + 110), y: n.y, lines: ls }); if (n.wall) m.wall = true; if (n.g) m.g = n.g;
    p.nodes.splice(p.nodes.indexOf(prev) + 1, 0, m); Object.assign(prev, { exit: 'next', branches: [], to: m.id, dur: '' }); delete prev.also; made.push(m); prev = m;
  });
  Object.assign(prev, tail); if (!tail.also) delete prev.also; if (loop) { if (loop.back === prev.id) delete loop.back; prev.loop = loop; } return made;
}

/* ---------- Conditions ---------- */
function parseExpr(src) {
  const T = []; let i = 0; src = num(String(src)).replace(/[«»“”]/g, '"');
  while (i < src.length) {
    const r = src.slice(i); let m;
    if ((m = /^\s+/.exec(r))) { i += m[0].length; continue; }
    if ((m = /^"((?:[^"\\]|\\.)*)"/.exec(r))) T.push(['str', m[1].trim()]);
    else if ((m = /^(\d+\.?\d*|\.\d+)/.exec(r))) T.push(['num', +m[0]]);
    else if ((m = /^[\p{L}_][\p{L}\p{N}_.]*/u.exec(r))) { const w = fold(m[0].replace(/\.+$/, '')); T.push(({ et:1, ou:1, non:1, and:1, or:1, not:1 })[w] ? ['op', ({ and:'et', or:'ou', not:'non' })[w] || w] : w === 'vrai' || w === 'true' ? ['val', true] : w === 'faux' || w === 'false' ? ['val', false] : ['id', w]); }
    else if ((m = /^(==|!=|<=|>=|&&|\|\||[<>+\-*/%()!])/.exec(r))) T.push(['op', ({ '&&':'et', '||':'ou', '!':'non' })[m[0]] || m[0]]);
    else throw new Error(r[0] === '=' ? 'pour comparer, écris == (deux signes)' : 'caractère inattendu « ' + r[0] + ' »');
    i += m[0].length;
  }
  let k = 0; const names = [];
  const peek = () => T[k] || ['end', ''], isOp = (...o) => peek()[0] === 'op' && o.includes(peek()[1]);
  const bin = (next, ops, f) => () => { let a = next(); while (isOp(...ops)) { const o = T[k++][1], l = a, r = next(); a = e => f(o, l, r, e); } return a; };
  const prim = () => {
    const [t, v] = peek();
    if (t === 'end') throw new Error('il manque quelque chose à la fin');
    k++;
    if (t === 'num' || t === 'str' || t === 'val') return () => v;
    if (t === 'id') { names.push(v); return e => e(v); }
    if (v === '(') { const a = or(); if (!isOp(')')) throw new Error('parenthèse non fermée'); k++; return a; }
    if (v === '-') { const a = prim(); return e => -a(e); }
    if (v === '+') return prim();
    throw new Error('« ' + v + ' » mal placé');
  };
  const n = x => x === true ? 1 : x === false || x == null ? 0 : x;
  const mul = bin(prim, ['*', '/', '%'], (o, a, b, e) => o === '*' ? n(a(e)) * n(b(e)) : o === '/' ? n(a(e)) / n(b(e)) : n(a(e)) % n(b(e)));
  const add = bin(mul, ['+', '-'], (o, a, b, e) => o === '+' ? n(a(e)) + n(b(e)) : n(a(e)) - n(b(e)));
  const cmp = bin(add, ['==', '!=', '<', '<=', '>', '>='], (o, a, b, e) => { const x = n(a(e)), y = n(b(e)); return o === '==' ? x === y : o === '!=' ? x !== y : o === '<' ? x < y : o === '<=' ? x <= y : o === '>' ? x > y : x >= y; });
  const not = () => { if (isOp('non')) { k++; const a = not(); return e => !a(e); } return cmp(); };
  const and = bin(not, ['et'], (o, a, b, e) => !!a(e) && !!b(e));
  const or = bin(and, ['ou'], (o, a, b, e) => !!a(e) || !!b(e));
  if (!T.length) throw new Error('condition vide');
  const ev = or();
  if (k < T.length) throw new Error('« ' + T[k][1] + ' » en trop');
  return { ev, names };
}

/* ---------- Vérification ---------- */
function flagUse(p) {
  const set = {}, read = {};
  const add = (o, k, id) => { (o[k] = o[k] || new Set()).add(id); };
  const cond = (c, id) => { try { parseExpr(c).names.forEach(x => { if (!AXES[x] && x !== 'lieu' && !x.startsWith('vu.')) add(read, x, id); }); } catch (e) {} };
  p.nodes.forEach(n => {
    if (n.trig && n.trig.si) cond(n.trig.si, n.id);
    if (n.exit !== 'next') n.branches.forEach(b => { if (b.cond) cond(b.cond, n.id); });
    eachLines(n, ls => ls.forEach(l => {
      if (l.t === 'jalon' && l.name) { add(set, l.name, n.id); if (l.val && l.val !== 'vrai') cond(l.val, n.id); }
      if (l.t === 'say') (l.text.match(/\{([^}]+)\}/g) || []).forEach(x => cond(x.slice(1, -1), n.id));
      if (l.t === 'raw') l.text.split('\n').forEach(r => {
        let m = /^\s*jalon\s+([^\s=+\-]+)/i.exec(r); if (m) add(set, fold(m[1]), n.id);
        m = /\bsi\s+(.+)$/i.exec(splitComment(r)[0]); if (m) cond(m[1], n.id);
      });
    }));
  });
  return { set, read };
}
/** Positions d'un prénom entier dans un texte (« Léo » mais pas « Léon »). */
function spots(text, name) {
  const out = [], word = c => !!c && /[\p{L}\p{N}_]/u.test(c); if (!name) return out;
  for (let i = text.indexOf(name); i >= 0; i = text.indexOf(name, i + name.length)) if (!word(text[i - 1]) && !word(text[i + name.length])) out.push(i);
  return out;
}
const PLACE_COLORS = ['#4c9be8', '#5fb760', '#c987e8', '#e0813a', '#d9608f', '#3fb3a6', '#a08a5b', '#7f86e6'];
/** Donne une couleur à chaque lieu qui n'en a pas, la moins utilisée d'abord. */
function tintPlaces(p) {
  const m = p.placeColors = p.placeColors || {};
  p.places.forEach(x => { if (!m[x]) { const k = c => p.places.filter(y => m[y] === c).length; m[x] = [...PLACE_COLORS].sort((a, b) => k(a) - k(b))[0]; } });
}
/** Mot qui désigne un lieu dans une phrase. */
const placeWord = (p, x) => (p.placeNames || {})[x] || x.split(':').pop().replace(/_/g, ' ');
/** Découpe un texte : [{ text }, { text, ref: 'c:nora' }, …], pour colorer les noms et les lieux liés. */
function segments(p, text, tags) {
  const hits = [], low = text.toLowerCase();
  p.chars.forEach(c => spots(text, c.name).forEach(i => hits.push([i, c.name.length, 'c:' + c.id])));
  (tags || []).forEach(t => { if (t[0] !== 'l') return; const w = placeWord(p, t.slice(2)); spots(low, w.toLowerCase()).forEach(i => hits.push([i, w.length, t])); });
  hits.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const out = []; let at = 0;
  hits.forEach(([i, n, ref]) => { if (i < at) return; if (i > at) out.push({ text: text.slice(at, i) }); out.push({ text: text.slice(i, i + n), ref }); at = i + n; });
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}
/** Personnages nommés dans un texte. */
const named = (p, text) => p.chars.filter(c => spots(text, c.name).length).map(c => c.id);
const lineRefs = (p, l) => [...new Set([...(l.t === 'say' || l.t === 'tel' ? named(p, l.text || '').map(x => 'c:' + x) : []), ...(l.tags || [])])];
/** Tout ce qui apparaît dans un nœud : 'c:<perso>' et 'l:<lieu>'. */
function nodeRefs(p, n) {
  const out = new Set();
  if (n.trig) (n.trig.lieu || '').split(/\s+/).filter(Boolean).forEach(x => out.add('l:' + x));
  eachLines(n, ls => ls.forEach(l => {
    if (l.who && l.t !== 'tel') out.add('c:' + l.who);
    if (l.t === 'lieu' && l.place) out.add('l:' + l.place);
    lineRefs(p, l).forEach(x => out.add(x));
  }));
  if (n.exit !== 'next') n.branches.forEach(b => named(p, b.text || '').forEach(x => out.add('c:' + x)));
  return out;
}
const refNodes = (p, ref) => p.nodes.filter(n => nodeRefs(p, n).has(ref));
/** Nœuds qui utilisent un lieu : déclencheur, changement de lieu, lien dans le texte, ou condition. */
function placeUse(p, x) {
  const q = '"' + x + '"';
  return p.nodes.filter(n => nodeRefs(p, n).has('l:' + x) || (n.trig && (n.trig.si || '').includes(q)) || (n.exit !== 'next' && n.branches.some(b => (b.cond || '').includes(q))));
}
function eachText(p, fn) { p.nodes.forEach(n => { eachLines(n, ls => ls.forEach(l => { if (l.t === 'say' || l.t === 'tel') fn(l); })); n.branches.forEach(fn); }); }
const countName = (p, name) => { let k = 0; eachText(p, o => { k += spots(o.text || '', name).length; }); return k; };
const replaceName = (p, old, name) => eachText(p, o => { spots(o.text || '', old).reverse().forEach(i => { o.text = o.text.slice(0, i) + name + o.text.slice(i + old.length); }); });
function dropTag(p, ref) { p.nodes.forEach(n => eachLines(n, ls => ls.forEach(l => { if (l.tags) { l.tags = l.tags.filter(t => t !== ref); if (!l.tags.length) delete l.tags; } }))); }
function renamePlace(p, old, x) {
  const c = s => s ? s.split('"' + old + '"').join('"' + x + '"') : s;
  p.places = p.places.map(y => y === old ? x : y);
  if (p.placeNames && old in p.placeNames) { p.placeNames[x] = p.placeNames[old]; delete p.placeNames[old]; }
  if (p.placeColors && p.placeColors[old]) { p.placeColors[x] = p.placeColors[old]; delete p.placeColors[old]; }
  p.nodes.forEach(n => {
    if (n.trig) { n.trig.lieu = (n.trig.lieu || '').split(/\s+/).map(y => y === old ? x : y).join(' '); n.trig.si = c(n.trig.si); }
    n.branches.forEach(b => { b.cond = c(b.cond); });
    eachLines(n, ls => ls.forEach(l => { if (l.t === 'lieu' && l.place === old) l.place = x; if (l.tags) l.tags = l.tags.map(t => t === 'l:' + old ? 'l:' + x : t); if (l.t === 'raw') l.text = c(l.text); }));
  });
}
function check(p) {
  const out = [], E = (n, msg) => out.push({ lvl: 'err', node: n && n.id, msg }), W = (n, msg) => out.push({ lvl: 'warn', node: n && n.id, msg });
  const thr = threads(p), seen = {}, reach = new Set(), labels = new Set(p.nodes.map(n => n.label));
  p.nodes.forEach(n => {
    if (seen[n.label]) E(n, 'Le nom technique « ' + n.label + ' » est utilisé deux fois.'); seen[n.label] = 1;
    const cond = (c, what) => { try { parseExpr(c).names.forEach(x => { if (x.startsWith('vu.') && !labels.has(x.slice(3))) W(n, what + ' : aucun nœud ne s\'appelle « ' + x.slice(3) + ' ».'); }); } catch (e) { E(n, what + ' : ' + e.message + '.'); } };
    if (n.trig && okCond(n.trig.si)) cond(n.trig.si, 'Condition de déclenchement');
    const pls = n.trig ? (n.trig.lieu || '').split(/\s+/).filter(Boolean) : [];
    eachLines(n, ls => ls.forEach(l => { if (l.t === 'lieu' && l.place) pls.push(l.place); }));
    [...new Set(pls)].forEach(x => { if (!p.places.includes(x)) W(n, 'Le lieu « ' + x + ' » n\'est plus dans la liste.'); });
    if (n.exit === 'choix' && !n.branches.length) E(n, 'Choix sans aucune option.');
    if (n.exit === 'bulles' && !n.branches.length) E(n, 'Moment de bulles sans aucune bulle.');
    if (n.exit === 'bulles' && n.branches.length && !n.dur && !n.branches.some(b => b.to)) W(n, 'Ces bulles ne finissent jamais : donne une durée, ou une sortie à une bulle.');
    if (n.exit !== 'next') n.branches.forEach((b, i) => {
      if (n.exit !== 'cond' && !b.text.trim()) E(n, (n.exit === 'choix' ? 'Option ' : 'Bulle ') + (i + 1) + ' sans texte.');
      if (n.exit === 'cond' && !b.sinon && !okCond(b.cond)) E(n, 'Condition ' + (i + 1) + ' vide.');
      else if (okCond(b.cond)) cond(b.cond, b.text ? '« ' + b.text + ' »' : 'Condition ' + (i + 1));
    });
    noisesOf(n).forEach(x => { if (isRef(x)) reach.add(x); else E(n, 'Lance le bruit « ' + x.slice(1) + ' », qui n\'existe pas dans ce projet.'); });
    if (n.phone === '') W(n, 'Cette conversation n\'a pas encore de contact.');
    if (n.wall && n.loop) { [n.loop.back, ...(n.loop.until || [])].forEach(x => { if (x && !isRef(x)) E(n, 'La boucle parle de « ' + x.slice(1) + ' », qui n\'existe pas dans ce projet.'); }); if (!thr.has(n.id)) W(n, 'Cette boucle ne joue qu\'une fois : aucun nœud ne lance ce bruit en parallèle du récit.'); }
    (n.after || []).forEach(x => { if (!isRef(x)) E(n, 'Attend le bruit « ' + x.slice(1) + ' », qui n\'existe pas dans ce projet.'); });
    ports(n).forEach(q => {
      if (isRef(q.to)) reach.add(q.to);
      else if (q.to && q.to[0] === '#') E(n, 'Mène à « ' + q.to.slice(1) + ' », qui n\'existe pas dans ce projet.');
      else if (!q.to && !(n.exit === 'bulles' && q.b) && !thr.has(n.id)) W(n, q.b ? 'Suite à écrire après « ' + (q.b.text || q.b.cond || 'sinon') + ' ».' : 'Suite à écrire.');
    });
    eachLines(n, ls => ls.forEach(l => {
      if (l.t === 'say' && !l.text.trim()) W(n, 'Une ligne de texte est vide (elle ne sera pas exportée).');
      if (l.t === 'say' && l.who && !p.chars.some(c => c.id === l.who)) E(n, 'Le personnage « ' + l.who + ' » n\'est plus dans la liste.');
      if (l.t === 'act' && !p.acts.some(a => a.id === l.act)) E(n, 'Une action n\'est plus dans la liste.');
      if (l.t === 'act' && !l.who) { const a = p.acts.find(x => x.id === l.act); if (a && needsWho(a)) E(n, 'L\'action « ' + a.name + ' » a besoin d\'un personnage.'); }
      if (l.t === 'call') { if (isRef(l.to)) reach.add(l.to); else if (l.to) E(n, 'Appelle « ' + l.to.slice(1) + ' », qui n\'existe pas.'); }
      if (l.t === 'jalon' && l.name && l.val && l.op) cond(l.val, 'Jalon ' + l.name);
      if (l.t === 'raw') (l.text.match(/^\s*(?:va|appelle)\s+\S+/gim) || []).forEach(m => { const t = cleanLabel(m.trim().split(/\s+/)[1]); const k = p.nodes.find(x => x.label === t); if (k) reach.add(k.id); else E(n, 'Mène à « ' + t + ' », qui n\'existe pas dans ce projet.'); });
    }));
  });
  p.nodes.forEach(n => { if (!reach.has(n.id) && !thr.has(n.id) && !(n.trig && (n.trig.debut || n.trig.lieu || okCond(n.trig.si)))) W(n, 'Rien ne mène à ce nœud.'); });
  if (p.nodes.length && p.nodes.filter(n => n.trig && n.trig.debut).length > 1) W(p.nodes.find(n => n.trig && n.trig.debut), 'Plusieurs nœuds se lancent au début de la partie.');
  const u = flagUse(p);
  Object.keys(u.read).forEach(k => { if (!u.set[k]) W({ id: [...u.read[k]][0] }, 'Le jalon « ' + k + ' » est testé mais jamais posé ici.'); });
  return out;
}

root.Wall = { COMMANDS, AXES, PALETTE, BUBBLES, TINTS, G, fold, slug, cleanLabel, uid, newProject, newNode, newBranch, newLine, isRef, ports, setPort, eachLines, renameLabel, autoLabel, uniqueLabel, removeNodes, dropNode, resolveRefs, writeNode, writeFile, writeCharacters, lineCode, actionCode, needsWho, importFile, layout, nodeHeight, portY, shownLines, parseExpr, flagUse, check, filePrefix, renumber, renameFile, upgradeNames, addPlace, placeUse, renamePlace, lineRefs, nodeRefs, refNodes, countName, replaceName, dropTag, named, tintPlaces, placeWord, segments, PLACE_COLORS, holder, holders, addTo, dropFrom, noisesOf, threads, unpar, lineRows, splitPhrases, isPhrase, groupOf, upOf, repOf, isIn, members, peers, exits, itemHeight, entryOf, level, settle, makeGroup, dissolve, moveInto, moveOut, pruneGroups, withNoises, contents, moveTo, copyOf, pasteCopy, outsOf, unhook, hookEnds, scope, loopBody, inOrder, cues, groupBody, STEP, GBODY };
if (typeof module !== 'undefined') module.exports = root.Wall;
})(typeof window !== 'undefined' ? window : globalThis);
