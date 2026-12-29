/* Interface. Les données (P) sont un simple objet JSON, voir wall.js. */
{
'use strict';
const W = window.Wall, G = W.G, NS = 'http://www.w3.org/2000/svg';
const { h, dot, plain, colorOf, node, chr, lineText, title, snippet, nameOf, pretty, placeWord, placeName, refTint, inked, nameEl, begin, pickOpt, scene, reveal, revealFrom, timing, contact } = window.Lecteur(() => P);
const $ = (s, r = document) => r.querySelector(s);
const inClaude = !!window.claude || /claudeusercontent|claude\.ai/.test(location.hostname);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- Outils d'affichage ---------- */
const ICON = {
  plan: 'M4 5h6v5H4zM14 14h6v5h-6zM14 4h6v5h-6zM10 7.5h4M7 10v6.5h7', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  play: 'M7 4.5v15l12-7.5z', out: 'M12 15V4M8 7.5 12 4l4 3.5M5 12v7h14v-7', plus: 'M12 5v14M5 12h14', undo: 'M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3', redo: 'm16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3',
  fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', tidy: 'M4 4h5v5H4zM4 15h5v5H4zM15 9.5h5v5h-5zM9 6.5h3v11H9M12 12h3', down: 'm6 9 6 6 6-6', back: 'm15 5-7 7 7 7', more: 'M5 12h.01M12 12h.01M19 12h.01',
  wave: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2',
  pin: 'M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
  find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.5 4.5', go: 'M5 12h14M13 6l6 6-6 6', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', up: 'M12 19V5M6 11l6-6 6 6', dn: 'M12 5v14M6 13l6 6 6-6',
  link: 'M9 15 15 9M10.5 6.5l2-2a4.5 4.5 0 0 1 6.5 6.5l-2 2M13.5 17.5l-2 2A4.5 4.5 0 0 1 5 13l2-2', pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', x: 'M6 6l12 12M18 6 6 18', stop: 'M6 6h12v12H6z', cut: 'M6 6l12 12M8 8a2.5 2.5 0 1 1-3.5-3.5A2.5 2.5 0 0 1 8 8zM8 16a2.5 2.5 0 1 0-3.5 3.5A2.5 2.5 0 0 0 8 16zM18 6 8 16', loop: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  fork: 'M4 12h6M10 12c4 0 3-6 9-6M10 12c4 0 3 6 9 6', cond: 'M12 4l8 8-8 8-8-8zM12 9v3.5M12 15.5h.01', bub: 'M4 11a7 6 0 0 1 14 0 7 6 0 0 1-10 5l-3 1 .7-2.6A6 6 0 0 1 4 11M19 18.5h.01M21 21h.01', text: 'M5 6h14M5 11h14M5 16h8', loop: 'M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5', stop: 'M7 7h10v10H7z', phone: 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3zM10.5 18h3', paste: 'M8 5H6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2M9 3.5h6v3H9zM12 10.5v6M9.5 14l2.5 2.5 2.5-2.5', box: 'M4 8.5h16V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM6 5.5h12M8 2.5h8',
};
function icon(n) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', ICON[n]); if (n === 'more' || n === 'list') p.setAttribute('stroke-width', '2.6'); s.append(p); return s; }
const hush = () => $('#toast').classList.remove('on', 'tap');
let toastT; function toast(m, act, fn) {
  const t = $('#toast'), hide = () => t.classList.remove('on', 'tap');
  t.replaceChildren(m); if (act) t.append(h('button', { onclick: () => { hide(); fn(); } }, act));
  t.classList.add('on'); t.classList.toggle('tap', !!act); clearTimeout(toastT); toastT = setTimeout(hide, act ? 6000 : 2200);
}

/* ---------- Données, sauvegarde, annulation ---------- */
const KEY = 'fil-projet', IDX = 'fil-index';
let idx = { cur: '', list: [{ id: '', name: 'Mon histoire' }] };       // '' : le projet des premières versions, gardé à sa place
const pkey = id => id ? KEY + ':' + id : KEY;
let P, last = '', undo = [], redo = [], view = 'plan', fileId, openId = null, cam = { x: 20, y: 90, z: 1 };
let dbp = null;
const db = () => dbp = dbp || new Promise((ok, no) => { const r = indexedDB.open('fil', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const idbSet = async (k, v) => { const d = await db(); await new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); };
const idbGet = async k => { const d = await db(); return new Promise((ok, no) => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
function keep(k, s) {
  let ok = true; try { localStorage.setItem(k, s); } catch (e) { ok = false; try { localStorage.removeItem(k); } catch (e2) {} }
  return idbSet(k, s).catch(() => { if (!ok) toast('Enregistrement impossible : exporte une sauvegarde'); });
}
const store = s => keep(pkey(idx.cur), s);
function saveIdx() { const e = idx.list.find(x => x.id === idx.cur); if (e && P) e.name = P.name; idx.updated = Date.now(); keep(IDX, JSON.stringify(idx)); }
/** Lit les deux copies (localStorage, IndexedDB) et garde la plus récente. */
async function newest(k, ok) {
  let a = null, b = null;
  try { a = JSON.parse(localStorage.getItem(k)); } catch (e) {}
  try { b = JSON.parse(await Promise.race([idbGet(k), new Promise(r => setTimeout(r, 1500, null))])); } catch (e) {}
  return [a, b].filter(x => x && ok(x)).sort((x, y) => (y.updated || 0) - (x.updated || 0))[0] || null;
}
const isProject = x => Array.isArray(x.nodes) && Array.isArray(x.files) && x.files.length > 0;
function adopt(p) { P = p; W.upgradeNames(P); W.tintPlaces(P); last = JSON.stringify({ ...P, updated: 0 }); undo = []; redo = []; fileId = P.files[0].id; openId = null; play = null; follow = null; gid = ''; sel = null; clip = null; $('#editor').hidden = true; }
async function switchTo(id) {
  if (softT) commit();
  const p = await newest(pkey(id), isProject); if (!p) { toast('Projet introuvable'); return false; }
  idx.cur = id; adopt(p); saveIdx(); paint(true); home(); return true;
}
/** Crée un projet à côté des autres et l'ouvre. */
function addProject(p, demo) {
  if (softT) commit();
  const id = W.uid(); idx.list.push({ id, name: p.name, ...(demo ? { demo } : {}) }); idx.cur = id; adopt(p); P.updated = Date.now(); store(JSON.stringify(P)); saveIdx(); paint(true); home();
}
async function openExample(then) {
  const e = idx.list.find(x => x.demo);
  if (e) { if (!await switchTo(e.id)) return; }
  else { const p = W.newProject('Exemple : La dernière rame'); W.importFile(p, 'story/la_derniere_rame.wall', window.FIL_EXEMPLE); W.layout(p, p.files[0].id); addProject(p, true); }
  if (then) then();
}
function projects() {
  menu('Projets', [
    ...idx.list.map(e => ({ label: e.name, sub: e.id === idx.cur ? 'Ouvert' : null, icon: e.id === idx.cur ? 'go' : 'text', fn: () => { if (e.id !== idx.cur) switchTo(e.id); } })),
    { label: 'Nouveau projet', icon: 'plus', fn: () => ask('Nouveau projet', '', v => { view = 'plan'; addProject(W.newProject(v)); }, { ph: 'Titre de l\'histoire' }) },
    !idx.list.some(e => e.demo) && { label: 'Ouvrir l\'exemple', sub: 'Une courte histoire à lire et à démonter', icon: 'play', fn: () => openExample() },
    { label: 'Renommer « ' + P.name + ' »', icon: 'pen', fn: () => ask('Nom du projet', P.name, v => { P.name = v; commit(); saveIdx(); paint(true); }) },
    idx.list.length > 1 && { label: 'Supprimer « ' + P.name + ' »', icon: 'trash', danger: true, fn: () => sure('Supprimer ce projet ?', '« ' + P.name + ' » et ses ' + P.nodes.length + ' nœuds sont effacés de ce téléphone, sans retour possible.', 'Supprimer', () => {
      const id = idx.cur; clearTimeout(softT); softT = 0; idx.list = idx.list.filter(e => e.id !== id);
      try { localStorage.removeItem(pkey(id)); localStorage.removeItem('fil-lecture:' + id); } catch (e) {} idbSet(pkey(id), '').catch(() => {});
      switchTo(idx.list[0].id);
    }) }]);
}
/** À appeler après chaque changement. `soft` : frappe au clavier, regroupée. */
let softT = 0;
function commit(soft) {
  W.tintPlaces(P); if (!soft) W.pruneGroups(P, view === 'plan' ? gid : '');
  if (soft) { clearTimeout(softT); softT = setTimeout(() => { softT = 0; commit(); }, 450); return; }
  clearTimeout(softT); softT = 0;
  const probe = JSON.stringify({ ...P, updated: 0 });
  if (probe === last) return;
  if (last) { undo.push(last); if (undo.length > 60) undo.shift(); }
  redo = []; last = probe; P.updated = Date.now();
  store(JSON.stringify(P));
  paint();
}
function restore(from, to) {
  if (softT) commit();
  if (!from.length) return; hush();
  to.push(last); last = from.pop(); P = JSON.parse(last); P.updated = Date.now(); store(JSON.stringify(P));
  if (!P.files.some(f => f.id === fileId)) fileId = P.files[0].id;
  const lost = gid && (!group(gid) || group(gid).file !== fileId); if (lost) { gid = ''; sel = null; }
  if (openId && !node(openId)) closeEditor(); else if (openId) drawEditor();
  paint(); if (view === 'plan' && !openId && (gid || lost)) { buildPlan(); if (lost) home(); }
}
function setProject(p) { P = p; W.upgradeNames(P); last = ''; undo = []; redo = []; play = null; fileId = P.files[0].id; openId = null; gid = ''; sel = null; clip = null; $('#editor').hidden = true; commit(); saveIdx(); home(); }
addEventListener('pagehide', () => { if (softT) commit(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && softT) commit(); });

const file = id => P.files.find(f => f.id === id);
const fname = f => f.name || f.path.split('/').pop().replace(/\.wall$/i, '');
/* ---------- Feuilles (menus et formulaires) ---------- */
function sheet(ttl, ...body) {
  const v = h('div.veil', { onclick: e => { if (e.target === v) close(); } }, h('div.sheet', { role: 'dialog', 'aria-label': ttl }, ttl && h('h3', null, ttl), ...body));
  const close = () => v.remove(); v.close = close;
  hush(); $('#sheets').append(v); return v;
}
function menu(ttl, items) {
  const s = sheet(ttl, items.filter(Boolean).map(i => h('button.it' + (i.danger ? '.danger' : ''), { onclick: () => { s.close(); i.fn(); } }, i.dot ? dot(i.dot) : i.icon ? icon(i.icon) : null, h('span', null, i.label, i.sub && h('small', null, i.sub)))));
  return s;
}
function ask(ttl, val, ok, { ph = '', btn = 'Valider', hint = '', mono } = {}) {
  const inp = h('input' + (mono ? '.mono' : ''), { value: val || '', placeholder: ph, enterkeyhint: 'done', ...(mono ? RAWKB : {}), onkeydown: e => { if (e.key === 'Enter') go(); } });
  const go = () => { const v = inp.value.trim(); if (!v) return; s.close(); ok(v); };
  const s = sheet(ttl, inp, hint && h('p.dim.sm', { style: 'margin:8px 2px 0' }, hint), h('button.btn', { style: 'margin-top:14px', onclick: go }, btn));
  inp.focus(); inp.select();
}
function sure(ttl, txt, btn, ok, calm) { const s = sheet(ttl, h('p', null, txt), h('button.btn', { style: calm ? null : 'background:var(--err);color:var(--card)', onclick: () => { s.close(); ok(); } }, btn), h('button.btn.alt', { style: 'margin-top:8px', onclick: () => s.close() }, calm ? 'Laisser' : 'Annuler')); }
const RAWKB = { autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', autocomplete: 'off' };

/** Choix dans une liste, avec ajout sur place. */
function pick(ttl, opts, cur, ok, add) {
  const s = sheet(ttl, h('div.chips', null,
    opts.map(o => h('button.chip' + (o.id === cur ? '.on' : ''), { onclick: () => { s.close(); ok(o.id); } }, o.color && dot(o.color), h('span', null, o.name))),
    add && h('button.chip.add', { onclick: () => { s.close(); add.fn(ok); } }, icon('plus'), add.label)));
}
const newChar = ok => charForm(null, c => ok(c.id));
const newAct = ok => actForm(null, a => ok(a.id));
const pickChar = (cur, ok, none) => pick('Qui ?', [none && { id: '', name: none }, ...P.chars.map(c => ({ id: c.id, name: c.name, color: colorOf(c.color) }))].filter(Boolean), cur, ok, { label: 'Nouveau personnage', fn: newChar });
const pickAct = (cur, ok) => pick('Quelle action ?', P.acts.map(a => ({ id: a.id, name: a.name })), cur, ok, { label: 'Nouvelle action', fn: newAct });
const pickExpr = (c, cur, ok) => pick('Expression de ' + c.name, [{ id: '', name: 'Sans changer' }, ...c.exprs.map(x => ({ id: x, name: x.replace(/_/g, ' ') }))], cur, ok, { label: 'Nouvelle expression', fn: r => ask('Nouvelle expression', '', v => { v = W.slug(v); if (!v || W.COMMANDS.includes(v)) return toast('Ce mot est réservé par le format'); if (!c.exprs.includes(v)) c.exprs.push(v); r(v); }, { ph: 'triste', hint: 'Nom de l\'image dans persos/' + c.id + '/.' }) });
const pickStr = (ttl, key, cur, ok, ph, hint) => pick(ttl, P[key].map(x => ({ id: x, name: x })), cur, ok, { label: 'Ajouter', fn: r => ask(ttl, '', v => { v = W.fold(v).replace(/\s+/g, '_'); if (!P[key].includes(v)) P[key].push(v); r(v); }, { ph, hint, mono: true }) });
const flagNames = () => { const u = W.flagUse(P); return [...new Set([...Object.keys(u.set), ...Object.keys(u.read)])].sort(); };
const pickFlag = (cur, ok) => pick('Quel jalon ?', flagNames().map(x => ({ id: x, name: x })), cur, ok, { label: 'Nouveau jalon', fn: r => ask('Nouveau jalon', '', v => { v = W.cleanLabel(v); if (v) r(v); }, { ph: 'intro.a_menti', mono: true, hint: 'Un point sépare le fil et le détail.' }) });
function findSheet() {
  const s = pickNode('Aller à un nœud', n => goTo(n)), xs = [...P.chars.map(c => 'c:' + c.id), ...P.places.map(x => 'l:' + x)].map(x => [x, W.refNodes(P, x)]).filter(x => x[1].length);
  if (xs.length) $('h3', s).after(h('div.help', { style: 'padding:0 0 12px' }, xs.map(([x, ns]) => h('button.chip.sm', { onclick: () => { s.close(); followAt = ns[0].id; followFrom(x); } }, refDot(x), h('span', null, refName(x)), h('span.dim', null, String(ns.length))))));
}
function pickNode(ttl, ok, except) {
  const inp = h('input', { placeholder: 'Chercher un titre, une réplique…', oninput: () => draw() }), box = h('div');
  const all = P.nodes.filter(n => n.id !== except).sort((a, b) => (b.file === fileId) - (a.file === fileId) || a.label.localeCompare(b.label, 'fr', { numeric: true }));
  const draw = () => {
    const q = W.fold(inp.value.trim());
    const hit = all.filter(n => !q || W.fold(n.title + ' ' + n.label + ' ' + n.lines.map(lineText).join(' ') + n.branches.map(b => b.text).join(' ')).includes(q)).slice(0, 80);
    box.replaceChildren(...hit.map(n => h('button.it', { onclick: () => { s.close(); ok(n); } }, h('span', null, title(n), h('small', null, [n.title && n.label, snippet(n)].filter(Boolean).join(' · ') || fname(file(n.file)))))));
    if (!hit.length) box.append(h('p.dim', { style: 'padding-top:14px' }, 'Aucun nœud trouvé.'));
  };
  const s = sheet(ttl, inp, box); draw(); return s;
}

/* ---------- Plan ---------- */
/** Nombre de lignes qu'occupe une phrase sur une carte (218 px), mesuré avec la vraie police. */
{
  const cx = document.createElement('canvas').getContext('2d'), fam = '"Avenir Next",Avenir,"Segoe UI",system-ui,sans-serif', memo = new Map();
  const wid = (t, b) => { cx.font = (b ? '700 ' : '') + '14px ' + fam; return cx.measureText(t).width; };
  G.measure = l => {
    const tel = l.t === 'tel', who = l.who && !tel ? (chr(l.who) || { name: l.who }).name : '', k = l.t + who + '|' + l.text; if (memo.has(k)) return memo.get(k);
    let x = who ? 20 + wid(who + ' : ', true) : 0, n = 1;
    (tel ? plain(l.text) || '…' : lineText(l)).split(' ').forEach(w => { const a = wid(w, true); if (x && x + a > (tel ? 176 : 212)) { n++; x = 0; } x += a + 4; while (x > 216) { n++; x -= 212; } });
    if (memo.size > 5000) memo.clear(); memo.set(k, n); return n;
  };
}
let stage, world, wires, bricks;
/* Niveau affiché : '' pour le chapitre, sinon le groupe dans lequel on est entré. */
let gid = '', sel = null, clip = null; const cams = {};
const group = id => W.groupOf(P, id), item = id => node(id) || group(id), rep = n => W.repOf(P, n, gid), hOf = o => W.itemHeight(P, o, planThr);
const lvlOf = n => !openId && view === 'plan' && n.file === fileId && rep(n) ? gid : n.g || '';      // un nœud créé depuis le plan se pose au niveau affiché
const inLvl = (o, lvl) => { if (lvl) o.g = lvl; return o; };
function setLevel(l) { if (l === gid) return false; cams[fileId + gid] = { ...cam }; gid = l; sel = null; return true; }
function enter(id) { setLevel(id); buildPlan(); home(); }
function leave() { const g = group(gid); setLevel(g ? W.upOf(g) : ''); commit(); buildPlan(); const c = cams[fileId + gid]; if (c) { cam = c; applyCam(); } else if (g) goTo(g); else home(); }
/** Sortie d'une carte du plan, en coordonnées du plan ; pour un groupe, la ligne qui contient cette sortie. */
const exitOf = (g, n, key) => W.exits(P, g, planThr).findIndex(e => e.src.some(s => s.n === n.id && s.key === key));
function portPoint(n, key) { const o = lvlOf(n) === gid && rep(n); return !o || o === n ? { x: n.x + G.W, y: W.portY(n, key) } : { x: o.x + G.W, y: o.y + G.HEAD + W.groupBody(P, o) + Math.max(0, exitOf(o, n, key)) * G.ROW + G.ROW / 2 }; }
/** Sorties réunies sur la même ligne d'un groupe : elles bougent ensemble. */
function twins(n, key) { const o = !openId && view === 'plan' && rep(n); if (!o || o === n) return [{ n, key }]; const e = W.exits(P, o, planThr)[exitOf(o, n, key)]; return e ? e.src.map(s => ({ n: node(s.n), key: s.key })) : [{ n, key }]; }
/** Décale vers la droite ce qui suit x sur un niveau. */
const shift = (f, lvl, x, dx, not) => W.peers(P, f, lvl).forEach(o => { if (o !== not && o.x > x) o.x += dx; });
function buildPlan() {
  const f = file(fileId), g = group(gid); if (!g || g.file !== fileId) gid = '';
  bricks = document.createElementNS(NS, 'svg'); bricks.id = 'bricks';
  bricks.innerHTML = '<defs><pattern id="bp" width="96" height="64" patternUnits="userSpaceOnUse"><path d="M0 .5H96M0 32.5H96M24.5 0V32M72.5 32V64" stroke-width="1.5"/></pattern></defs><rect width="100%" height="100%" fill="url(#bp)"/>';
  wires = document.createElementNS(NS, 'svg'); wires.id = 'wires';
  world = h('div', { id: 'world' }, wires);
  stage = h('div', { id: 'stage' }, bricks, world);
  const v = $('#view'); v.replaceChildren(stage,
    h('div.bar', null,
      gid ? h('div.pill.ing', null, h('button', { onclick: leave, 'aria-label': 'Sortir du groupe' }, icon('back')), h('button.gn', { onclick: () => groupMenu(group(gid), true), 'aria-label': 'Options du groupe' }, h('span', null, h('small', null, W.upOf(g) ? group(W.upOf(g)).name : fname(f)), h('b', null, g.name)), icon('down')))
        : h('button.pill.ch', { onclick: chapters, 'aria-label': 'Changer de chapitre' }, h('span', null, fname(f)), icon('down')),
      h('div.grow'),
      h('div.pill', null,
        h('button', { onclick: findSheet, 'aria-label': 'Chercher un nœud' }, icon('find')),
        h('button', { id: 'bu', onclick: () => restore(undo, redo), 'aria-label': 'Annuler' }, icon('undo')),
        h('button', { id: 'br', onclick: () => restore(redo, undo), 'aria-label': 'Rétablir' }, icon('redo')))),
    h('div.pill.zoom', null,
      h('button', { onclick: fit, 'aria-label': 'Tout voir' }, icon('fit')),
      h('button', { onclick: () => { W.layout(P, fileId, gid); commit(); home(); toast('Nœuds rangés'); }, 'aria-label': 'Ranger les nœuds' }, icon('tidy'))),
    h('div', { id: 'bin', hidden: true }, icon('trash'), 'Supprimer'),
    h('button', { id: 'fab', onclick: () => { const r = stage.getBoundingClientRect(); addMenu(toWorld(r.width / 2, r.height / 2), true); }, 'aria-label': 'Ajouter un nœud' }, icon('plus')));
  gestures(); drawPlan();
}
/* Suivi : met en avant les nœuds où apparaît un personnage ou un lieu. */
let follow = null;
const followed = () => follow ? W.refNodes(P, follow) : [];
function followFrom(x) { if (openId) { openId = null; $('#editor').hidden = true; if (softT) commit(); } follow = x; const ns = followed(); view = 'plan'; paint(true); if (ns.length) goTo(ns.find(n => n.file === fileId) || ns[0]); drawFollow(); }
let followAt = null;
function drawFollow() {
  $('.fol:not(.clip)')?.remove(); if (!follow || view !== 'plan') return;
  if (!refOk(follow)) { follow = null; return; }
  const ns = followed(), i = Math.max(0, ns.findIndex(n => n.id === followAt)), go = d => { const n = ns[(i + d + ns.length) % ns.length]; followAt = n.id; goTo(n); drawPlan(); };
  $('#view').append(h('div.fol', null, h('div.pill', null, h('span', null, refDot(follow), h('b', null, refName(follow)), h('span.dim', null, ns.length ? (i + 1) + ' / ' + ns.length : 'nulle part')),
    ns.length > 1 && [h('button', { onclick: () => go(-1), 'aria-label': 'Nœud précédent' }, icon('back')), h('button', { onclick: () => go(1), 'aria-label': 'Nœud suivant' }, icon('go'))],
    h('button', { onclick: () => { follow = null; drawPlan(); }, 'aria-label': 'Arrêter le suivi' }, icon('x')))));
}
const toWorld = (sx, sy) => ({ x: (sx - cam.x) / cam.z, y: (sy - cam.y) / cam.z });
function applyCam() {
  if (!world) return;
  world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`;
  const b = Math.max(cam.z, .45); $('#bp', bricks).setAttribute('patternTransform', `translate(${cam.x} ${cam.y}) scale(${b})`);
  wires.classList.toggle('tiny', cam.z < .5);
}
function fit() {
  if (view !== 'plan' || !stage) return;
  const ns = W.peers(P, fileId, gid), r = stage.getBoundingClientRect();
  if (!ns.length) { cam = { x: 20, y: 90, z: 1 }; return applyCam(); }
  const x0 = Math.min(...ns.map(n => n.x)) - (gid ? 130 : 0), y0 = Math.min(...ns.map(n => n.y)), x1 = Math.max(...ns.map(n => n.x + G.W + 130)), y1 = Math.max(...ns.map(n => n.y + hOf(n)));
  const top = 80, z = Math.min(1, Math.max(.16, Math.min((r.width - 30) / (x1 - x0), (r.height - top - 90) / (y1 - y0))));
  cam = { z, x: (r.width - (x1 - x0) * z) / 2 - x0 * z, y: top + Math.max(0, (r.height - top - 90 - (y1 - y0) * z) / 2) - y0 * z };
  applyCam();
}
/** Vue d'arrivée : tout le chapitre s'il reste lisible, sinon son premier nœud. */
function home() {
  fit(); if (view !== 'plan' || cam.z >= .55) return;
  const ns = W.peers(P, fileId, gid), a = gid ? W.entryOf(P, group(gid)) : P.nodes.find(x => x.file === fileId && x.trig && x.trig.debut), n = (a && rep(a)) || ns[0];
  if (n) { cam.z = .8; cam.x = (gid ? 124 : 24) - n.x * .8; cam.y = 96 - n.y * .8; applyCam(); }
}
function goTo(n) {
  if (n.file !== fileId || W.upOf(n) !== gid) { setLevel(W.upOf(n)); fileId = n.file; if (view === 'plan') buildPlan(); }
  if (view !== 'plan') return;
  const r = stage.getBoundingClientRect(); cam.z = Math.max(cam.z, .8);
  cam.x = r.width / 2 - (n.x + G.W / 2 + 20) * cam.z; cam.y = Math.max(90, r.height * .3) - n.y * cam.z; applyCam();
}
function drawPlan() {
  if (view !== 'plan' || !world) return;
  const bad = new Set(W.check(P).filter(e => e.lvl === 'err').map(e => e.node));
  world.querySelectorAll('.card').forEach(e => e.remove());
  planThr = W.threads(P); const ns = W.peers(P, fileId, gid), from = new Map(); if (sel) sel.forEach(id => { if (!ns.some(o => o.id === id)) sel.delete(id); });
  if (gid) P.nodes.forEach(m => { if (rep(m)) return; [...W.ports(m).map(q => q.to), ...W.noisesOf(m)].forEach(x => { const t = node(x), o = t && t.file === fileId && rep(t); if (o) from.set(o.id, [...new Set([...(from.get(o.id) || []), m])]); }); });
  const wait = new Map(); P.nodes.forEach(n => { if (!rep(n) || n.file !== fileId) (n.after || []).forEach(x => wait.set(x, [...(wait.get(x) || []), n])); });
  const fol = follow && new Set(followed().map(n => n.id));
  ns.forEach(n => {
    const ms = n.lines ? [n] : W.members(P, n), e = n.lines ? cardEl(n, bad.has(n.id)) : groupEl(n, ms, ms.some(m => bad.has(m.id))), src = from.get(n.id);
    if (src) e.append(h('div.src', { 'data-src': src[0].id }, '← ' + title(src[0]) + (src.length > 1 ? ' +' + (src.length - 1) : '')));
    if (n.lines && wait.has(n.id)) e.append(h('div.src.dst', { 'data-src': wait.get(n.id)[0].id }, 'déclenche ' + wait.get(n.id).map(short).join(', ')));
    if (sel && sel.has(n.id)) e.classList.add('sel'); if (clip && clip.cut && clip.ids.includes(n.id)) e.classList.add('cut');
    if (fol && !ms.some(m => fol.has(m.id))) e.classList.add('dim'); if (follow && n.id === followAt) e.classList.add('at'); world.append(e); });
  drawFollow(); selBar(); clipBar();
  $('.empty')?.remove();
  if (!ns.length) $('#view').append(h('div.empty', null,
    h('h1', null, gid ? 'Groupe vide' : P.nodes.length ? 'Chapitre vide' : 'Commence ton histoire'),
    h('p.dim', null, 'Un nœud, c\'est un bout de scène. Relie-les pour créer les branches.'),
    isIOS && !standalone && !inClaude && h('div.tip', null, 'Installe d\'abord l\'app : bouton Partager de Safari, puis « Sur l\'écran d\'accueil ». Ce que tu écris ici, dans Safari, ne suivra pas dans l\'app installée.'),
    h('button.btn', { onclick: () => addNode({ x: 40, y: 40 }, 'next', true) }, icon('plus'), 'Créer le premier nœud'),
    !gid && h('button.btn.alt', { onclick: () => { view = 'export'; paint(true); } }, 'Importer des .wall ou une sauvegarde'),
    !P.nodes.length && h('button.btn.alt', { onclick: () => openExample() }, 'Voir l\'exemple')));
  $('#bu').disabled = !undo.length; $('#br').disabled = !redo.length;
  drawWires(); applyCam();
}
let planThr = new Set();
function cardEl(n, bad) {
  const ls = W.shownLines(n), start = n.trig && (n.trig.debut || n.trig.lieu || n.trig.si);
  return h('div.card' + (start ? '.start' : '') + (n.wall ? '.mur' : '') + (n.phone != null ? '.tele' : ''), { 'data-id': n.id, style: `left:${n.x}px;top:${n.y}px` },
    h('div.hd', null, start && (() => { const i = icon('play'); i.classList.add('play'); return i; })(), (() => { const m = n.title && /^[^.]+\.(\d+)$/.exec(n.label); return m ? h('small', null, m[1]) : null; })(), h('span', null, title(n)), bad && h('i.bad'), n.phone && h('em.pc', null, contact(n.phone)), n.phone != null && icon('phone'), n.wall && icon('wave'), n.exit !== 'next' && icon({ choix: 'fork', cond: 'cond', bulles: 'bub' }[n.exit])),
    ls.length ? h('div.pv', null, ls.slice(0, G.MAXL).map(l => { const k = W.lineRows(n, l); if (n.phone != null && l.t === 'tel') return h('div.pm' + (l.dir === 'out' ? '.out' : '') + (k > 1 ? '.long' : ''), { style: k > 1 ? `height:${k * G.LINE}px;-webkit-line-clamp:${k}` : null }, plain(l.text) || '…'); return h('div' + (k > 1 ? '.long' : ''), { style: k > 1 ? `height:${k * G.LINE}px;-webkit-line-clamp:${k}` : null }, l.who && l.t !== 'tel' ? [dot(colorOf((chr(l.who) || {}).color)), nameEl(l.who), ' : '] : null, l.t === 'say' ? inked(lineText(l), l.tags) : h('i', null, lineText(l))); }), ls.length > G.MAXL && h('div', null, h('i', null, '+ ' + (ls.length - G.MAXL) + (ls.length - G.MAXL > 1 ? ' lignes' : ' ligne')))) : null,
    W.ports(n).map(q => {
      const b = q.b, m = b && b.lines.filter(l => l.t !== 'note').length, to = q.to;
      let stub = null;
      if (!to && planThr.has(n.id)) stub = h('div.stub', null, 'fin du bruit');
      else if (!to) stub = b && n.exit === 'bulles' ? h('div.stub', null, 'revient') : h('div.stub.todo', null, 'à écrire');
      else if (to[0] === '@') stub = h('div.stub', null, { '@fin': 'Fin', '@retour': 'Retour', '@suite': 'sortie' }[to]);
      else if (to[0] === '#') stub = h('div.stub.err', null, to.slice(1));
      else if (node(to) && node(to).file === n.file && !rep(node(to))) stub = h('div.stub', null, '→ ' + title(node(to)));
      else if (node(to) && node(to).file !== n.file) stub = h('div.stub', null, fname(file(node(to).file)) + ' · ' + title(node(to)));
      const hue = b && (n.exit === 'bulles' ? b.color !== 'gris' && W.BUBBLES[b.color] : n.exit === 'choix' && b.tint && W.TINTS[b.tint]);
      return h('div.prt' + (hue ? '.hue' : ''), { 'data-port': q.key, style: hue ? '--c:' + hue : null },
        h('span', null, !b ? (n.exit === 'bulles' ? h('i', { style: 'font-style:normal;color:var(--dim)' }, 'Après les bulles' + (n.dur ? ' (' + n.dur + ' s)' : '')) : h('i', { style: 'font-style:normal;color:var(--dim)' }, 'Suite')) : n.exit === 'cond' ? (b.sinon ? 'Sinon' : 'Si ' + (b.cond || '…')) : b.text || '…'),
        m ? h('em', null, m + (m > 1 ? ' effets' : ' effet')) : null, stub, h('div.knob', { 'data-knob': q.key }));
    }), planThr.has(n.id) ? null : h('div.knob.par', { 'data-knob': '@par', 'aria-label': 'Bruits en même temps' }), n.wall && n.loop && h('div.loopc', { 'data-loop': n.id }, icon('loop'), h('span', null, loopText(n))));
}
/** Nom court, pour les repères : « 009 », ou le titre. */
const short = n => n.title || (/\.(\d+)$/.exec(n.label) || [0, title(n)])[1];
/** Carte d'un groupe : ce qu'il contient, puis une ligne par sortie. */
function groupEl(g, ms, bad) {
  const nc = ms.filter(n => n.exit === 'choix').length, first = W.entryOf(P, g), start = ms.some(n => n.trig && n.trig.debut);
  return h('div.card.grp' + (start ? '.start' : '') + (ms.length && ms.every(n => n.wall) ? '.mur' : ''), { 'data-id': g.id, style: `left:${g.x}px;top:${g.y}px` },
    h('div.hd', null, icon('box'), h('span', null, g.name), bad && h('i.bad')),
    h('div.pv', null, h('div', null, h('b', null, ms.length + (ms.length > 1 ? ' nœuds' : ' nœud') + (nc ? ' · ' + nc + ' choix' : ''))), h('div', null, h('i', null, first ? snippet(first) || title(first) : 'Vide'))),
    W.cues(P, g).map(c => { const o = h('b', null, short(node(c.n))), t = h('span', null, snippet(node(c.x)) || title(node(c.x))); if (c.key === '@loop') t.prepend('↻ '); return h('div.prt.cue.' + c.dir, { 'data-cn': c.n, 'data-ck': c.key, 'data-cx': c.x }, c.key === '@loop' ? [o, icon('stop'), t] : c.dir === 'in' ? [o, icon('go'), t] : [t, icon('go'), o]); }),
    W.exits(P, g, planThr).map((e, _, all) => {
      if (e.more) return h('div.prt', null, h('span.dim', null, '+ ' + e.more + ' autres à écrire'));
      if (!e.src.length) return h('div.prt', null, h('span.dim', null, e.wall ? 'Fin du bruit' : 'Fin'));
      const t = e.to && node(e.to), hue = e.b && e.b.tint && W.TINTS[e.b.tint];
      const stub = !e.to ? h('div.stub.todo', null, 'à écrire') : !t ? h('div.stub.err', null, e.to.slice(1)) : t.file !== fileId ? h('div.stub', null, fname(file(t.file)) + ' · ' + title(t)) : !rep(t) ? h('div.stub', null, '→ ' + title(t)) : null;
      return h('div.prt' + (hue ? '.hue' : ''), { 'data-port': e.src[0].key, 'data-n': e.src[0].n, style: hue ? '--c:' + hue : null }, h('span' + (e.label ? '' : '.dim'), null, e.label || (all.length > 1 && e.src.length === 1 ? title(node(e.src[0].n)) : 'Suite')), e.src.length > 1 ? h('em', null, e.src.length + ' fils') : null, stub, h('div.knob', { 'data-knob': e.src[0].key }));
    }), ms.some(n => n.wall) && h('div.knob.par', { 'data-knob': '@par', 'aria-label': 'Timing du groupe' }));
}
function curve(x1, y1, x2, y2) {
  const back = x2 < x1 + 20, d = back ? Math.min(220, 70 + Math.abs(y2 - y1) * .3 + (x1 - x2) * .15) : Math.max(36, Math.min(160, (x2 - x1) * .5));
  const a = [x1, y1, x1 + d, y1 + (back ? 50 : 0), x2 - d, y2 - (back ? 50 : 0), x2, y2];
  return { d: `M${a[0]} ${a[1]}C${a.slice(2).join(' ')}`, mx: (a[0] + 3 * a[2] + 3 * a[4] + a[6]) / 8, my: (a[1] + 3 * a[3] + 3 * a[5] + a[7]) / 8 };
}
/** Fil entre deux cartes. Un fil long, ou qui revient en arrière, cherche un couloir libre au lieu de passer sur les cartes. */
let blocks = [];
function route(x1, y1, x2, y2) {
  const back = x2 < x1 + 24; if (!back && x2 - x1 < W.STEP * .9) return curve(x1, y1, x2, y2);
  const l = back ? x2 - 50 : x1 + 62, rr = back ? x1 + 50 : x2 - 62, B = blocks.filter(b => b.x < rr && b.x + G.W > l), ok = y => B.every(b => y < b.y - 13 || y > b.y + b.h + 13);
  let best = null, cost = Infinity; [y1, y2, ...B.flatMap(b => [b.y - 22, b.y + b.h + 24])].forEach(y => { const c = Math.abs(y - y1) + Math.abs(y - y2); if (c < cost && ok(y)) { best = y; cost = c; } });
  const y = best == null ? y1 : best;
  if (back) return { d: `M${x1} ${y1}C${x1 + 58} ${y1} ${x1 + 58} ${y} ${x1} ${y}H${x2}C${x2 - 58} ${y} ${x2 - 58} ${y2} ${x2} ${y2}`, mx: x1 - 30, my: y };
  return { d: `M${x1} ${y1}C${x1 + 42} ${y1} ${x1 + 24} ${y} ${x1 + 66} ${y}H${x2 - 66}C${x2 - 24} ${y} ${x2 - 42} ${y2} ${x2} ${y2}`, mx: x1 + 66, my: y };
}
/** Courbe verticale, du bas d'une carte vers le haut d'un bruit. */
function vcurve(x1, y1, x2, y2) {
  const d = Math.max(30, Math.min(150, Math.abs(y2 - y1) * .5)), a = [x1, y1, x1, y1 + d, x2, y2 - d, x2, y2];
  return { d: `M${a[0]} ${a[1]}C${a.slice(2).join(' ')}`, mx: (a[0] + 3 * a[2] + 3 * a[4] + a[6]) / 8, my: (a[1] + 3 * a[3] + 3 * a[5] + a[7]) / 8 };
}
/** Rail violet : sort sous la carte, longe la gauche des bruits et entre dans chacun par son titre. */
function rail(x1, y1, t) {
  const x = t.x - 20, y2 = t.y + G.HEAD / 2, g = y1 + 24, a = 10; if (y2 < g + 2 * a || Math.abs(x1 - x) < 2 * a) return { ...vcurve(x1, y1, t.x + G.W / 2, t.y) };
  const s = x < x1 ? -1 : 1; return { d: `M${x1} ${y1}V${g - a}q0 ${a} ${s * a} ${a}H${x - s * a}q${s * a} 0 ${s * a} ${a}V${y2 - a}q0 ${a} ${a} ${a}H${t.x}`, mx: x, my: y2 - 20 };
}
/** Du bas d'une carte vers une ligne de repère, par la gauche du groupe. */
function toRow(x1, y1, x, y) { const r = rail(x1, y1, { x, y: y - G.HEAD / 2 }); if (!/^M[^C]*$/.test(r.d)) { const d = Math.max(50, Math.min(130, Math.abs(y - y1) * .4)); return { d: `M${x1} ${y1}C${x1} ${y1 + d} ${x - d} ${y} ${x} ${y}`, mx: (4 * x1 + 3 * (x - d) + x) / 8, my: (y1 + 3 * (y1 + d) + 4 * y) / 8 }; } return r; }
const parPoint = n => ({ x: n.x + G.W / 2, y: n.y + hOf(n) });
function drawWires() {
  let s = '', m = ''; blocks = W.peers(P, fileId, gid).map(o => ({ x: o.x, y: o.y, h: hOf(o) }));
  const side = (n, key, id, c) => { s += `<path class="w par" marker-end="url(#${key === '@loop' ? 'arq' : 'arp'})" d="${c.d}"/>`; m += `<g class="mid par" data-from="${n.id}" data-key="${key}" data-noise="${id}" transform="translate(${c.mx} ${c.my})"><circle class="hit" r="24"/><circle r="10"/><path d="M-4.5 0h9M0-4.5v9"/></g>`; };
  const wire = (n, key, a, t, hue) => {
    const c = route(a.x, a.y, t.x, t.y + G.HEAD / 2); s += `<path class="w" d="${c.d}"${hue ? ` style="stroke:${hue}"` : ''}/>`;
    m += `<g class="mid" data-from="${n}" data-key="${key}" transform="translate(${c.mx} ${c.my})"><circle class="hit" r="24"/><circle r="10"/><path d="M-4.5 0h9M0-4.5v9"/></g>`;
  };
  const tgt = (id, me) => { const t = W.isRef(id) && node(id), o = t && t.file === fileId && rep(t); return o && (o !== me || o.lines) ? o : null; }, twice = new Set(), rows = new Map();
  const rowY = (g, n, key, x) => { if (!rows.has(g.id)) rows.set(g.id, W.cues(P, g)); return g.y + G.HEAD + W.GBODY + Math.max(0, rows.get(g.id).findIndex(c => c.n === n && c.key === key && c.x === x)) * G.ROW + G.ROW / 2; };
  P.nodes.forEach(n => {
    const o = n.file === fileId && rep(n); if (!o) return; const a = parPoint(o), own = o === n;
    const noise = (key, id) => {
      const t = tgt(id, o), k = o.id + '>' + (t && t.id); if (!t) return; const P0 = own && key !== '@par' ? { x: n.x + G.W, y: W.portY(n, key) } : null;
      if (!t.lines) { const y = rowY(t, n.id, key, id); return side(n, key, id, P0 ? route(P0.x, P0.y, t.x, y) : toRow(a.x, a.y, t.x, y)); }
      if (!own) { if (twice.has(k)) return; twice.add(k); }
      side(n, key, id, P0 ? route(P0.x, P0.y, t.x, t.y + G.HEAD / 2) : rail(a.x, a.y, t));
    };
    if (n.wall && n.loop) {
      (n.loop.until || []).forEach(k => { const N = node(k), f = N && N.file === fileId && rep(N); if (f && !o.lines && f !== o) { const q = parPoint(f); side(N, '@loop', n.id, toRow(q.x, q.y, o.x, rowY(o, k, '@loop', n.id))); } });
      const b = own && node(n.loop.back); if (b && b !== n && rep(b) === b) { const x0 = b.x + G.W / 2, x1 = n.x + G.W / 2, y = Math.max(...W.loopBody(P, n).map(node).filter(m => m && rep(m) === m).map(m => m.y + hOf(m))) + 28; s += `<path class="w par" marker-end="url(#arp)" d="M${x1} ${n.y + hOf(n)}V${y}H${x0}V${b.y + hOf(b) + 2}"/>`; }
    }
    (n.after || []).forEach(id => { const t = tgt(id, o); if (t) side(n, '@after', id, route(t.x + G.W, t.lines ? t.y + G.HEAD / 2 : rowY(t, n.id, '@after', id), o.x, o.y + G.HEAD / 2)); });
    (n.par || []).forEach(id => noise('@par', id));
    W.ports(n).forEach(q => {
      (W.holder(n, q.key).also || []).forEach(id => noise(q.key, id));
      const t = own && tgt(q.to, o); if (t) wire(n.id, q.key, { x: n.x + G.W, y: W.portY(n, q.key) }, t, q.b && (n.exit === 'bulles' ? W.BUBBLES[q.b.color] : n.exit === 'choix' && q.b.tint && W.TINTS[q.b.tint]));
    });
  });
  W.peers(P, fileId, gid).forEach(g => { if (g.lines) return; W.exits(P, g, planThr).forEach((e, i) => { const t = e.src.length && tgt(e.to, g); if (t) wire(e.src[0].n, e.src[0].key, { x: g.x + G.W, y: g.y + G.HEAD + W.groupBody(P, g) + i * G.ROW + G.ROW / 2 }, t, e.b && e.b.tint && W.TINTS[e.b.tint]); }); });
  wires.innerHTML = '<defs><marker id="arp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8f7fe0"/></marker><marker id="arq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse"><path d="M1 1H9V9H1z" fill="#8f7fe0"/></marker></defs>' + s + m + '<path class="w drag" id="dragw" d=""/>';
}

function gestures() {
  const pts = new Map(); let mode = null, st = null, lpT = 0, tapG = null, tapT = 0;
  const overGrp = e => { const c = st.card && document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest && x.closest('.card')).find(x => x && x !== st.card); return c && c.classList.contains('grp') ? c : null; };
  const at = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const stopLP = () => { clearTimeout(lpT); lpT = 0; };
  const bin = $('#bin'), overBin = e => { const b = bin.getBoundingClientRect(); return e.clientX > b.left - 14 && e.clientX < b.right + 14 && e.clientY > b.top - 14; };
  const under = e => { const c = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('.card')).find(Boolean); return c && c.dataset.id; };
  /* iOS oublie parfois de signaler qu'un doigt s'est levé (carte supprimée dessous, menu ouvert entre-temps). Un doigt perdu
     ferait passer le suivant pour un deuxième, donc pour un zoom : on repart de zéro dès qu'on sait qu'il n'y en a qu'un. */
  const forget = () => { stopLP(); if (mode === 'move' && st && st.n) { st.n.x = st.nx; st.n.y = st.ny; bin.hidden = true; } if (mode === 'link') $('#dragw').setAttribute('d', ''); pts.clear(); mode = null; };
  let lastDown = null;
  const down = e => {
    if (e.button) return; if (e.isPrimary && pts.size) forget(); lastDown = e;
    const p = at(e); pts.set(e.pointerId, p); try { stage.setPointerCapture(e.pointerId); } catch (x) {}
    if (pts.size === 2) {
      stopLP(); if (mode === 'link') $('#dragw').setAttribute('d', ''); if (mode === 'move') { st.n.x = st.nx; st.n.y = st.ny; bin.hidden = true; drawPlan(); }
      const [a, b] = [...pts.values()]; mode = 'pinch'; st = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z, w: toWorld((a.x + b.x) / 2, (a.y + b.y) / 2) }; return;
    }
    if (pts.size > 2) return;
    const card = e.target.closest('.card'), knob = e.target.closest('[data-knob]'), hd = e.target.closest('.hd'), mid = e.target.closest('.mid');
    st = { p, cx: cam.x, cy: cam.y, moved: false, id: card && card.dataset.id, card, key: (knob && knob.dataset.knob) || (e.target.closest('.stub') && e.target.closest('.prt').dataset.port), mid, from: e.target.closest('.src'), cue: e.target.closest('.cue'), loop: e.target.closest('.loopc') };
    { const own = e.target.closest('[data-n]'); st.src = own ? own.dataset.n : st.id; }
    if (sel) { mode = 'pan'; return; }
    if (knob) mode = 'link'; else if (hd) { mode = 'move'; st.n = item(st.id); st.nx = st.n.x; st.ny = st.n.y; } else mode = 'pan';
    if (!mid && !knob && !st.key) lpT = setTimeout(() => {
      if (st.moved || (mode !== 'pan' && mode !== 'move')) return;
      mode = null; st.id ? (group(st.id) ? groupMenu(group(st.id)) : nodeMenu(node(st.id), true)) : addMenu(toWorld(p.x, p.y));
      pts.clear();      // le menu a pris la main : ce doigt ne compte plus
    }, 480);
  };
  stage.addEventListener('pointerdown', down);
  /* La liste des doigts posés que donne l'écran tactile fait foi. */
  stage.addEventListener('touchstart', e => { if (e.touches.length === 1 && pts.size > 1 && lastDown) { forget(); down(lastDown); } }, { passive: true });
  ['touchend', 'touchcancel'].forEach(t => addEventListener(t, e => { if (!stage.isConnected || e.touches.length) return; setTimeout(() => { if (pts.size) forget(); }, 60); }, { passive: true }));
  stage.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const p = at(e); pts.set(e.pointerId, p);
    if (mode === 'pinch') {
      const [a, b] = [...pts.values()]; if (!b) return;
      cam.z = Math.min(1.8, Math.max(.16, st.z * Math.hypot(a.x - b.x, a.y - b.y) / st.d));
      cam.x = (a.x + b.x) / 2 - st.w.x * cam.z; cam.y = (a.y + b.y) / 2 - st.w.y * cam.z; return applyCam();
    }
    if (!mode) return;
    const dx = p.x - st.p.x, dy = p.y - st.p.y;
    if (!st.moved && Math.hypot(dx, dy) < 8) return;
    st.moved = true; stopLP();
    if (mode === 'pan') { cam.x = st.cx + dx; cam.y = st.cy + dy; applyCam(); }
    else if (mode === 'move') { st.n.x = Math.round(st.nx + dx / cam.z); st.n.y = Math.round(st.ny + dy / cam.z); st.card.classList.add('lift'); bin.hidden = false; const o = overBin(e); bin.classList.toggle('hot', o); st.card.classList.toggle('doomed', o); st.card.style.left = st.n.x + 'px'; st.card.style.top = st.n.y + 'px'; const og = !o && overGrp(e); world.querySelectorAll('.over').forEach(c => { if (c !== og) c.classList.remove('over'); }); if (og) og.classList.add('over'); drawWires(); }
    else if (mode === 'link') {
      const n = item(st.src), w = toWorld(p.x, p.y), a = st.key === '@par' ? parPoint(n) : portPoint(n, st.key);
      $('#dragw').setAttribute('d', (st.key === '@par' ? vcurve : curve)(a.x, a.y, w.x, w.y).d);
      const o = under(e); world.querySelectorAll('.over').forEach(c => { if (c.dataset.id !== o) c.classList.remove('over'); });
      if (o) world.querySelector(`[data-id="${o}"]`).classList.add('over');
    }
  });
  const end = e => {
    if (!pts.has(e.pointerId)) return;
    const p = at(e); pts.delete(e.pointerId); stopLP();
    if (mode === 'pinch') { mode = null; const q = [...pts.values()][0]; if (q) { mode = 'pan'; st = { p: q, cx: cam.x, cy: cam.y, moved: true }; } return; }      // un doigt reste : on continue en glissant
    const m = mode, trash = m === 'move' && st.moved && e.type === 'pointerup' && overBin(e); mode = null; bin.hidden = true; bin.classList.remove('hot'); if (!m || !st) return;
    if (e.type === 'pointercancel') { if (m === 'move') { st.n.x = st.nx; st.n.y = st.ny; } return drawPlan(); }
    if (!st.moved) {
      if (sel) { if (st.id) toggleSel(st.id); return; }
      if (st.from) return goTo(node(st.from.dataset.src));
      if (st.mid && st.mid.dataset.noise) return noiseMenu(node(st.mid.dataset.from), st.mid.dataset.key, st.mid.dataset.noise);
      if (st.mid) return portMenu(node(st.mid.dataset.from), st.mid.dataset.key, true);
      if (st.key === '@par') return group(st.src) ? cueSheet(null, group(st.src)) : parMenu(node(st.src));
      if (st.loop) return loopSheet(node(st.loop.dataset.loop));
      if (st.cue) return noiseMenu(node(st.cue.dataset.cn), st.cue.dataset.ck, st.cue.dataset.cx);
      if (st.key) return portMenu(node(st.src), st.key);
      if (group(st.id)) {      // un appui : le menu ; deux appuis : on entre
        const id = st.id; clearTimeout(tapT); if (tapG === id) { tapG = null; return enter(id); }
        tapG = id; tapT = setTimeout(() => { tapG = null; if (view === 'plan' && !openId && !$('.veil') && group(id)) groupMenu(group(id)); }, 340); return;
      }
      if (st.id) return openEditor(st.id);
      return;
    }
    if (trash) { st.n.x = st.nx; st.n.y = st.ny; return st.n.lines ? dropNode(st.n) : dropGroup(st.n); }
    if (m === 'move') {
      const c = e.type === 'pointerup' && overGrp(e), g = c && group(c.dataset.id);
      if (g) { W.moveInto(P, st.n, g.id); commit(); drawPlan(); return undoToast('Rangé dans « ' + g.name + ' »'); }
      st.n.x = Math.round(st.n.x / 10) * 10; st.n.y = Math.round(st.n.y / 10) * 10; commit(); drawPlan(); }
    if (m === 'link') {
      const c = under(e), g = c && group(c), n = node(st.src), key = st.key, w = toWorld(p.x, p.y);
      drawPlan();
      if (c && c === st.id) return;
      if (group(st.src)) { const t = c && node(c); return t ? cueSheet(t, group(st.src), { mode: 'out' }) : toast('Relâche sur le nœud que ce groupe déclenche'); }
      if (g && !planThr.has(n.id) && W.members(P, g).length) return joinGroup(n, g, key);
      const o = g ? (W.entryOf(P, g) || {}).id : c;
      if (key === '@par') { if (o) linkNoise(n, '@par', o, g); else addNoise(n, '@par', { x: w.x - G.W / 2, y: w.y }); return; }
      if (o) connect(n, key, o, g);
      else kinds('Ajouter ici', k => createFrom(n, key, k, { x: w.x, y: w.y - 20 }));
    }
  };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('touchend', e => e.preventDefault(), { passive: false });   // évite que l'appui « traverse » vers l'écran ouvert
  stage.addEventListener('wheel', e => {
    e.preventDefault(); const p = at(e);
    if (e.ctrlKey || e.metaKey) { const w = toWorld(p.x, p.y); cam.z = Math.min(1.8, Math.max(.16, cam.z * Math.exp(-e.deltaY * .01))); cam.x = p.x - w.x * cam.z; cam.y = p.y - w.y * cam.z; }
    else { cam.x -= e.deltaX; cam.y -= e.deltaY; } applyCam();
  }, { passive: false });
}
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- Créer, relier ---------- */
const KINDS = [['next', 'Passage', 'Répliques, narration, actions, puis la suite', 'text'], ['tel', 'Téléphone', 'Un échange de messages avec un contact', 'phone'], ['mur', 'Derrière le mur', 'Ce qu\'on entend chez les voisins, en gris à la lecture', 'wave'], ['choix', 'Choix', 'Le joueur choisit, chaque option a sa branche', 'fork'], ['cond', 'Condition', 'La suite dépend d\'un jalon ou d\'une émotion', 'cond'], ['bulles', 'Bulles de pensée', 'Des pensées passent, certaines mènent ailleurs', 'bub']];
const kinds = (ttl, fn, extra = []) => menu(ttl, [...extra.filter(e => e && e.top), ...KINDS.map(k => ({ label: k[1], sub: k[2], icon: k[3], fn: () => fn(k[0]) })), ...extra.filter(e => !e || !e.top)]);
function setExit(n, kind) {
  if (n.exit === kind) return;
  W.holders(n).forEach(o => { (o.also || []).forEach(x => W.addTo(n, 'par', x)); delete o.also; });      // les bruits branchés sur une sortie jouent pendant le nœud
  let B = n.branches.filter(b => !b.sinon); const old = n.exit === 'next' ? n.to : (B.find(b => W.isRef(b.to)) || n.branches.find(b => W.isRef(b.to)) || {}).to || (n.exit === 'bulles' ? n.to : null);
  if (kind !== 'bulles') B.forEach(b => { if (b.to === '@suite') b.to = null; });
  if (kind === 'next') { n.to = old || null; n.branches = B.filter(b => b.text || b.cond || b.lines.length); }
  else if (kind === 'choix') { while (B.length < 2) B.push(W.newBranch()); if (!B.some(b => b.to)) B[0].to = old || null; n.branches = B; n.to = null; }
  else if (kind === 'cond') { if (!B.length) B.push(W.newBranch({ to: old || null })); n.branches = [...B, W.newBranch({ sinon: true, to: n.exit === 'bulles' ? n.to : null })]; n.to = null; }
  else { while (B.length < 2) B.push(W.newBranch()); n.branches = B; if (n.exit !== 'bulles') n.to = n.exit === 'next' ? n.to : null; if (!n.dur) n.dur = '20'; }
  if (kind === 'bulles') n.branches.forEach(b => { if (b.tint && b.color === 'gris') b.color = b.tint; });
  if (kind === 'choix' && n.exit === 'bulles') n.branches.forEach(b => { if (W.TINTS[b.color]) b.tint = b.color; });
  n.exit = kind;
}
const free = n => W.settle(P, n);
/* ---------- Téléphone ---------- */
/** Contact proposé : celui du nœud d'où l'on vient, sinon le dernier utilisé. */
const lastContact = n => (n && n.phone) || (([...P.nodes].reverse().find(m => m.phone) || {}).phone) || '';
function pickContact(cur, ok) {
  const cs = [...P.chars.map(c => ({ id: c.id, name: c.name, color: colorOf(c.color) })), ...P.contacts.filter(x => !chr(x)).map(x => ({ id: x, name: contact(x) }))];
  pick('Conversation avec', cs, cur, v => { if (!P.contacts.includes(v)) P.contacts.push(v); ok(v); }, { label: 'Nouveau personnage', fn: newChar });
}
/** Change le contact d'une conversation, et de tous ses messages. */
function setContact(n, v) { const old = n.phone; n.phone = v; W.eachLines(n, ls => ls.forEach(l => { if (l.t === 'tel' && (!l.who || l.who === old)) l.who = v; })); commit(); drawEditor(); }
function firstMsg(n) { const go = () => insert(n.lines, n.lines.length, 'tin'); n.phone ? go() : pickContact('', v => { setContact(n, v); go(); }); }
/** Transforme un passage en conversation : les répliques du contact sont reçues, celles des autres envoyées. */
function toPhone(n) { pickContact(lastContact(), v => { n.phone = v; delete n.wall; delete n.loop; W.unpar(P, n.id); n.lines.forEach(l => { if (l.t === 'say' && l.who) { l.t = 'tel'; l.dir = l.who === v ? 'in' : 'out'; l.who = v; } }); commit(); if (openId) drawEditor(); else drawPlan(); undoToast('Conversation avec ' + contact(v)); }); }
function addNode(pos, kind, first) {
  const wall = kind === 'mur', tel = kind === 'tel'; if (wall || tel) kind = 'next';
  const n = W.newNode(P, fileId, { x: Math.round(pos.x), y: Math.round(pos.y) }); inLvl(n, gid); setExit(n, kind); if (wall) n.wall = true; if (tel) n.phone = lastContact();
  if (first && !P.nodes.length) n.trig = { debut: true, lieu: '', si: '', once: true, prio: 0 };
  P.nodes.push(n); free(n); commit(); openEditor(n.id); if (tel) firstMsg(n); return n;
}
const addMenu = (w, center) => kinds('Ajouter un nœud', k => addNode({ x: w.x - (center ? G.W / 2 : 20), y: w.y - 20 }, k, true), [clip && { top: 1, label: 'Coller ' + clip.name, icon: 'paste', fn: () => paste({ x: w.x - (center ? G.W / 2 : 20), y: w.y - 20 }) }, W.peers(P, fileId, gid).length > 1 && { label: 'Créer un groupe', sub: 'Range une série de nœuds dans une seule carte', icon: 'box', fn: () => startSel() }]);
function createFrom(n, key, kind, pos, before) {
  const wall = kind === 'mur', tel = kind === 'tel'; if (wall || tel) kind = 'next';
  const old = before ? (key === 'main' ? n.to : n.branches.find(b => b.id === key).to) : null;
  const lvl = lvlOf(n), pt = portPoint(n, key), all = twins(n, key), t = old && node(old) && node(old).file === n.file && W.repOf(P, node(old), lvl);
  if (t) { const need = pt.x + G.W + 220 - t.x; if (need > 0 && t.x > pt.x - G.W) shift(n.file, lvl, t.x - 1, need); }
  const m = inLvl(W.newNode(P, n.file, { x: Math.round(pos ? pos.x : pt.x + 110), y: Math.round(pos ? pos.y : pt.y - G.HEAD / 2) }), lvl);
  m.to = old; setExit(m, kind); if (wall) m.wall = true; if (tel) m.phone = lastContact(n);
  if (old && kind === 'cond') m.branches[m.branches.length - 1].to = old;
  P.nodes.splice(P.nodes.indexOf(n) + 1, 0, m); all.forEach(q => W.setPort(q.n, q.key, m.id)); free(m); commit(); openEditor(m.id); if (tel) firstMsg(m); return m;
}
/** Relie une sortie. Deux suites ne peuvent pas coexister, mais un bruit joue en même temps que l'autre. */
function connect(n, key, id, g) {
  const starts = g ? wallStarts(g) : [];
  const all = twins(n, key); if (all.length > 1) { const w = node(id).wall; all.forEach(q => w ? W.addTo(W.holder(q.n, q.key), 'also', id) : W.setPort(q.n, q.key, id)); commit(); return undoToast(w ? 'Bruit ajouté' : all.length + ' fils déplacés'); }
  const o = W.holder(n, key), t = node(id), cur = W.isRef(o.to) && node(o.to), more = () => starts.forEach(x => { if (x !== o.to) W.addTo(o, 'also', x); });
  if (!cur || cur === t) { W.setPort(n, key, id); more(); commit(); return; }
  if (t.wall) { W.addTo(o, 'also', id); more(); commit(); toast('Joue en même temps que la suite'); return; }
  if (cur.wall) { W.addTo(o, 'also', cur.id); W.dropFrom(o, 'also', id); o.to = id; commit(); toast('Le bruit joue maintenant en même temps'); return; }
  /* Deux passages normaux : une seule suite est possible, donc on demande au lieu de défaire l'autre lien. */
  const cg = !openId && rep(cur) && !rep(cur).lines ? rep(cur) : null, nm = (x, gr) => '«\u00a0' + (gr ? gr.name : title(x)) + '\u00a0»', A = nm(cur, cg), B = nm(t, g), thr = W.threads(P).has(n.id);
  const same = cg && cg === g, done = m => { commit(); if (view === 'plan' && !openId) drawPlan(); if (openId) drawEditor(); if (m) undoToast(m); };
  const behind = (x, gr, main) => { toWall(x, gr); const xs = gr ? wallStarts(gr) : [x.id]; o.to = main; W.dropFrom(o, 'also', main); xs.forEach(k => { if (k !== main) W.addTo(o, 'also', k); }); done(gr ? 'Le groupe joue en même temps' : 'Joue en même temps'); };
  menu(title(n) + ' mène déjà à ' + A, [
    !same && { label: B + ' joue en même temps', sub: 'Passe derrière le mur, pendant que ' + A + ' continue l\'histoire', icon: 'wave', fn: () => behind(t, g, cur.id) },
    !same && { label: A + ' joue en même temps', sub: 'Passe derrière le mur, pendant que ' + B + ' continue l\'histoire', icon: 'wave', fn: () => behind(cur, cg, t.id) },
    !thr && { label: 'Le joueur choisit entre les deux', sub: 'Tu écris ensuite le texte de chaque option', icon: 'fork', fn: () => {
      if (n.exit === 'next') { setExit(n, 'choix'); const b = n.branches.filter(x => !x.to)[0] || (n.branches.push(W.newBranch()), n.branches[n.branches.length - 1]); b.to = id; commit(); openEditor(n.id); }
      else { const m = createFrom(n, key, 'choix', null, true); m.branches[1].to = id; commit(); drawEditor(); } } },
    { label: 'Remplacer le lien', sub: 'Ne mène plus à ' + A, icon: 'link', fn: () => { W.setPort(n, key, id); done('Lien remplacé'); } }]);
}
/** Débuts des bruits d'un groupe entièrement derrière le mur : ils se lancent tous ensemble. */
function wallStarts(g) {
  const ms = W.members(P, g); if (!ms.length || !ms.every(m => m.wall)) return [];
  const inn = new Set(ms.flatMap(m => [...W.ports(m).map(q => q.to), ...W.noisesOf(m)].filter(x => x !== m.id))), a = ms.filter(m => !inn.has(m.id)); return (a.length ? a : [W.entryOf(P, g)]).map(m => m.id);
}
/** Passe derrière le mur un groupe entier, ou un nœud et la suite qui ne dépend que de lui. */
function toWall(x, g) {
  if (g) return W.members(P, g).forEach(m => { m.wall = true; });
  for (let i = 0; x && !x.wall && i < 300; i++) { x.wall = true; const y = x.exit === 'next' && node(x.to); x = y && P.nodes.filter(m => W.ports(m).some(q => q.to === y.id) || W.noisesOf(m).includes(y.id)).length === 1 ? y : null; }
}
function undoToast(msg) { const mark = last; toast(msg, 'Annuler', () => { if (last === mark) restore(undo, redo); else toast('Trop tard : utilise la flèche Annuler'); }); }
const noiseList = (n, key) => key === '@after' ? [n, 'after'] : key === '@par' ? [n, 'par'] : [W.holder(n, key), 'also'];
function linkNoise(n, key, id, g) {
  const t = node(id); if (!t || t === n) return;
  const go = () => { const st = g ? wallStarts(g) : []; (st.length ? st : [id]).forEach(x => W.addTo(...noiseList(n, key), x)); commit(); if (openId) drawEditor(); };
  if (g ? wallStarts(g).length : t.wall) return go();
  sure(g ? 'Passer ce groupe derrière le mur ?' : 'Passer ce nœud derrière le mur ?', '« ' + (g ? g.name : title(t)) + (g ? ' » contient des passages normaux.' : ' » est un passage normal.') + ' Seul un nœud « Derrière le mur » peut jouer en même temps qu\'un autre.', 'Passer derrière le mur', () => { toWall(t, g); go(); }, true);
}
/* ---------- Relier un nœud à un moment d'un groupe ---------- */
/** Pose un repère : le nœud déclenche ce bruit ('in'), ou l'attend ('out'). `edit` : repère à déplacer. */
function setCue(n, x, mode, edit) {
  if (edit) W.dropFrom(...noiseList(n, edit.key), edit.id);
  W.dropFrom(n, mode === 'in' ? 'after' : 'par', x); if (mode === 'out') W.holders(n).forEach(o => W.dropFrom(o, 'also', x));
  W.addTo(n, mode === 'in' ? 'par' : 'after', x); commit(); if (openId) drawEditor(); undoToast(mode === 'in' ? short(n) + ' déclenche ce bruit' : 'Ce bruit déclenche ' + short(n));
}
function joinGroup(n, g, key) {
  const ms = W.members(P, g), wall = ms.filter(m => m.wall).length;
  if (key !== '@par') return cueSheet(n, g, { key, flow: wall < ms.length });
  if (wall) return cueSheet(n, g);
  sure('Passer ce groupe derrière le mur ?', '« ' + g.name + ' » contient des passages normaux. Seuls des nœuds « Derrière le mur » peuvent jouer en même temps que le récit.', 'Passer derrière le mur', () => { toWall(null, g); commit(); drawPlan(); cueSheet(n, g); }, true);
}
/** Le groupe phrase par phrase, avec les nœuds du récit en face. Sans nœud : simple vue du timing. */
function cueSheet(n, g, { mode = 'in', key = '@par', edit, flow } = {}) {
  const ms = W.inOrder(W.members(P, g)), list = flow || !ms.some(m => m.wall) ? ms : ms.filter(m => m.wall), cs = W.cues(P, g), nm = n && short(n), box = h('div'), starts = wallStarts(g);
  const phrase = m => snippet(m) || title(m), tag = c => h('button.tag.' + c.dir + (n && c.n === n.id ? '.me' : ''), { onclick: () => { s.close(); noiseMenu(node(c.n), c.key, c.x); } }, h('b', null, c.dir === 'in' ? short(node(c.n)) + ' déclenche' : 'déclenche ' + short(node(c.n))), snippet(node(c.n)) && h('span', null, snippet(node(c.n))));
  const take = m => {
    s.close(); if (!n) return openEditor(m.id);
    if (mode === 'stop') { const L = list.find(x => x.loop && W.loopBody(P, x).includes(m.id)) || m; L.loop = L.loop || {}; W.addTo(L.loop, 'until', n.id); commit(); undoToast('La boucle s\'arrête à ' + nm); return; }
    if (!flow) return setCue(n, m.id, mode, edit);
    if (mode === 'in') return connect(n, key, m.id, m === W.entryOf(P, g) ? g : null);
    const ps = W.ports(m), q = ps.find(q => !q.to) || ps.find(q => q.to === '@fin') || ps[0]; q.to && q.to[0] !== '@' ? connect(m, q.key, n.id) : (W.setPort(m, q.key, n.id), commit()); 
  };
  const draw = () => {
    const cur = n && key !== '@main' && !flow ? new Set(mode === 'stop' ? list.filter(m => m.loop && (m.loop.until || []).includes(n.id)).flatMap(m => W.loopBody(P, m)) : mode === 'in' ? W.noisesOf(n) : n.after || []) : new Set(), first = n && !flow && mode === 'in' && !edit;
    const main = first && key !== '@par' && !W.isRef(W.holder(n, key).to);
    box.replaceChildren(...[
      n && h('div.seg', null, [['in', flow ? 'Mène à' : 'Déclenche'], ['out', flow ? 'Vient de' : 'Est déclenché par'], !flow && !edit && ['stop', 'Arrête']].filter(Boolean).map(([k, t]) => h('button' + (mode === k ? '.on' : ''), { 'aria-pressed': String(mode === k), onclick: () => { mode = k; draw(); } }, t))),
      h('p.dim', { style: 'margin:0 2px 10px;font-size:15px' }, !n ? 'Touche une phrase pour l\'ouvrir, ou une étiquette pour changer son moment.' : flow ? (mode === 'in' ? nm + ' mène au passage que tu touches.' : 'Le passage que tu touches mène à ' + nm + '.') : mode === 'stop' ? 'La phrase que tu touches se répète jusqu\'à ' + nm + '.' : mode === 'in' ? 'La phrase que tu touches commence avec ' + nm + '.' : nm + ' commence juste après la phrase que tu touches.'),
      main && h('button.it', { onclick: () => { s.close(); connect(n, key, starts[0] || list[0].id, g); } }, icon('go'), h('span', null, 'Continuer l\'histoire dans ce groupe', h('small', null, 'Le groupe devient la suite de ' + nm))),
      first && starts.length > 1 && h('button.it', { onclick: () => { s.close(); starts.forEach(x => W.addTo(n, 'par', x)); commit(); undoToast('Tout le groupe est lancé'); } }, icon('wave'), h('span', null, 'Tout lancer en même temps', h('small', null, starts.length + ' bruits commencent avec ' + nm))),
      h('div.time', null, list.map((m, i) => { const mine = cs.filter(c => c.x === m.id && c.key !== '@loop'); return h('div.ph' + (starts.length > 1 && starts.includes(m.id) && i ? '.new' : ''), null, mine.filter(c => c.dir === 'in').map(tag), h('button.tx' + (cur.has(m.id) ? '.on' : ''), { onclick: () => take(m) }, h('small', null, short(m)), h('span', null, phrase(m))), m.loop && m.wall && h('button.tag.lp', { onclick: () => { s.close(); loopSheet(m); } }, icon('loop'), h('b', null, loopText(m)), (m.loop.until || []).length === 1 && node(m.loop.until[0]) && h('span', null, snippet(node(m.loop.until[0])))), mine.filter(c => c.dir === 'out').map(tag)); }))].filter(Boolean));
  };
  const s = sheet(n ? nm + ' et «\u00a0' + g.name + '\u00a0»' : 'Timing de «\u00a0' + g.name + '\u00a0»', box); draw();
}
/* ---------- Boucles ---------- */
/** Le bruit suivant est-il lié à un nœud du récit ? La boucle s'arrête alors d'elle-même. */
const nextCue = m => { const t = node(m.to); return t && t.wall ? P.nodes.find(k => !k.wall && (W.noisesOf(k).includes(t.id) || (k.after || []).includes(t.id))) : null; };
function loopText(m) {
  const u = ((m.loop || {}).until || []).map(node).filter(Boolean), b = node(m.loop.back), c = nextCue(m);
  return (b && b !== m ? 'reprend à ' + short(b) + ', ' : 'se répète ') + 'jusqu\'à ' + (u.length ? u.map(short).join(' ou ') : c ? short(node(m.to)) : 'la fin');
}
function loopSheet(m) {
  const box = h('div'), s = sheet('Boucle', box), save = () => { commit(); draw(); if (openId) drawEditor(); }; if (!m.loop) { m.loop = {}; commit(); if (openId) drawEditor(); }
  const before = []; for (let c = m, i = 0; i < 40; i++) { const b = P.nodes.find(k => k.wall && k !== c && k !== m && !before.includes(k) && W.ports(k).some(q => q.to === c.id)); if (!b) break; before.push(b); c = b; }
  const draw = () => {
    const body = W.loopBody(P, m).map(node), u = (m.loop.until || []).map(node).filter(Boolean), c = nextCue(m), t = node(m.to);
    const opt = (on, ic, l, sub, fn) => h('button.it' + (on ? '.sel' : ''), { 'aria-pressed': String(on), onclick: fn }, icon(ic), h('span', null, l, sub && h('small', null, sub)), on && icon('check'));
    box.replaceChildren(
      h('div.time', { style: 'margin-bottom:14px' }, body.map(b => h('div.ph', null, h('div.tx', null, h('small', null, short(b)), h('span', null, snippet(b) || title(b))))), h('div.tag.lp', null, icon('loop'), h('b', null, loopText(m)))),
      ...(before.length ? [h('h2', null, 'Reprend à'), h('div.chips', null, [m, ...before].slice(0, 20).map(b => h('button.chip.sm' + ((m.loop.back || m.id) === b.id ? '.on' : ''), { onclick: () => { if (b === m) delete m.loop.back; else m.loop.back = b.id; save(); } }, h('span', { style: 'max-width:210px' }, b === m ? 'Cette phrase seulement' : short(b) + ' · ' + (snippet(b) || title(b))))))] : []),
      h('h2', null, 'Jusqu\'à'),
      opt(!u.length, c ? 'wave' : 'stop', c ? 'La phrase suivante' : 'La fin de la scène', c ? '«\u00a0' + (snippet(t) || title(t)) + '\u00a0», liée à ' + short(c) : null, () => { delete m.loop.until; save(); }),
      ...u.map(n => opt(true, 'text', title(n), snippet(n), () => { W.dropFrom(m.loop, 'until', n.id); save(); })),
      h('button.it', { onclick: () => pickNode('La boucle s\'arrête quand arrive…', n => { W.addTo(m.loop, 'until', n.id); save(); }, m.id) }, icon('plus'), h('span', null, u.length ? 'Ou un autre nœud' : 'Un nœud', h('small', null, 'Un dialogue, un choix, un autre bruit, dans le groupe ou en dehors'))),
      h('button.btn', { style: 'margin-top:14px', onclick: () => s.close() }, 'Terminé'),
      h('button.btn.alt', { style: 'margin-top:8px', onclick: () => { delete m.loop; s.close(); commit(); if (openId) drawEditor(); undoToast('Boucle retirée'); } }, 'Ne plus boucler'));
  };
  draw();
}
/** Boucle tout un groupe : sa dernière phrase reprend à la première. */
function loopGroup(g) {
  const a = node(wallStarts(g)[0]), ids = new Set(W.members(P, g).map(m => m.id)); let c = a; for (let i = 0; i < 400 && node(c.to) && ids.has(c.to) && c.to !== a.id; i++) c = node(c.to);
  if (!c.loop) { c.loop = {}; if (c !== a) c.loop.back = a.id; commit(); } loopSheet(c);
}
/** Nouveau bruit joué pendant le nœud ('@par'), ou en même temps que sa suite. `before` : inséré devant un bruit existant. */
function addNoise(n, key, pos, before) {
  const b = before && node(before), c = !b && key !== '@par' && node(W.holder(n, key).to), lvl = b ? b.g || '' : lvlOf(n), m = inLvl(W.newNode(P, n.file, { wall: true }), lvl);
  const C = c && W.repOf(P, c, lvl), S = C || W.repOf(P, n, lvl) || n, at = pos || (b ? { x: b.x, y: b.y } : { x: S.x, y: S.y + hOf(S) + 56 }); m.x = Math.round(at.x); m.y = Math.round(at.y);
  const [o, k] = noiseList(n, key);
  if (b) { for (let x = b, i = 0; x && planThr.has(x.id) && i < 200; i++) { x.x += G.W + 110; x = node(x.to); } m.to = b.id; o[k] = o[k].map(x => x === b.id ? m.id : x); } else W.addTo(o, k, m.id);
  const l = W.newLine('say', { who: '', expr: '', text: '' }); m.lines.push(l);      // le curseur est déjà dans la phrase
  P.nodes.splice(P.nodes.indexOf(n) + 1, 0, m); free(m); commit(); openEditor(m.id); drawEditor(true, l.id); return m;
}
function noiseMenu(n, key, id) {
  if (key === '@loop') return loopSheet(node(id));
  const g = !openId && view === 'plan' && node(id) && rep(node(id)), box = g && !g.lines ? g : null, [o, k] = noiseList(n, key), ids = box ? (o[k] || []).filter(x => node(x) && rep(node(x)) === box) : [id];      // vers un groupe, le fil vaut pour tous ses bruits
  const wait = key === '@after', gr = group(node(id).g), nm = short(n), ph = '«\u00a0' + (snippet(node(id)) || title(node(id))) + '\u00a0»';
  menu(wait ? ph + ' déclenche ' + nm : nm + ' déclenche ' + ph, [
    (box || (gr && gr.id !== n.g)) && { label: 'Changer le moment', sub: 'Choisir une autre phrase du groupe', icon: 'link', fn: () => cueSheet(n, box || gr, { mode: wait ? 'out' : 'in', edit: { key, id } }) },
    box && { label: 'Entrer dans le groupe', icon: 'box', fn: () => enter(box.id) },
    { label: 'Ouvrir « ' + nameOf(id) + ' »', icon: 'pen', fn: () => openEditor(id) },
    wait && !openId && { label: 'Ouvrir « ' + nameOf(n.id) + ' »', icon: 'pen', fn: () => openEditor(n.id) },
    !wait && { label: 'Insérer un bruit avant', icon: 'wave', fn: () => addNoise(n, key, null, id) },
    { label: 'Détacher', sub: 'Retire seulement ce lien', icon: 'cut', fn: () => { W.dropFrom(...noiseList(n, key), id); commit(); undoToast('Lien détaché'); if (openId) drawEditor(); } },
    ids.length > 1 && { label: 'Détacher tout le groupe', sub: 'Les ' + ids.length + ' liens entre ' + nm + ' et « ' + box.name + ' »', icon: 'cut', fn: () => { ids.forEach(x => W.dropFrom(...noiseList(n, key), x)); commit(); undoToast('Groupe détaché'); } }]);
}
function parMenu(n) {
  menu('Pendant ce nœud', [
    { label: 'Nouveau bruit en même temps', sub: 'Ajoutes-en autant que tu veux, ils jouent ensemble', icon: 'wave', fn: () => addNoise(n, '@par') },
    { label: 'Relier à un bruit existant', icon: 'link', fn: () => pickNode('Quel bruit ?', m => linkNoise(n, '@par', m.id), n.id) },
    P.nodes.some(m => m.wall && m !== n) && { label: 'Attendre un bruit', sub: 'Ce nœud commence quand le bruit est passé', icon: 'link', fn: () => pickNode('Attendre quel bruit ?', m => { if (!m.wall) return toast('Choisis un nœud « Derrière le mur »'); setCue(n, m.id, 'out'); }, n.id) },
    ...(n.par || []).map(id => ({ label: nameOf(id), sub: 'Déclenché par ce nœud', icon: 'go', fn: () => noiseMenu(n, '@par', id) })),
    ...(n.after || []).map(id => ({ label: nameOf(id), sub: 'Attendu par ce nœud', icon: 'go', fn: () => noiseMenu(n, '@after', id) }))]);
}
/** Bruits branchés sur une sortie ou un nœud, dans l'écriture. */
const noiseChips = (n, key) => { const [o, k] = noiseList(n, key); return (o[k] || []).map(id => h('button.chip.sm.wv', { onclick: () => noiseMenu(n, key, id) }, icon('wave'), h('span', { style: 'max-width:230px' }, nameOf(id)))); };
function portMenu(n, key, wire) {
  const q = W.ports(n).find(x => x.key === key); if (!q) return;
  const to = q.to, linked = to && to[0] !== '@' && to[0] !== '#', bub = n.exit === 'bulles' && q.b;
  const all = twins(n, key), set = v => () => { all.forEach(q => W.setPort(q.n, q.key, v)); commit(); if (openId) drawEditor(); };
  const put = canPasteOn(n) && { top: 1, label: (linked ? 'Insérer ' : 'Coller ') + clip.name, sub: clip.cut ? 'Son ancien emplacement se recolle' : null, icon: 'paste', fn: () => pasteOn(n, key) };
  const ttl = all.length > 1 ? 'Suite de ' + all.length + ' fils' : q.b ? '« ' + (q.b.text || q.b.cond || 'Sinon') + ' »' : 'La suite';
  if (linked) return menu(ttl, [
    { label: 'Ouvrir « ' + nameOf(to) + ' »', icon: 'pen', fn: () => openEditor(to) }, put,
    ...KINDS.map(k => ({ label: 'Insérer : ' + k[1].toLowerCase(), icon: k[3], fn: () => createFrom(n, key, k[0], null, true) })),
    { label: 'Ajouter un bruit en même temps', sub: 'Joue en parallèle de cette suite', icon: 'wave', fn: () => addNoise(n, key) },
    { label: 'Relier aussi à un autre nœud', sub: 'Sans défaire ce lien', icon: 'plus', fn: () => pickNode('Relier aussi à', m => { connect(n, key, m.id); if (openId && !$('.veil')) drawEditor(); }, n.id) },
    { label: 'Relier ailleurs', sub: 'Remplace ce lien', icon: 'link', fn: () => pickNode('Relier à', m => set(m.id)()) },
    { label: 'Couper le lien', icon: 'cut', fn: set(null) }]);
  kinds(ttl, k => createFrom(n, key, k), [put,
    { label: 'Relier à un nœud existant', icon: 'link', fn: () => pickNode('Relier à', m => { connect(n, key, m.id); if (openId) drawEditor(); }) },
    bub && { label: 'La bulle revient', sub: 'Ses effets s\'appliquent, puis les bulles reprennent', icon: 'loop', fn: set(null) },
    bub && { label: 'Termine les bulles', sub: 'L\'histoire continue après les bulles', icon: 'go', fn: set('@suite') },
    { label: 'Fin de la scène', sub: 'Rend la main au jeu', icon: 'stop', fn: set('@fin') },
    { label: 'Retour', sub: 'Si ce nœud a été appelé par un autre', icon: 'back', fn: set('@retour') },
    to && !bub && { label: 'Laisser à écrire', icon: 'x', fn: set(null) }]);
}

/* ---------- Groupes ---------- */
function groupMenu(g, inside) {
  const out = W.upOf(g), n = W.members(P, g).length, first = W.entryOf(P, g);
  menu(g.name, [
    !inside && { label: 'Entrer dans le groupe', sub: 'Ou touche la carte deux fois', icon: 'box', fn: () => enter(g.id) },
    wallStarts(g).length === 1 && { label: 'Boucler le groupe', sub: 'Toute la séquence se répète jusqu\'à un événement', icon: 'loop', fn: () => loopGroup(g) },
    W.members(P, g).some(m => m.wall) && { label: 'Voir le timing', sub: 'Les phrases, et les nœuds du récit en face', icon: 'wave', fn: () => cueSheet(null, g) },
    first && { label: 'Lire à partir d\'ici', icon: 'play', fn: () => startPlay(first.id) },
    { label: 'Renommer', icon: 'pen', fn: () => ask('Nom du groupe', g.name, v => { g.name = v; commit(); if (gid) buildPlan(); else drawPlan(); }) },
    ...(inside ? [] : clipMenu([g.id])),
    !inside && { label: 'Grouper avec d\'autres', icon: 'plus', fn: () => startSel(g.id) },
    !inside && out && { label: 'Sortir de « ' + group(out).name + ' »', icon: 'back', fn: () => { W.moveOut(P, g); commit(); undoToast('Groupe sorti'); } },
    { label: 'Dégrouper', sub: 'Les nœuds reviennent ' + (out ? 'dans « ' + group(out).name + ' »' : 'dans le chapitre'), icon: 'cut', fn: () => { if (gid === g.id) setLevel(out); const at = { x: g.x, y: g.y }; W.dissolve(P, g); commit(); buildPlan(); if (inside) { cam.x = 24 - at.x * cam.z; cam.y = 96 - at.y * cam.z; applyCam(); } undoToast('Groupe défait'); } },
    { label: 'Supprimer le groupe', sub: 'Avec ses ' + n + ' nœuds', icon: 'trash', danger: true, fn: () => dropGroup(g) }]);
}
function dropGroup(g) {
  const ids = W.members(P, g).map(n => n.id); drawPlan();
  sure('Supprimer « ' + g.name + ' » ?', ids.length + (ids.length > 1 ? ' nœuds seront supprimés' : ' nœud sera supprimé') + ' avec lui. Pour garder les nœuds, choisis plutôt « Dégrouper ».', 'Supprimer', () => { if (gid === g.id || (gid && W.isIn(P, group(gid), g.id))) setLevel(W.upOf(g)); W.removeNodes(P, ids); commit(); buildPlan(); undoToast('Groupe supprimé'); });
}
/* Sélection : le premier, puis le dernier ; ce qui les relie est pris aussi. */
function startSel(id) { sel = new Set(id ? [id] : []); drawPlan(); }
function reach(id, back) {
  const it = W.level(P, fileId, gid).items, next = new Map(it.map(i => [i.id, []])), S = new Set([id]), Q = [id];
  it.forEach(i => [...W.ports(i).map(q => q.to), ...W.noisesOf(i)].forEach(x => { if (next.has(x)) back ? next.get(x).push(i.id) : next.get(i.id).push(x); }));
  while (Q.length) (next.get(Q.shift()) || []).forEach(x => { if (!S.has(x)) { S.add(x); Q.push(x); } }); return S;
}
function toggleSel(id) {
  const a = sel.size === 1 && [...sel][0];
  if (a && a !== id) { const f = reach(a), [x, y] = f.has(id) ? [f, reach(id, true)] : [reach(id), reach(a, true)]; sel.add(id); if (x.has(f.has(id) ? id : a)) x.forEach(k => { if (y.has(k)) sel.add(k); }); }
  else if (sel.has(id)) sel.delete(id); else sel.add(id);
  drawPlan();
}
function selBar() {
  $('.selbar')?.remove(); $('#view').classList.toggle('selecting', !!sel); if (!sel) return; const n = sel.size;
  $('#view').append(h('div.selbar', null,
    h('div', null, h('b', null, n ? n + (n > 1 ? ' choisis' : ' choisi') : 'Créer un groupe'), h('button', { onclick: () => { sel = null; drawPlan(); }, 'aria-label': 'Annuler la sélection' }, icon('x'))),
    h('p.dim', null, !n ? 'Touche le premier nœud de la série.' : n === 1 ? 'Touche maintenant le dernier : tout ce qui les relie sera pris.' : 'Touche un nœud pour l\'ajouter ou l\'enlever. Les bruits branchés suivent.'),
    n > 0 && h('div', null, h('button.btn.alt', { onclick: () => { [...sel].forEach(id => reach(id).forEach(x => sel.add(x))); drawPlan(); } }, 'Toute la suite'), h('button.btn.alt.ic', { onclick: () => take([...sel], true), 'aria-label': 'Couper' }, icon('cut')), h('button.btn.alt.ic', { onclick: () => take([...sel], false), 'aria-label': 'Copier' }, icon('copy'))),
    n > 1 && h('div', null, h('button.btn', { onclick: () => ask('Nom du groupe', '', closeGroup, { ph: 'La dispute', btn: 'Grouper' }) }, icon('box'), 'Grouper'))));
}
/* Couper, copier, coller. Rien ne bouge avant « Coller » : couper ne fait que marquer. */
function take(ids, cut) {
  const os = W.withNoises(P, fileId, gid, ids); if (!os.length) return; const one = item(ids[0]);
  clip = { cut, ids: os.map(o => o.id), data: cut ? null : W.copyOf(P, os), name: ids.length > 1 ? ids.length + ' éléments' : '« ' + (one.lines ? one.title || snippet(one) || title(one) : one.name) + ' »' };
  sel = null; drawPlan();
}
const cutItems = () => clip && clip.cut ? clip.ids.map(item).filter(Boolean) : [];
function clipBar() {
  $('.clip')?.remove(); if (clip && clip.cut && !cutItems().length) clip = null; if (!clip || sel || view !== 'plan') return;
  $('#view').append(h('div.fol.clip' + (follow ? '.low' : ''), null, h('div.pill', null, h('span', null, icon(clip.cut ? 'cut' : 'copy'), h('b', null, clip.name)),
    h('button.go', { onclick: () => { const r = stage.getBoundingClientRect(), w = toWorld(r.width / 2, r.height / 2); paste({ x: w.x - G.W / 2, y: w.y - 40 }); } }, 'Coller ici'),
    h('button', { onclick: () => { clip = null; drawPlan(); }, 'aria-label': 'Abandonner' }, icon('x')))));
}
const pasted = os => { const cut = clip.cut; if (cut) clip = null; commit(); drawPlan(); const o = os[0], r = stage.getBoundingClientRect(), x = o.x * cam.z + cam.x, y = o.y * cam.z + cam.y; if (x < 0 || y < 60 || x > r.width - 120 || y > r.height - 120) goTo(o); undoToast(cut ? 'Déplacé' : 'Collé'); };
/** Colle dans le vide : un nœud coupé change de place et garde ses liens. */
function paste(at) {
  if (!clip) return; let os = cutItems();
  if (!clip.cut) os = W.pasteCopy(P, clip.data, fileId, gid, at.x, at.y); else if (!W.moveTo(P, os, fileId, gid, at.x, at.y)) return toast('Un groupe ne peut pas aller dans lui-même');
  pasted(os);
}
/** Peut-on coller sur ce fil ? Il faut une seule suite, et que le fil ne parte pas de ce qui est coupé. */
const canPasteOn = n => { if (!clip || openId || view !== 'plan') return false; if (!clip.cut) return true; const os = cutItems(), ns = W.contents(P, os).nodes; return os.length > 0 && !ns.includes(n) && W.outsOf(ns).length < 2 && !W.contents(P, os).groups.some(g => g.id === gid); };
/** Colle sur un fil : l'ancien endroit se recolle, le nœud s'insère dans le nouveau. */
function pasteOn(n, key) {
  const all = twins(n, key), pt = portPoint(n, key); let os = cutItems(), ns;
  if (clip.cut) { ns = W.contents(P, os).nodes; W.unhook(P, ns); W.moveTo(P, os, fileId, gid, 1e6, 0); } else { os = W.pasteCopy(P, clip.data, fileId, gid, 1e6, 0); ns = W.contents(P, os).nodes; }
  const old = W.holder(n, key).to, t = node(old), T = t && t.file === fileId && rep(t), first = W.entryOf(P, ns), wide = Math.max(...os.map(o => o.x)) - Math.min(...os.map(o => o.x)) + G.W;
  if (old) W.hookEnds(P, ns, old); all.forEach(q => W.setPort(q.n, q.key, first.id));
  if (T && T.x > pt.x - G.W) { const need = pt.x + wide + 220 - T.x; if (need > 0) W.peers(P, fileId, gid).forEach(o => { if (!os.includes(o) && o.x > T.x - 1) o.x += need; }); }
  W.moveTo(P, os, fileId, gid, pt.x + 110, pt.y - G.HEAD / 2); pasted(os);
}
const clipMenu = ids => [{ label: 'Couper', sub: 'Pour le coller ailleurs, dans un groupe ou hors d\'un groupe', icon: 'cut', fn: () => take(ids, true) }, { label: 'Copier', icon: 'copy', fn: () => take(ids, false) }];
function closeGroup(name) {
  const g = W.makeGroup(P, fileId, gid, [...sel], name); sel = null; if (!g) return drawPlan();
  commit(); drawPlan(); goTo(g); undoToast('Groupe créé');
}

/* ---------- Chapitres ---------- */
function chapters() {
  menu(P.name, [
    { label: 'Changer de projet', sub: idx.list.length > 1 ? idx.list.length + ' projets' : 'Nouveau projet, exemple…', icon: 'list', fn: projects },
    ...P.files.map(f => ({ label: fname(f), sub: f.path + ' · ' + P.nodes.filter(n => n.file === f.id).length + ' nœuds', icon: f.id === fileId ? 'go' : 'text', fn: () => { fileId = f.id; buildPlan(); home(); } })),
    { label: 'Nouveau chapitre', icon: 'plus', fn: () => ask('Nouveau chapitre', '', v => {
      const parts = v.split('/').map(x => x.trim()).filter(x => W.slug(x)); if (!parts.length) return;
      const path = 'story/' + parts.map(W.slug).join('/').replace(/^story\//, '') + '.wall'; if (P.files.some(f => f.path === path)) return toast('Ce chapitre existe déjà');
      const f = { id: W.uid(), path, name: parts[parts.length - 1].replace(/^./, c => c.toUpperCase()), header: '' }; P.files.push(f); fileId = f.id; commit(); buildPlan(); home();
    }, { ph: 'Le bar', hint: 'Ses nœuds s\'appelleront le_bar.001, le_bar.002… Pour le ranger dans un dossier : « acte_1/le_bar ».' }) },
    { label: 'Nom et fichier de « ' + fname(file(fileId)) + ' »', icon: 'pen', fn: chapterForm },
    P.nodes.some(n => n.file === fileId) && { label: 'Renuméroter les nœuds', sub: 'Dans l\'ordre de lecture : ' + W.filePrefix(file(fileId)) + '.001, .002…', icon: 'list', fn: () => sure('Renuméroter « ' + fname(file(fileId)) + ' » ?', 'Tous les nœuds du chapitre sont numérotés dans l\'ordre de lecture. Les liens et les conditions suivent. Les titres restent.', 'Renuméroter', () => { W.renumber(P, fileId); commit(); drawPlan(); toast('Nœuds renumérotés'); }, true) },
    P.nodes.some(n => n.file === fileId && n.phone == null && n.lines.filter(W.isPhrase).length > 1) && { label: 'Séparer : un nœud par phrase', sub: 'Pour tout « ' + fname(file(fileId)) + ' »', icon: 'cut', fn: () => sure('Un nœud par phrase ?', 'Chaque phrase de « ' + fname(file(fileId)) + ' » prend son propre nœud. Le chapitre est ensuite rangé et renuméroté.', 'Séparer', () => { let k = 0; P.nodes.filter(n => n.file === fileId).forEach(n => { k += W.splitPhrases(P, n).length; }); W.renumber(P, fileId); W.layout(P, fileId); commit(); buildPlan(); home(); undoToast(k + ' nœuds créés'); }, true) },
    { label: 'Écriture : ' + (P.one === false ? 'plusieurs phrases par nœud' : 'un nœud par phrase'), sub: 'Toucher pour changer', icon: 'pen', fn: () => { if (P.one === false) delete P.one; else P.one = false; commit(); toast(P.one === false ? 'Les phrases s\'ajoutent dans le même nœud' : 'Chaque nouvelle phrase crée un nœud'); } },
    P.files.length > 1 && { label: 'Supprimer « ' + fname(file(fileId)) + ' »', icon: 'trash', danger: true, fn: () => sure('Supprimer ce chapitre ?', 'Ses nœuds disparaissent du projet. Tu peux encore annuler ensuite.', 'Supprimer', () => { W.removeNodes(P, P.nodes.filter(n => n.file === fileId).map(n => n.id)); P.files = P.files.filter(f => f.id !== fileId); fileId = P.files[0].id; commit(); buildPlan(); home(); }) }]);
}

function chapterForm() {
  const f = file(fileId); let sync = baseName(f.path) === W.slug(fname(f)) + '.wall';      // le fichier suit le nom tant qu'il lui ressemble
  const nm = h('input', { value: fname(f), placeholder: 'Intro', oninput: () => { if (sync) pt.value = f.path.replace(/[^/]+$/, (W.slug(nm.value) || 'chapitre') + '.wall'); show(); } }), pt = h('input.mono', { value: f.path, ...RAWKB, oninput: () => { sync = false; } }), ex = h('p.dim.sm', { style: 'margin-top:8px' });
  const show = () => { const x = W.filePrefix({ name: nm.value, path: f.path }); ex.textContent = 'Nœuds : ' + x + '.001, ' + x + '.002…'; }; show();
  const s = sheet('Chapitre', h('label.f', { style: 'margin-top:0' }, 'Nom'), nm, ex, h('label.f', null, 'Fichier dans le jeu'), pt, h('button.btn', { style: 'margin-top:16px', onclick: () => {
    const v = nm.value.trim(); let q = pt.value.trim(); if (!v || !q) return toast('Il manque le nom ou le fichier');
    if (!/\.wall$/.test(q)) q += '.wall'; if (P.files.some(g => g.path === q && g !== f)) return toast('Ce fichier existe déjà');
    W.renameFile(P, f, v); f.path = q; s.close(); commit(); buildPlan();
  } }, 'Enregistrer'));
}

/* ---------- Écriture d'un nœud ---------- */
function openEditor(id) { if (softT) commit(); openId = id; const e = $('#editor'); e.hidden = false; { const n = node(id); if (n.file !== fileId || (n.g || '') !== gid) { setLevel(n.g || ''); fileId = n.file; } } drawEditor(true); }
function closeEditor() { if (softT) commit(); const n = node(openId); openId = null; $('#editor').hidden = true; if (view === 'play' && play) return replay(true); if (view === 'plan') { if (n) { buildPlan(); const r = stage.getBoundingClientRect(), x = n.x * cam.z + cam.x, y = n.y * cam.z + cam.y; if (x < 0 || y < 60 || x > r.width - 120 || y > r.height - 120) goTo(n); } } }
const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
function area(cls, val, ph, set, at = {}) { const t = h('textarea' + cls, { rows: 1, placeholder: ph, value: val, ...at, oninput: e => { set(t.value); grow(t); commit(true); } }); return t; }
function drawEditor(top, focus) {
  const n = node(openId), E = $('#editor'); if (!n) return;
  const sc = $('.scroll', E), keep = top || !sc ? 0 : sc.scrollTop;
  const isThr = W.threads(P).has(n.id), from = P.nodes.filter(m => W.ports(m).some(q => q.to === n.id) || W.noisesOf(m).includes(n.id) || (() => { let f = 0; W.eachLines(m, ls => ls.forEach(l => { if (l.t === 'call' && l.to === n.id) f = 1; })); return f; })());
  const body = h('div.scroll', null,
    h('div.from', null, h('span.dim.sm', null, from.length ? 'Vient de' : n.trig && (n.trig.debut || n.trig.lieu || n.trig.si) ? 'Se lance tout seul' : 'Rien n\'y mène encore'), from.map(m => h('button.chip.sm', { onclick: () => openEditor(m.id) }, h('span', { style: 'max-width:190px' }, title(m))))),
    n.phone != null && h('div.murtag', null, icon('phone'), h('span', null, 'Messages avec'), h('button.chip.sm' + (n.phone ? '' : '.add'), { onclick: () => pickContact(n.phone, v => setContact(n, v)) }, n.phone && dot(colorOf((chr(n.phone) || {}).color)), h('span', null, n.phone ? contact(n.phone) : 'Choisir le contact'))),
    n.wall && h('div.murtag', null, icon('wave'), h('span', null, 'Derrière le mur : en gris à la lecture')),
    linesEl(n, n.lines, true),
    h('div.wvbox', null, h('span', null, 'Derrière le mur, en même temps'), h('div.chips', null, noiseChips(n, '@par'), h('button.chip.sm.add', { onclick: () => addNoise(n, '@par') }, icon('plus'), 'Bruit'), P.nodes.some(m => m.wall && m !== n) && h('button.chip.sm.add', { onclick: () => pickNode('Quel bruit ?', m => linkNoise(n, '@par', m.id), n.id) }, icon('link'), 'Existant')),
      n.wall && n.exit === 'next' && [h('span', { style: 'padding-top:10px' }, 'Boucle'), h('div.chips', null, h('button.chip.sm' + (n.loop ? '.wv' : '.add'), { onclick: () => loopSheet(n) }, icon('loop'), n.loop ? loopText(n) : 'Répéter ce bruit'))],
      n.after && [h('span', { style: 'padding-top:10px' }, 'Commence après'), h('div.chips', null, noiseChips(n, '@after'))],
      P.nodes.some(m => (m.after || []).includes(n.id)) && [h('span', { style: 'padding-top:10px' }, 'Déclenche'), h('div.chips', null, P.nodes.filter(m => (m.after || []).includes(n.id)).map(m => h('button.chip.sm.wv', { onclick: () => noiseMenu(m, '@after', n.id) }, icon('go'), h('span', { style: 'max-width:230px' }, nameOf(m.id)))))]),
    h('h2', null, 'Et ensuite'),
    h('div.seg', { role: 'tablist' }, [['next', 'Suite'], ['choix', 'Choix'], ['cond', 'Condition'], ['bulles', 'Bulles']].map(([k, t]) => h('button' + (n.exit === k ? '.on' : ''), { role: 'tab', 'aria-selected': String(n.exit === k), onclick: () => { setExit(n, k); commit(); drawEditor(); } }, t))),
    n.exit === 'next' ? destEl(n, 'main') : exitEl(n),
    trigEl(n),
    h('button.btn.danger', { style: 'margin-top:10px', onclick: () => dropNode(n) }, icon('trash'), 'Supprimer ce nœud'));
  E.classList.toggle('mur', !!n.wall); E.classList.toggle('tele', n.phone != null);
  E.replaceChildren(h('div.top', null,
    h('button', { onclick: closeEditor, 'aria-label': 'Retour au plan' }, icon('back')),
    h('input', { value: n.title, placeholder: title({ ...n, title: '' }), 'aria-label': 'Titre du nœud', enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter') e.target.blur(); }, oninput: e => { n.title = e.target.value; commit(true); }, onchange: () => commit() }),
    h('button', { onclick: () => nodeMenu(n), 'aria-label': 'Plus d\'options' }, icon('more')),
    h('button.done', { onclick: closeEditor }, 'OK')), body);
  body.querySelectorAll('textarea').forEach(grow);
  body.scrollTop = keep;
  if (focus) { const f = body.querySelector(`[data-f="${focus}"]`); if (f) { f.focus(); f.setSelectionRange && f.setSelectionRange(f.value.length, f.value.length); } }
}
const redraw = focus => { commit(); drawEditor(false, focus); };
/** Supprime un nœud. S'il n'avait qu'une suite, ce qui menait à lui y mène directement. */
function dropNode(n) {
  if (openId) closeEditor();
  const healed = W.dropNode(P, n); commit(); if (view === 'plan') drawPlan();
  const mark = last; toast(healed ? 'Supprimé, fil recollé' : 'Nœud supprimé', 'Annuler', () => { if (last === mark) restore(undo, redo); else toast('Trop tard : utilise la flèche Annuler'); });
}
function nodeMenu(n, plan) {
  menu(title(n), [
    plan && { label: 'Ouvrir', icon: 'pen', fn: () => openEditor(n.id) },
    { label: 'Lire à partir d\'ici', icon: 'play', fn: () => { if (openId) closeEditor(); startPlay(n.id); } },
    n.phone != null ? { label: 'Remettre en passage normal', sub: 'Les messages restent, sans l\'écran de téléphone', icon: 'text', fn: () => { delete n.phone; commit(); if (openId) drawEditor(); } } : { label: 'Passer en conversation', sub: 'Un échange de messages, comme sur un téléphone', icon: 'phone', fn: () => toPhone(n) },
    n.phone == null && { label: n.wall ? 'Remettre en passage normal' : 'Passer derrière le mur', sub: n.wall ? null : 'Autre couleur sur le plan, texte en gris à la lecture', icon: 'wave', fn: () => { if (n.wall) { delete n.wall; W.unpar(P, n.id); } else n.wall = true; commit(); if (openId) drawEditor(); else drawPlan(); } },
    n.phone == null && n.lines.filter(W.isPhrase).length > 1 && { label: 'Un nœud par phrase', sub: 'Sépare ce nœud en ' + n.lines.filter(W.isPhrase).length, icon: 'cut', fn: () => { if (openId) closeEditor(); const made = W.splitPhrases(P, n), k = made.length; W.peers(P, n.file, n.g || '').forEach(m => { if (m.x > n.x + 40 && !made.includes(m)) m.x += k * (G.W + 110); }); commit(); drawPlan(); undoToast('Séparé en ' + (k + 1) + ' nœuds'); } },
    plan && W.peers(P, n.file, gid).length > 1 && { label: 'Grouper à partir d\'ici', sub: 'Tu peux aussi couper ou copier la série', icon: 'box', fn: () => startSel(n.id) },
    plan && W.peers(P, n.file, gid).some(o => !o.lines) && { label: 'Mettre dans un groupe', sub: 'Ou fais-le glisser dessus', icon: 'go', fn: () => menu('Quel groupe ?', W.peers(P, n.file, gid).filter(o => !o.lines).map(g => ({ label: g.name, icon: 'box', fn: () => { W.moveInto(P, n, g.id); commit(); undoToast('Rangé dans « ' + g.name + ' »'); } }))) },
    plan && gid && { label: 'Sortir du groupe', icon: 'back', fn: () => { W.moveOut(P, n); commit(); drawPlan(); undoToast('Nœud sorti du groupe'); } },
    n.wall && n.exit === 'next' && { label: n.loop ? 'Régler la boucle' : 'Boucler ce bruit', sub: n.loop ? loopText(n).replace(/^./, c => c.toUpperCase()) : 'Il se répète jusqu\'à un événement', icon: 'loop', fn: () => loopSheet(n) },
    { label: 'Voir le code .wall', icon: 'text', fn: () => code(n.label, W.writeNode(P, n)) },
    ...(plan ? clipMenu([n.id]) : []),
    { label: 'Dupliquer', sub: 'Juste à côté, avec ses liens', icon: 'plus', fn: () => { const m = JSON.parse(JSON.stringify(n)); m.id = W.uid(); m.x += 30; m.y += W.nodeHeight(n) + 30; m.trig = null; m.auto = true; m.pre = ''; m.title = n.title ? n.title + ' (copie)' : ''; const fresh = ls => ls.forEach(l => { l.id = W.uid(); }); fresh(m.lines); m.branches.forEach(b => { b.id = W.uid(); fresh(b.lines); }); m.label = W.autoLabel(P, m); P.nodes.splice(P.nodes.indexOf(n) + 1, 0, m); free(m); commit(); openEditor(m.id); } },
    P.files.length > 1 && { label: 'Déplacer dans un autre chapitre', icon: 'go', fn: () => menu('Vers quel chapitre ?', P.files.filter(f => f.id !== n.file).map(f => ({ label: fname(f), icon: 'text', fn: () => { delete n.g; n.file = f.id; fileId = f.id; gid = ''; if (n.auto) W.renameLabel(P, n, W.autoLabel(P, n)); free(n); commit(); if (openId) drawEditor(); else { buildPlan(); goTo(n); } } }))) },
    { label: 'Supprimer ce nœud', icon: 'trash', danger: true, fn: () => dropNode(n) }]);
}

const TYPES = [['say', 'Réplique'], ['nar', 'Narration'], ['act', 'Action'], ['jalon', 'Jalon', 'Retient un fait pour plus tard', 'pen'], ['emo', 'Émotion', 'Fait bouger les axes émotionnels', 'loop'], ['wait', 'Pause', 'En secondes', 'stop'], ['tel', 'Message téléphone', 'Reçu ou envoyé', 'bub'], ['lieu', 'Changer de lieu', '', 'go'], ['call', 'Appeler un nœud', 'Le joue, puis revient ici', 'link'], ['note', 'Note pour moi', 'Commentaire, jamais affiché en jeu', 'text'], ['raw', 'Ligne .wall libre', 'Son du mur, planche, lumière, séquence…', 'text']];
function prevSpeaker(lines, i) { let a = null; for (let k = i - 1; k >= 0; k--) { const l = lines[k]; if (l.t === 'say' && l.who) { if (a === null) a = l.who; else if (l.who !== a) return l.who; } } return a; }
/** Phrases qui précèdent, en remontant les nœuds : pour deviner qui parle. */
function trail(n) {
  let out = [...n.lines], c = n;
  for (let k = 0; k < 12; k++) { const p = P.nodes.filter(m => W.ports(m).some(q => q.to === c.id)); if (p.length !== 1 || p[0] === n) break; c = p[0]; out = [...c.lines, ...out]; }
  return out.filter(W.isPhrase);
}
/** Écrit une phrase dans un nouveau nœud, placé juste après celui-ci, et l'ouvre. */
function nextPhrase(n, l) {
  const tail = { exit: n.exit, to: n.to, branches: n.branches, dur: n.dur, also: n.also }, m = inLvl(W.newNode(P, n.file, { x: n.x + G.W + 110, y: n.y, lines: [l] }), n.g);
  if (W.isRef(n.to) || n.branches.some(b => W.isRef(b.to))) shift(n.file, n.g || '', n.x + 40, G.W + 110, n);
  if (n.wall) m.wall = true; Object.assign(m, tail); if (!tail.also) delete m.also; Object.assign(n, { exit: 'next', branches: [], to: m.id, dur: '' }); delete n.also;
  P.nodes.splice(P.nodes.indexOf(n) + 1, 0, m); free(m); commit(); openEditor(m.id); drawEditor(true, l.id);
}
function insert(lines, i, type) {
  const n = node(openId), main = lines === n.lines, put = l => { if (P.one !== false && n.phone == null && main && W.isPhrase(l) && i === lines.length && lines.some(W.isPhrase)) return nextPhrase(n, l); lines.splice(i, 0, l); redraw(l.id); };
  if (type === 'say') { const tr = main && i === lines.length ? trail(n) : null, who = (tr ? prevSpeaker(tr, tr.length) : prevSpeaker(lines, i)) || (P.chars[0] || {}).id; if (who) return put(W.newLine('say', { who, expr: '', text: '' })); return newChar(id => put(W.newLine('say', { who: id, expr: '', text: '' }))); }
  if (type === 'tin' || type === 'tout') return put(W.newLine('tel', { dir: type === 'tin' ? 'in' : 'out', who: n.phone, text: '' }));
  if (type === 'nar') return put(W.newLine('say', { who: '', expr: '', text: '' }));
  if (type === 'act') return pickAct('', act => { const a = P.acts.find(x => x.id === act); const fin = who => put(W.newLine('act', { act, who })); if ((a.code || '{perso}').includes('{perso}')) pickChar('', fin, W.needsWho(a) ? '' : 'Personne en particulier'); else fin(''); });
  if (type === 'jalon') return pickFlag('', name => put(W.newLine('jalon', { name, op: '=', val: 'vrai' })));
  if (type === 'emo') return pick('Quel axe ?', Object.keys(W.AXES).map(k => ({ id: k, name: W.AXES[k] })), '', k => put(W.newLine('emo', { ax: { [k]: .1 } })));
  if (type === 'wait') return put(W.newLine('wait', { sec: 1 }));
  if (type === 'tel') return pickStr('Quel contact ?', 'contacts', '', who => put(W.newLine('tel', { dir: 'in', who, text: '' })), 'contact', 'L\'identifiant du contact dans le jeu.');
  if (type === 'lieu') return pickPlace('', place => put(W.newLine('lieu', { place })));
  if (type === 'call') return pickNode('Appeler', n => put(W.newLine('call', { to: n.id })), openId);
  put(W.newLine(type, { text: '' }));
}
const others = (lines, i) => menu('Ajouter une ligne', TYPES.slice(3).map(t => ({ label: t[1], sub: t[2], icon: t[3], fn: () => insert(lines, i, t[0]) })));
const anyLine = (lines, i) => menu('Insérer ici', TYPES.map(t => ({ label: t[1], sub: t[2], icon: t[3] || { say: 'bub', nar: 'text', act: 'play' }[t[0]], fn: () => insert(lines, i, t[0]) })));
function linesEl(n, lines, main) {
  return h('div', null, lines.map((l, i) => [i || !main ? (i ? h('button.gap', { onclick: () => anyLine(lines, i), 'aria-label': 'Insérer une ligne ici' }, icon('plus')) : null) : h('button.gap', { onclick: () => anyLine(lines, 0), 'aria-label': 'Insérer une ligne ici' }, icon('plus')), lineEl(n, lines, l, i)]),
    h('div.adds', null, (n.phone != null ? [['tin', 'Reçu'], ['tout', 'Envoyé'], TYPES[1]] : TYPES.slice(0, 3)).map(t => h('button.chip.add' + (main ? '' : '.sm'), { onclick: () => insert(lines, lines.length, t[0]) }, icon('plus'), n.wall && t[0] === 'nar' ? 'Bruit' : t[1])), h('button.chip.add' + (main ? '' : '.sm'), { onclick: () => others(lines, lines.length) }, 'Autre…')));
}
const refName = t => t[0] === 'l' ? placeName(t.slice(2)) : (chr(t.slice(2)) || {}).name, refDot = t => t[0] === 'l' ? (() => { const i = icon('pin'); i.style.color = refTint(t); return i; })() : dot(colorOf((chr(t.slice(2)) || {}).color));
const refOk = t => t[0] === 'l' ? P.places.includes(t.slice(2)) : !!chr(t.slice(2));
/** Marge interne que certains navigateurs (iOS) ajoutent dans un champ : mesurée, pas supposée. */
let slack = null;
function innerSlack() {
  if (slack !== null) return slack;
  const t = h('textarea.story', { rows: 1, value: 'mmmmmmmm', style: 'position:absolute;left:-999px;top:0;padding:0;border:0;overflow:hidden;height:0;width:0' }), m = h('span.story', { style: 'position:absolute;left:-999px;white-space:pre' }, 'mmmmmmmm');
  document.body.append(t, m); const w = Math.ceil(m.getBoundingClientRect().width); t.style.width = w + 40 + 'px'; const one = t.scrollHeight;
  let k = 0; while (k < 16) { t.style.width = w + k + 'px'; if (t.scrollHeight <= one * 1.4) break; k++; }
  t.remove(); m.remove(); return slack = k >= 16 ? 0 : Math.max(0, k - 1) / 2;
}
let openRow = null;
/** Champ de texte où l'on pioche personnages et lieux dans les listes. */
function linkArea(n, l, ph, at) {
  let glue = -1;                                  // espace ajouté après un nom : retiré si l'on tape une virgule ou un point
  const t = area('.story', l.text, ph, () => {
    if (glue > 0 && t.selectionStart === glue + 1 && /^ [.,…)]$/.test(t.value.slice(glue - 1, glue + 1))) { t.value = t.value.slice(0, glue - 1) + t.value.slice(glue); t.setSelectionRange(glue, glue); }
    glue = -1; l.text = t.value; draw(); fillRow();
  }, at), tags = h('div.tags'), row = h('div.help', { hidden: true }), ink = h('div.ink.story', { 'aria-hidden': 'true' }), box = h('div.inked', null, ink, t);
  const paintInk = () => {
    const segs = W.segments(P, t.value, l.tags), on = segs.some(s => s.ref); box.classList.toggle('on', on);
    if (on) { const p = 12 + innerSlack() + 'px'; ink.style.paddingLeft = ink.style.paddingRight = p; ink.replaceChildren(...inked(t.value, l.tags), '\u200b'); } else ink.replaceChildren();
  };
  const tag = (x, on) => { const s = new Set(l.tags || []); on ? s.add(x) : s.delete(x); if (s.size) l.tags = [...s]; else delete l.tags; };
  const draw = () => {
    paintInk();
    const rs = W.lineRefs(P, l).filter(refOk); tags.hidden = !rs.length;
    tags.replaceChildren(...rs.map(x => { const ex = (l.tags || []).includes(x); return h('button.tag', { 'aria-label': (ex ? 'Retirer le lien vers ' : 'Suivre ') + refName(x), onclick: () => { if (ex) { tag(x, false); commit(); draw(); } else followFrom(x); } }, refDot(x), refName(x), ex && h('span.dim', null, '✕')); }));
  };
  /* Écrit le nom à l'endroit du curseur. Un prénom se suit tout seul, un lieu garde un lien. */
  const put = x => {
    const a = t.selectionStart ?? t.value.length, z = t.selectionEnd ?? a, b = t.value.slice(0, a), e = t.value.slice(z);
    let v = x[0] === 'l' ? placeWord(x.slice(2)) : chr(x.slice(2)).name;
    if (x[0] === 'l' && (!b.trim() || /[.!?…]\s*$/.test(b))) v = v.replace(/^./, c => c.toUpperCase());
    const ins = (b && !/[\s'’(«“"\-\]]$/.test(b) ? ' ' : '') + v + (/^[\s.,;:!?…)»”"]/.test(e) ? '' : ' ');
    t.value = l.text = b + ins + e; if (x[0] === 'l') tag(x, true);
    grow(t); draw(); commit(); t.focus(); t.setSelectionRange(a + ins.length, a + ins.length); glue = ins.endsWith(' ') ? a + ins.length : -1;
  };
  /* « @di » cherche un personnage, « /cui » un lieu : { from, sign, q, hits } */
  const token = () => {
    const at = t.selectionStart, m = /(?:^|[\s(«“"'’\-])([@/])([\p{L}\p{N}_]{0,24})$/u.exec(t.value.slice(0, at)); if (!m || t.selectionEnd !== at) return null;
    const q = W.fold(m[2]), ok = txt => W.fold(txt).split(/[^a-z0-9]+/).some(k => k.startsWith(q)) || W.fold(txt).startsWith(q), here = W.nodeRefs(P, n);
    const all = m[1] === '@' ? P.chars.map(x => 'c:' + x.id).filter(x => ok(refName(x))) : P.places.map(x => 'l:' + x).filter(x => ok(placeName(x.slice(2)) + ' ' + placeWord(x.slice(2))));
    return { from: at - m[2].length - 1, sign: m[1], q: m[2], hits: all.sort((a, b) => here.has(b) - here.has(a)) };
  };
  const take = (k, x) => { t.setSelectionRange(k.from, k.from + 1 + k.q.length); put(x); fillRow(); };
  t.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; const k = token(); if (k && k.q && k.hits.length) { e.preventDefault(); e.stopImmediatePropagation(); take(k, k.hits[0]); } }, true);
  t.addEventListener('click', () => { if (!row.hidden) fillRow(); });
  const chip = (x, fn) => h('button.chip.sm', { onpointerdown: e => e.preventDefault(), onclick: () => fn(x) }, refDot(x), h('span', null, x[0] !== 'l' ? refName(x) : P.places.some(y => y !== x.slice(2) && placeWord(y) === placeWord(x.slice(2))) ? placeName(x.slice(2)) : placeWord(x.slice(2))));
  const fillRow = () => {
    const k = token(); row.scrollLeft = 0;
    if (k) {
      const nm = k.q && k.q.replace(/^./, ch => ch.toUpperCase()), end = v => take(k, v), press = e => e.preventDefault();
      row.replaceChildren(...k.hits.map((x, i) => h('button.chip.sm' + (k.q && !i ? '.on' : ''), { onpointerdown: press, onclick: () => take(k, x) }, refDot(x), h('span', null, refName(x)))),
        h('button.chip.sm.add', { onpointerdown: press, onclick: () => k.sign === '@' ? charForm(null, x => end('c:' + x.id), nm) : placeForm(null, v => end('l:' + v), nm) }, icon('plus'), nm && !k.hits.length ? 'Créer « ' + nm + ' »' : k.sign === '@' ? 'Nouveau personnage' : 'Nouveau lieu'));
      return;
    }
    const here = W.nodeRefs(P, n), first = (a, b) => here.has(b) - here.has(a);
    row.replaceChildren(...P.chars.map(c => 'c:' + c.id).sort(first).map(x => chip(x, put)), ...P.places.map(x => 'l:' + x).sort(first).map(x => chip(x, put)),
      h('button.chip.sm.add', { onpointerdown: e => e.preventDefault(), onclick: () => menu('Ajouter à la liste et au texte', [{ label: 'Nouveau personnage', icon: 'plus', fn: () => newChar(id => { fillRow(); put('c:' + id); }) }, { label: 'Nouveau lieu', icon: 'plus', fn: () => placeForm(null, v => { fillRow(); put('l:' + v); }) }]) }, icon('plus'), 'Nouveau'),
      h('button.chip.sm.add', { onpointerdown: e => e.preventDefault(), onclick: link }, icon('link'), 'Lier sans écrire'));
  };
  const link = () => {
    const box = h('div'), paintBox = () => { const g = (ttl, xs) => xs.length > 0 && [h('label.f', null, ttl), h('div.chips', null, xs.map(x => h('button.chip' + ((l.tags || []).includes(x) ? '.on' : ''), { onclick: () => { tag(x, !(l.tags || []).includes(x)); paintBox(); } }, refDot(x), h('span', null, refName(x)))))]; box.replaceChildren(...[g('Personnages', P.chars.map(c => 'c:' + c.id)), g('Lieux', P.places.map(x => 'l:' + x))].flat().filter(Boolean)); };
    paintBox(); const done = () => { commit(); draw(); };
    const s = sheet('Qui, et où ?', h('p.dim', null, 'Pour une phrase comme « Elle entre » : le lien est suivi, le texte ne change pas.'), box, h('button.btn', { style: 'margin-top:16px', onclick: () => { s.close(); done(); } }, 'OK'));
    s.addEventListener('click', e => { if (e.target === s) done(); });
  };
  t.addEventListener('focus', () => { if (openRow && openRow !== row) openRow.hidden = true; openRow = row; if (row.hidden) { fillRow(); row.hidden = false; } });
  draw(); return h('div', null, box, row, tags);
}
function lineEl(n, lines, l, i) {
  const del = () => { const k = lines.indexOf(l); lines.splice(k, 1); redraw(lines[k - 1] && lines[k - 1].id); };
  const more = h('button.more', { onclick: () => menu(null, [
    i > 0 && { label: 'Monter', icon: 'up', fn: () => { lines.splice(i, 1); lines.splice(i - 1, 0, l); redraw(); } },
    i < lines.length - 1 && { label: 'Descendre', icon: 'dn', fn: () => { lines.splice(i, 1); lines.splice(i + 1, 0, l); redraw(); } },
    { label: 'Dupliquer', icon: 'copy', fn: () => { const c = JSON.parse(JSON.stringify(l)); c.id = W.uid(); lines.splice(i + 1, 0, c); redraw(); } },
    l.t !== 'note' && l.t !== 'raw' && l.c == null && { label: 'Ajouter une note', sub: 'Commentaire en bout de ligne, invisible en jeu', icon: 'pen', fn: () => { l.c = '✍️ '; redraw('c' + l.id); } },
    lines === n.lines && i < lines.length - 1 && { label: 'Couper le nœud après cette ligne', sub: 'La suite passe dans un nouveau nœud', icon: 'cut', fn: () => split(n, i + 1) },
    { label: 'Supprimer', icon: 'trash', danger: true, fn: del }]), 'aria-label': 'Options de la ligne' }, icon('more'));
  const enter = e => {
    if (e.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const k = lines.indexOf(l) + 1;
      if (n.phone != null) { if (l.t === 'tel' && !l.text.trim()) return; const m = l.t === 'tel' ? W.newLine('tel', { dir: l.dir === 'out' ? 'in' : 'out', who: n.phone, text: '' }) : W.newLine('say', { who: '', expr: '', text: '' }); lines.splice(k, 0, m); return redraw(m.id); }
      if (P.one !== false && lines === n.lines && !lines.slice(k).some(W.isPhrase)) { const tr = trail(n); return nextPhrase(n, W.newLine('say', { who: l.who ? prevOther(tr, tr.length) : '', expr: '', text: '' })); }
      const who = l.who ? prevOther(lines, k) : ''; const m = W.newLine('say', { who, expr: '', text: '' }); lines.splice(k, 0, m); redraw(m.id); }
    if (e.key === 'Backspace' && !e.target.value) {
      e.preventDefault();
      const back = P.nodes.filter(m => W.ports(m).some(q => q.to === n.id));
      if (P.one !== false && n.phone == null && lines === n.lines && lines.length === 1 && back.length === 1 && n.exit === 'next' && !n.par) { W.dropNode(P, n); commit(); openEditor(back[0].id); const z = back[0].lines.filter(W.isPhrase).pop(); if (z) drawEditor(false, z.id); return; }
      del();
    }
  };
  const cmt = l.c != null && l.t !== 'note' && h('input.cmt', { value: l.c, 'data-f': 'c' + l.id, 'aria-label': 'Note', oninput: e => { l.c = e.target.value; commit(true); }, onchange: e => { if (!e.target.value.trim()) { delete l.c; redraw(); } } });
  const who = (none) => { const c = l.who && chr(l.who); return h('button.who' + (l.who ? '' : '.soft'), { onclick: () => pickChar(l.who, v => { if (v !== l.who) l.expr = ''; l.who = v; redraw(l.id); }, none) }, l.who ? [dot(colorOf((c || {}).color)), nameEl(l.who)] : none || 'Choisir qui'); };
  let head, body;
  if (l.t === 'say') {
    const c = chr(l.who);
    head = [who(n.wall ? 'Bruit' : 'Narration'), c && h('button.who.soft', { onclick: () => pickExpr(c, l.expr, v => { l.expr = v; redraw(l.id); }) }, l.expr ? l.expr.replace(/_/g, ' ') : 'expression')];
    body = linkArea(n, l, (l.who ? 'Réplique…' : n.wall ? 'Bruit ou narration…' : 'Narration…') + '  @ perso, / lieu', { 'data-f': l.id, enterkeyhint: 'enter', onkeydown: enter });
  } else if (l.t === 'act') {
    const a = P.acts.find(x => x.id === l.act);
    head = [(!a || (a.code || '{perso}').includes('{perso}')) && who(a && W.needsWho(a) ? '' : 'Personne'), h('button.chip.sm', { onclick: () => pickAct(l.act, v => { l.act = v; redraw(); }) }, h('span', null, a ? a.name : 'Choisir une action'))];
  } else if (l.t === 'jalon') {
    const val = l.val == null ? 'vrai' : l.val, op = l.op || '=', mode = op !== '=' ? op : val === 'vrai' || val === 'faux' ? val : '=';
    head = [h('span.who.soft', null, 'Jalon'), h('button.chip.sm', { onclick: () => pickFlag(l.name, v => { l.name = v; redraw(); }) }, h('span', null, l.name))];
    body = h('div.fields', null, [['vrai', 'vrai'], ['faux', 'faux'], ['=', '='], ['+=', '+'], ['-=', '−']].map(([k, t]) => h('button.chip.sm' + (mode === k ? '.on' : ''), { onclick: () => { if (k === 'vrai' || k === 'faux') { l.op = '='; l.val = k; } else { l.op = k; if (l.val === 'vrai' || l.val === 'faux' || l.val == null) l.val = k === '=' ? '0' : '1'; } redraw(); } }, t)), mode !== 'vrai' && mode !== 'faux' && h('input', { value: val, 'aria-label': 'Valeur', ...RAWKB, oninput: e => { l.val = e.target.value.trim(); commit(true); } }));
  } else if (l.t === 'emo') {
    head = [h('span.who.soft', null, 'Émotion'), h('button.lnk', { onclick: () => pick('Ajouter un axe', Object.keys(W.AXES).filter(k => !(k in l.ax)).map(k => ({ id: k, name: W.AXES[k] })), '', k => { l.ax[k] = .1; redraw(); }) }, icon('plus'), 'axe')];
    const st = (k, d) => { l.ax[k] = Math.max(-2, Math.min(2, Math.round((l.ax[k] + d) * 100) / 100)); if (!l.ax[k]) l.ax[k] = d > 0 ? .05 : -.05; redraw(); };
    body = h('div.fields', null, Object.keys(l.ax).map(k => h('div.step', null, h('span', null, W.AXES[k]), h('button', { onclick: () => st(k, -.05), 'aria-label': 'Moins' }, '−'), h('b', null, (l.ax[k] > 0 ? '+' : '') + String(l.ax[k]).replace('.', ',')), h('button', { onclick: () => st(k, .05), 'aria-label': 'Plus' }, '+'), Object.keys(l.ax).length > 1 && h('button', { onclick: () => { delete l.ax[k]; redraw(); }, 'aria-label': 'Retirer', style: 'font-size:16px;color:var(--dim)' }, '✕'))));
  } else if (l.t === 'wait') {
    head = [h('span.who.soft', null, 'Pause'), h('input', { value: String(l.sec).replace('.', ','), inputmode: 'decimal', 'data-f': l.id, style: 'width:84px;text-align:center', 'aria-label': 'Secondes', oninput: e => { l.sec = Math.max(0, parseFloat(e.target.value.replace(',', '.')) || 0); commit(true); } }), h('span.dim', { style: 'padding-left:8px' }, 'secondes')];
  } else if (l.t === 'tel' && n.phone != null) {
    const out = l.dir === 'out';
    return h('div.ln.sms' + (out ? '.out' : ''), null, h('div.hdl', null, h('button.who.soft', { onclick: () => { l.dir = out ? 'in' : 'out'; redraw(l.id); }, 'aria-label': out ? 'Envoyé, toucher pour passer en reçu' : 'Reçu, toucher pour passer en envoyé' }, out ? 'Envoyé' : contact(l.who || n.phone), icon('loop')), more), linkArea(n, l, 'Message…', { 'data-f': l.id, enterkeyhint: 'enter', onkeydown: enter }), cmt);
  } else if (l.t === 'tel') {
    head = [h('button.who.soft', { onclick: () => { l.dir = l.dir === 'out' ? 'in' : 'out'; redraw(); } }, l.dir === 'out' ? 'Envoie à' : 'Reçoit de', icon('loop')), h('button.chip.sm', { onclick: () => pickStr('Quel contact ?', 'contacts', l.who, v => { l.who = v; redraw(l.id); }, 'contact') }, h('span', null, l.who || 'contact'))];
    body = linkArea(n, l, 'Message…', { 'data-f': l.id });
  } else if (l.t === 'lieu') head = [h('span.who.soft', null, 'Va à'), h('button.chip.sm', { onclick: () => pickPlace(l.place, v => { l.place = v; redraw(); }) }, h('span', null, l.place ? placeName(l.place) : 'lieu'))];
  else if (l.t === 'call') head = [h('span.who.soft', null, 'Appelle'), h('button.chip.sm', { onclick: () => pickNode('Appeler', m => { l.to = m.id; redraw(); }, n.id) }, h('span', null, nameOf(l.to)))];
  else if (l.t === 'note') { head = [h('span.who.soft', null, 'Note')]; body = area('.note', l.text, 'Pour toi, invisible en jeu', v => { l.text = v; }, { 'data-f': l.id }); }
  else { head = [h('span.who.soft', null, 'Ligne .wall')]; body = area('.mono', l.text, 'mur bruit "toc"', v => { l.text = v; }, { 'data-f': l.id, ...RAWKB }); }
  return h('div.ln', null, h('div.hdl', null, head, more), body, cmt);
}
function prevOther(lines, k) { const w = lines[k - 1].who; for (let j = k - 2; j >= 0; j--) if (lines[j].t === 'say' && lines[j].who && lines[j].who !== w) return lines[j].who; return w; }
function split(n, at) {
  const m = inLvl(W.newNode(P, n.file, { x: n.x + G.W + 110, y: n.y }), n.g), keep = { exit: n.exit, to: n.to, branches: n.branches, dur: n.dur };
  shift(n.file, n.g || '', n.x + 40, G.W + 110, n);
  if (n.wall) m.wall = true;
  m.lines = n.lines.splice(at); Object.assign(m, keep); Object.assign(n, { exit: 'next', branches: [], to: m.id, dur: '' });
  P.nodes.splice(P.nodes.indexOf(n) + 1, 0, m); free(m); redraw(); toast('Nœud coupé en deux');
}
function destEl(n, key) { const c = noiseChips(n, key); return c.length ? h('div', null, destBtn(n, key), h('div.chips', { style: 'margin-top:8px' }, h('span.dim.sm', { style: 'align-self:center' }, 'avec'), c)) : destBtn(n, key); }
function destBtn(n, key) {
  const thr = W.threads(P).has(n.id), q = W.ports(n).find(x => x.key === key), to = q.to, bub = n.exit === 'bulles' && q.b;
  const txt = !to && bub ? 'La bulle revient' : nameOf(to);
  return h('button.dest' + (!to && !bub && !thr ? '.todo' : to && to[0] === '#' ? '.err' : ''), { onclick: () => portMenu(n, key) }, icon(!to ? (bub ? 'loop' : 'plus') : to === '@fin' ? 'stop' : 'go'), h('span', null, !to && thr ? 'Fin du bruit' : !to && !bub ? 'À écrire : choisir la suite' : txt), icon('down'));
}
function condEl(val, set, ph) {
  const msg = h('div.msg'), chk = () => { msg.textContent = ''; if (inp.value.trim()) try { W.parseExpr(inp.value); } catch (e) { msg.textContent = e.message; } };
  const put = t => { const a = inp.selectionStart ?? inp.value.length, l = inp.value.slice(0, a), r = inp.value.slice(inp.selectionEnd ?? a); const s = (l && !/[\s(]$/.test(l) ? ' ' : '') + t + ' '; inp.value = l + s + r.replace(/^ /, ''); inp.focus(); inp.setSelectionRange(a + s.length, a + s.length); set(inp.value); chk(); commit(true); };
  const inp = h('input.mono', { value: val, placeholder: ph || 'a_menti et confidence >= 0.3', ...RAWKB, 'aria-label': 'Condition', oninput: () => { set(inp.value); chk(); commit(true); }, onfocus: () => { help.hidden = false; }, onblur: () => { chk(); } });
  const b = t => h('button.chip.sm', { onpointerdown: e => e.preventDefault(), onclick: () => put(t) }, t);
  const help = h('div', { hidden: true }, h('div.help', null, ['et', 'ou', 'non', '>=', '<=', '==', '!='].map(b)), h('div.help', null, flagNames().map(b), Object.keys(W.AXES).map(b), h('button.chip.sm', { onpointerdown: e => e.preventDefault(), onclick: () => pickNode('A déjà vu quel nœud ?', n => put('vu.' + n.label)) }, 'vu…')));
  chk(); return h('div', null, inp, msg, help);
}
const showAll = {};
function exitEl(n) {
  const kind = n.exit, B = n.branches;
  return h('div', null,
    kind === 'bulles' && h('div.row', { style: 'margin-bottom:12px' }, h('span', { style: 'flex:1;font-weight:600' }, 'Durée du moment'), h('input', { value: n.dur, inputmode: 'decimal', placeholder: '∞', style: 'width:84px;text-align:center', 'aria-label': 'Durée en secondes', oninput: e => { n.dur = e.target.value.replace(',', '.').replace(/[^\d.]/g, ''); commit(true); } }), h('span.dim', null, 's')),
    B.map((b, i) => {
      const last = kind === 'cond' ? B.length - 2 : B.length - 1;
      const opt = h('button', { 'aria-label': 'Options', onclick: () => menu(null, [
        i > 0 && !b.sinon && { label: 'Monter', icon: 'up', fn: () => { B.splice(i, 1); B.splice(i - 1, 0, b); redraw(); } },
        i < last && { label: 'Descendre', icon: 'dn', fn: () => { B.splice(i, 1); B.splice(i + 1, 0, b); redraw(); } },
        kind !== 'cond' && !b.cond && { label: 'Afficher sous condition', icon: 'cond', fn: () => { showAll[b.id] = 1; redraw(); } },
        kind === 'choix' && n.phone != null && { label: b.mute ? 'Envoyer comme message' : 'Ne pas envoyer comme message', sub: b.mute ? 'Le texte part dans la conversation' : 'Pour une action, comme « Ignorer »', icon: 'bub', fn: () => { if (b.mute) delete b.mute; else b.mute = true; redraw(); } },
        kind === 'bulles' && { label: 'Réglages de la bulle', sub: 'Taille, durée, chance, zone…', icon: 'pen', fn: () => bubbleOpts(b) },
        !b.sinon && { label: 'Supprimer', icon: 'trash', danger: true, fn: () => { B.splice(i, 1); redraw(); } }]) }, icon('more'));
      return h('div.br', null,
        kind === 'cond' ? h('div.t', null, h('b', { style: 'flex:1;padding-left:2px' }, b.sinon ? 'Sinon' : i ? 'Sinon si' : 'Si'), !b.sinon && opt)
          : h('div.t', null, kind === 'choix' && h('button', { 'aria-label': 'Couleur du choix', onclick: () => pick('Couleur du choix', [['blanc', 'Blanc'], ['rose', 'Rose'], ['bleu', 'Bleu']].map(([k, t]) => ({ id: k, name: t, color: W.TINTS[k] })), b.tint || 'blanc', v => { if (v === 'blanc') delete b.tint; else b.tint = v; redraw(); }) }, h('i.dot.big', { style: 'background:' + (W.TINTS[b.tint] || W.TINTS.blanc) })),
            kind === 'bulles' && h('button', { 'aria-label': 'Couleur de la bulle', onclick: () => pick('Type de pensée', [['gris', 'Neutre'], ['bleu', 'Choix positif'], ['rouge', 'Choix négatif'], ['rose', 'Pensée intrusive']].map(([k, t]) => ({ id: k, name: t, color: W.BUBBLES[k] })), b.color, v => { b.color = v; redraw(); }) }, h('i.dot', { style: 'margin:0;width:20px;height:20px;background:' + (W.BUBBLES[b.color] || W.BUBBLES.gris) })), area('.story', b.text, kind === 'choix' ? (n.phone != null ? 'Réponse ' : 'Option ') + (i + 1) : 'Pensée ' + (i + 1), v => { b.text = v.replace(/\n/g, ' '); }, { 'data-f': b.id, enterkeyhint: 'enter', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); const m = W.newBranch(); B.splice(i + 1, 0, m); redraw(m.id); } } }), opt),
        kind === 'cond' && !b.sinon && condEl(b.cond, v => { b.cond = v; }),
        kind !== 'cond' && (b.cond || showAll[b.id]) && h('div.sub', null, h('div.dim.sm', { style: 'padding-bottom:4px' }, 'Visible seulement si'), condEl(b.cond, v => { b.cond = v; })),
        kind === 'choix' && n.phone != null && b.mute && h('div.dim.sm', { style: 'padding:4px 2px' }, 'Action : n\'est pas envoyée comme message'),
        b.opts && h('button.lnk', { onclick: () => bubbleOpts(b) }, icon('pen'), b.opts),
        b.lines.length ? h('div.sub', null, linesEl(n, b.lines)) : h('button.lnk', { onclick: () => anyLine(b.lines, 0) }, icon('plus'), kind === 'cond' ? 'Lignes ou effets' : 'Effets de ce choix'),
        destEl(n, b.id));
    }),
    h('button.btn.alt', { onclick: () => { const m = W.newBranch(); kind === 'cond' ? B.splice(B.length - 1, 0, m) : B.push(m); redraw(m.id); } }, icon('plus'), { choix: 'Ajouter une option', cond: 'Ajouter un « sinon si »', bulles: 'Ajouter une bulle' }[kind]),
    kind === 'bulles' && [h('label.f', null, 'Après les bulles'), destEl(n, 'main')]);
}
function bubbleOpts(b) {
  let v = ' ' + b.opts + ' '; const inp = h('input.mono', { value: b.opts, placeholder: 'grand 6s 40%', ...RAWKB, oninput: () => mark() });
  const tog = (w, grp) => { let t = inp.value.split(/\s+/).filter(Boolean); const on = t.includes(w); t = t.filter(x => !grp.includes(x)); if (!on) t.push(w); inp.value = t.join(' '); mark(); };
  const chips = ['petit', 'grand', '2s', '6s', '10s', '40%', '70%'].map(w => h('button.chip', { 'data-w': w, onclick: () => tog(w, /s$/.test(w) ? ['2s', '6s', '10s'] : /%/.test(w) ? ['40%', '70%'] : ['petit', 'grand']) }, w));
  const mark = () => { const t = inp.value.split(/\s+/); chips.forEach(c => c.classList.toggle('on', t.includes(c.dataset.w))); };
  const s = sheet('Réglages de la bulle', h('div.chips', { style: 'margin-bottom:12px' }, chips), inp, h('p.dim.sm', { style: 'margin-top:8px' }, 'Aussi : #nom, apres nom, hasard, zone, emplacement, portrait, comme dans le guide du moteur.'), h('button.btn', { style: 'margin-top:8px', onclick: () => { b.opts = inp.value.trim(); s.close(); redraw(); } }, 'Valider')); mark();
}
function toggle(txt, val, set) { const b = h('button.tog', { role: 'switch', 'aria-checked': String(!!val), onclick: () => { val = !val; b.setAttribute('aria-checked', String(val)); set(val); } }, h('span', null, txt), h('i')); return b; }
let trigOpen = false;
function trigEl(n) {
  const T = () => n.trig = n.trig || { debut: false, lieu: '', si: '', once: false, prio: 0 }, t = n.trig || {};
  const pl = (t.lieu || '').split(/\s+/).filter(Boolean);
  const d = h('details', { open: trigOpen, ontoggle: () => { trigOpen = d.open; } }, h('summary', null, 'Déclenchement et nom technique'),
    toggle('Se lance au début de la partie', t.debut, v => { T().debut = v; redraw(); }),
    toggle('Une seule fois par partie', t.once, v => { T().once = v; commit(); }),
    h('label.f', null, 'Quand le joueur entre dans'),
    h('div.chips', null, pl.map(x => h('button.chip', { onclick: () => { T().lieu = pl.filter(y => y !== x).join(' '); redraw(); } }, h('span', null, placeName(x)), ' ✕')), h('button.chip.add', { onclick: () => pickPlace('', v => { if (!pl.includes(v)) T().lieu = [...pl, v].join(' '); redraw(); }) }, icon('plus'), 'Lieu')),
    h('label.f', null, 'Seulement si'), condEl(t.si || '', v => { T().si = v; }),
    h('label.f', null, 'Priorité'), h('input', { value: t.prio || '', placeholder: '0', inputmode: 'numeric', style: 'width:110px', oninput: e => { T().prio = parseInt(e.target.value, 10) || 0; commit(true); } }),
    h('label.f', null, 'Nom technique'), h('input.mono', { id: 'lab', value: n.label, ...RAWKB, onchange: e => { const v = W.cleanLabel(e.target.value); if (v && v !== n.label) { n.auto = false; W.renameLabel(P, n, v); commit(); } e.target.value = n.label; } }),
    h('p.dim.sm', { style: 'margin-top:6px' }, 'Le « === nom » du fichier. Les liens suivent si tu le changes.'));
  return d;
}

/* ---------- Listes ---------- */
let listTab = 'chars';
function uses(fn) { let k = 0; P.nodes.forEach(n => W.eachLines(n, ls => ls.forEach(l => { if (fn(l)) k++; }))); return k; }
function listsPage() {
  const u = listTab === 'flags' && W.flagUse(P);
  return h('div.page', null, h('h1', { style: 'margin-bottom:14px' }, 'Listes'),
    h('div.seg', null, [['chars', 'Personnages'], ['acts', 'Actions'], ['places', 'Lieux'], ['flags', 'Jalons']].map(([k, t]) => h('button' + (listTab === k ? '.on' : ''), { onclick: () => { listTab = k; paint(true); } }, t))),
    h('div', null,
      listTab === 'chars' && [P.chars.length > 0 && h('p.dim.sm', null, 'À droite : le nombre de nœuds où le personnage parle, agit ou est nommé.'), P.chars.map(c => h('button.it', { onclick: () => charForm(c) }, dot(colorOf(c.color)), h('span', null, c.name, h('small', null, c.id + (c.exprs.length ? ' · ' + c.exprs.join(', ') : ''))), h('span.dim.sm', { style: 'flex:none' }, String(W.refNodes(P, 'c:' + c.id).length)))), h('button.btn', { style: 'margin-top:14px', onclick: () => charForm(null) }, icon('plus'), 'Nouveau personnage')],
      listTab === 'acts' && [P.acts.map(a => h('button.it', { onclick: () => actForm(a) }, h('span', null, a.name, h('small.mono', { style: 'font-size:13px' }, a.code || 'evenement {perso}.' + W.slug(a.name))), h('span.dim.sm', { style: 'flex:none' }, String(uses(l => l.act === a.id))))), h('button.btn', { style: 'margin-top:14px', onclick: () => actForm(null) }, icon('plus'), 'Nouvelle action')],
      listTab === 'places' && [[...P.places].sort().map(x => { const u = W.placeUse(P, x).length; return h('button.it', { onclick: () => placeForm(x) }, refDot('l:' + x), h('span', null, placeName(x), h('small', null, x)), h('span.dim.sm', { style: 'flex:none' }, String(u))); }),
        !P.places.length && h('p.dim', null, 'Un lieu, et si besoin une pièce. Il sert à déclencher une scène quand le joueur y entre, ou à l\'y emmener.'),
        h('button.btn', { style: 'margin-top:14px', onclick: () => placeForm(null) }, icon('plus'), 'Nouveau lieu'),
        h('p.dim.sm', { style: 'margin-top:12px' }, 'Chaque lieu doit exister sous le même identifiant dans le jeu, sinon Godot signalera une erreur.')],
      listTab === 'flags' && [flagNames().map(f => h('button.it', { onclick: () => menu(f, [...new Set([...(u.set[f] || []), ...(u.read[f] || [])])].map(id => ({ label: title(node(id)), sub: [u.set[f]?.has(id) && 'posé', u.read[f]?.has(id) && 'testé'].filter(Boolean).join(' et '), icon: 'go', fn: () => openEditor(id) }))) }, h('span', null, f, h('small', null, 'posé ' + (u.set[f]?.size || 0) + ' fois, testé ' + (u.read[f]?.size || 0) + ' fois')))), !flagNames().length && h('p.dim', null, 'Un jalon retient un fait (« a menti ») pour s\'en servir dans une condition. Ajoute-en un dans un nœud avec « Autre… ».')]));
}
function placeForm(old, done, preset) {
  const [a, b] = (old || preset || '').split(':'), u = old ? W.placeUse(P, old) : [];
  const loc = h('input', { value: a || '', placeholder: 'Bar', ...RAWKB, oninput: () => show() }), room = h('input', { value: b || '', placeholder: 'Cabine', ...RAWKB, oninput: () => show() });
  let color = old && (P.placeColors || {})[old] || '';
  const cols = h('div.chips'), drawCols = () => cols.replaceChildren(...W.PLACE_COLORS.map(k => h('button.sw' + (color === k ? '.on' : ''), { style: '--c:' + k, 'aria-label': 'Couleur ' + k, onclick: () => { color = k; drawCols(); } })), h('button.chip.sm' + (color && !W.PLACE_COLORS.includes(color) ? '.on' : ''), { onclick: () => ask('Couleur', color || '#', v => { if (/^#[0-9a-f]{6}$/i.test(v)) { color = v.toLowerCase(); drawCols(); } else toast('Attendu : #rrggbb'); }, { mono: true }) }, color && !W.PLACE_COLORS.includes(color) && dot(color), 'autre'));
  drawCols();
  let own = !!(old && (P.placeNames || {})[old]);
  const word = h('input', { value: old ? placeWord(old) : '', placeholder: 'arrière-salle', ...RAWKB, oninput: () => { own = !!word.value.trim(); } });
  const id = () => [W.slug(loc.value), W.slug(room.value)].filter(Boolean).join(':'), out = h('pre', { style: 'margin-top:14px' }), show = () => { out.textContent = id() || '…'; if (!own) word.value = (room.value || loc.value).trim().replace(/_/g, ' ').replace(/^./, c => c.toLowerCase()); }; show();
  const locs = [...new Set(P.places.map(x => x.split(':')[0]))];
  const s = sheet(old ? placeName(old) : 'Nouveau lieu', h('label.f', { style: 'margin-top:0' }, 'Lieu'), loc,
    !old && locs.length > 0 && h('div.chips', { style: 'margin-top:8px' }, locs.map(x => h('button.chip.sm', { onclick: () => { loc.value = x; show(); } }, pretty(x)))),
    h('label.f', null, 'Pièce (facultatif)'), room, h('label.f', null, 'Dans une phrase'), word, h('label.f', null, 'Couleur'), cols, out, h('p.dim.sm', { style: 'margin-top:8px' }, 'L\'identifiant utilisé dans le jeu.'),
    h('button.btn', { style: 'margin-top:8px', onclick: () => {
      const v = id(); if (!W.slug(loc.value)) return toast('Il manque le lieu');
      if (v !== old && P.places.includes(v)) return toast('Ce lieu existe déjà');
      if (!old) P.places.push(v); else if (v !== old) W.renamePlace(P, old, v);
      const nm = word.value.trim(); P.placeNames = P.placeNames || {}; if (nm && nm !== v.split(':').pop().replace(/_/g, ' ')) P.placeNames[v] = nm; else delete P.placeNames[v];
      if (color) (P.placeColors = P.placeColors || {})[v] = color;
      s.close(); commit(); paint(true); if (done) done(v);
    } }, old ? 'Enregistrer' : 'Ajouter'),
    old && h('button.btn.alt', { style: 'margin-top:8px', onclick: () => { s.close(); followFrom('l:' + old); } }, icon('plan'), 'Suivre sur le plan'),
    u.length > 0 && h('div', null, h('label.f', null, 'Utilisé dans'), u.map(n => h('button.it', { onclick: () => { s.close(); openEditor(n.id); } }, h('span', null, title(n)), icon('go')))),
    old && h('button.btn.danger', { onclick: () => { s.close(); sure('Retirer ' + placeName(old) + ' ?', u.length ? 'Il est encore utilisé dans ' + u.length + (u.length > 1 ? ' nœuds' : ' nœud') + '. Ces nœuds seront signalés.' : 'Aucun nœud ne l\'utilise.', 'Retirer', () => { P.places = P.places.filter(x => x !== old); W.dropTag(P, 'l:' + old); commit(); paint(true); }); } }, 'Retirer de la liste'));
  if (!old) loc.focus();
}
const pickPlace = (cur, ok) => pick('Quel lieu ?', [...P.places].sort().map(x => ({ id: x, name: placeName(x) })), cur, ok, { label: 'Nouveau lieu', fn: f => placeForm(null, f) });
function charForm(c, done, preset) {
  const isNew = !c, d = c ? { ...c, exprs: [...c.exprs] } : { name: preset || '', color: Object.keys(W.PALETTE)[P.chars.length % 5], exprs: [] };
  const nm = h('input', { value: d.name, placeholder: 'Prénom', autocapitalize: 'words' });
  const cols = h('div.chips'), drawCols = () => cols.replaceChildren(...Object.keys(W.PALETTE).map(k => h('button.chip' + (d.color === k ? '.on' : ''), { onclick: () => { d.color = k; drawCols(); } }, dot(W.PALETTE[k]), k)), h('button.chip' + (W.PALETTE[d.color] ? '' : '.on'), { onclick: () => ask('Couleur', W.PALETTE[d.color] ? '#' : d.color, v => { if (/^#[0-9a-f]{6}$/i.test(v)) { d.color = v.toLowerCase(); drawCols(); } else toast('Attendu : #rrggbb'); }, { mono: true }) }, !W.PALETTE[d.color] && dot(d.color), 'autre'));
  const ex = h('input', { value: d.exprs.join(', '), placeholder: 'neutre, triste, sourit', ...RAWKB }); drawCols();
  const s = sheet(isNew ? 'Nouveau personnage' : d.name, h('label.f', { style: 'margin-top:0' }, 'Nom affiché'), nm, h('label.f', null, 'Couleur'), cols, h('label.f', null, 'Expressions (facultatif)'), ex,
    h('button.btn', { style: 'margin-top:18px', onclick: () => {
      d.name = nm.value.trim(); if (!d.name) return toast('Il manque le nom');
      d.exprs = [...new Set(ex.value.split(',').map(W.slug).filter(x => x && !W.COMMANDS.includes(x)))];
      const old = !isNew && c.name !== d.name && c.name, hits = old ? W.countName(P, old) : 0;
      if (isNew) { let id = W.slug(d.name) || 'perso'; if (W.COMMANDS.includes(id) || /^\d/.test(id)) id = 'p_' + id; let k = 2, b = id; while (chr(id)) id = b + '_' + k++; c = { id, ...d }; P.chars.push(c); } else Object.assign(c, d);
      s.close(); commit(); paint(true); if (done) done(c);
      if (hits) sure('Remplacer dans les textes ?', '« ' + old + ' » est écrit ' + hits + ' fois dans l\'histoire. Le remplacer par « ' + d.name + ' » ?', 'Remplacer', () => { W.replaceName(P, old, d.name); commit(); toast('Remplacé ' + hits + ' fois'); }, true);
    } }, isNew ? 'Ajouter' : 'Enregistrer'),
    !isNew && h('button.btn.alt', { style: 'margin-top:8px', onclick: () => { s.close(); followFrom('c:' + c.id); } }, icon('plan'), 'Suivre sur le plan'),
    !isNew && h('button.btn.danger', { onclick: () => { const k = uses(l => l.who === c.id && l.t !== 'tel'); s.close(); sure('Supprimer ' + c.name + ' ?', k ? k + ' lignes l\'utilisent encore : elles seront signalées en erreur.' : 'Aucune ligne ne l\'utilise.', 'Supprimer', () => { P.chars = P.chars.filter(x => x !== c); W.dropTag(P, 'c:' + c.id); commit(); paint(true); }); } }, 'Supprimer'));
  if (isNew) nm.focus();
}
function actForm(a, done) {
  const isNew = !a; let mode = a && a.code && !/^evenement /.test(a.code) ? 'code' : 'ev';
  const nm = h('input', { value: a ? a.name : '', placeholder: 'S\'assoit au bar', oninput: () => draw() });
  const cd = h('textarea.mono', { value: a && mode === 'code' ? a.code : '', rows: 2, placeholder: 'montre {perso} triste', ...RAWKB, oninput: () => grow(cd) });
  const seg = h('div.seg', { style: 'margin:14px 0 10px' }), box = h('div');
  const auto = () => a && a.code && /^evenement /.test(a.code) ? a.code : 'evenement {perso}.' + (W.slug(nm.value) || 'action');
  const draw = () => {
    seg.replaceChildren(...[['ev', 'Événement Godot'], ['code', 'Commande .wall']].map(([k, t]) => h('button' + (mode === k ? '.on' : ''), { onclick: () => { mode = k; draw(); } }, t)));
    box.replaceChildren(...(mode === 'ev' ? [h('pre', null, auto()), h('p.dim.sm', { style: 'margin-top:8px' }, 'Le script annonce l\'action, la mise en scène reste dans Godot.')] : [cd, h('p.dim.sm', { style: 'margin-top:8px' }, '{perso} est remplacé par le personnage choisi dans le nœud.')]));
  };
  const s = sheet(isNew ? 'Nouvelle action' : a.name, h('label.f', { style: 'margin-top:0' }, 'Nom de l\'action'), nm, seg, box,
    h('button.btn', { style: 'margin-top:12px', onclick: () => {
      const name = nm.value.trim(); if (!name) return toast('Il manque le nom');
      const code = mode === 'ev' ? auto() : cd.value.trim(); if (!code) return toast('Il manque la commande');
      if (isNew) { a = { id: W.uid(), name, code }; P.acts.push(a); } else Object.assign(a, { name, code });
      s.close(); commit(); paint(true); if (done) done(a);
    } }, isNew ? 'Ajouter' : 'Enregistrer'),
    !isNew && h('button.btn.danger', { onclick: () => { const k = uses(l => l.act === a.id); s.close(); sure('Supprimer cette action ?', k ? k + ' lignes l\'utilisent encore : elles seront signalées en erreur.' : 'Aucune ligne ne l\'utilise.', 'Supprimer', () => { P.acts = P.acts.filter(x => x !== a); commit(); paint(true); }); } }, 'Supprimer'));
  draw(); if (isNew) nm.focus();
}

/* ---------- Lire ---------- */
let play = null;
const readKey = () => 'fil-lecture:' + idx.cur;
let details = false;
const mode = window.Lecteur.mode, setMode = window.Lecteur.setMode;
function startPlay(id, inputs) { play = { id, inputs: inputs || [], fresh: !(inputs && inputs.length) }; view = 'play'; paint(true); }
/** Rejoue tous les choix depuis le départ : le récit suit donc toujours la dernière version du texte. */
function replay(stay) {
  if (!node(play.id)) { play = null; return drawPlay(); }
  begin(play);
  drawPlay(stay);
}
function readHome() {
  const st = P.nodes.filter(n => n.trig && n.trig.debut), first = st.length ? st : P.nodes.slice(0, 1);
  let sv = null; try { sv = JSON.parse(localStorage.getItem(readKey())); } catch (e) {}
  const go = sv && node(sv.id) && sv.inputs.length > 0;
  return h('div.page', null, h('h1', null, 'Lire'), h('p.dim', null, P.name),
    P.nodes.length ? h('div.stack', null,
      h('div.seg', { style: 'margin:4px 0 6px' }, [[false, 'Tout le texte'], [true, 'Au fil de la lecture']].map(([k, t]) => h('button' + (mode.prog === k ? '.on' : ''), { 'aria-pressed': String(mode.prog === k), onclick: () => { setMode({ prog: k }); drawPlay(); } }, t))),
      go && h('button.btn', { onclick: () => startPlay(sv.id, sv.inputs) }, icon('play'), 'Reprendre la lecture'),
      first.map(n => h('button.btn' + (go ? '.alt' : ''), { onclick: () => startPlay(n.id) }, !go && icon('play'), first.length > 1 ? 'Lire : ' + title(n) : 'Lire depuis le début')),
      h('button.btn.alt', { onclick: () => pickNode('Commencer à', n => startPlay(n.id)) }, 'Commencer à un nœud précis')) : h('p', null, 'Cette histoire est encore vide. Crée un premier nœud dans le plan.'),
    (idx.list.length > 1 || !idx.list.some(e => e.demo)) && h('h2', null, 'Autres histoires'),
    h('div', null, idx.list.filter(e => e.id !== idx.cur).map(e => h('button.it', { onclick: () => switchTo(e.id) }, icon('text'), h('span', null, e.name))),
      !idx.list.some(e => e.demo) && h('button.it', { onclick: () => openExample(() => startPlay(P.nodes[0].id)) }, icon('play'), h('span', null, 'Lire l\'exemple', h('small', null, 'La dernière rame, une courte histoire à six fins')))));
}
function drawPlay(stay) {
  if (!play) return $('#view').replaceChildren(readHome());
  try { localStorage.setItem(readKey(), JSON.stringify({ id: play.id, inputs: play.inputs })); } catch (e) {}
  const old = $('.read'), y = old ? old.scrollTop : 0;
  const { ps, tops, pick, live } = scene(play, details);
  const back = () => { play.inputs.pop(); play.rev = null; replay(); }, again = () => { play.inputs = []; play.fresh = true; replay(); };
  const w = play.wait, todo = play.S.todo;
  const end = w ? h('div.choices' + (w.ph ? '.reply' : ''), null, w.ph && h('div.dim.sm', null, 'Répondre à ' + contact(w.ph)), w.bub && h('div.dim.sm', { style: 'padding-bottom:8px' }, 'Pensées'), w.mom && w.mom.dur > 0 && h('div.tbar', { 'aria-hidden': 'true' }, h('i')),
      w.opts.map((o, i) => h('button.opt' + (o.life ? '.timed' : '') + (w.ph && o.mute ? '.act' : '') + (o.seen ? '.seen' : '') + (o.wait ? '.soft' : '') + (o.tint ? '.t-' + o.tint : ''), { onclick: () => { pickOpt(play, i); drawPlay(); } }, h('span', null, inked(o.text)))))
    : h('div.choices.stack', null, h('p.endw', null, todo ? 'La suite est à écrire' : 'Fin'),
      todo && h('button.btn', { onclick: () => openEditor(play.S.at) }, icon('pen'), 'Écrire la suite'),
      play.inputs.length > 0 && h('button.btn' + (todo ? '.alt' : ''), { onclick: back }, 'Changer le dernier choix'),
      h('button.btn.alt', { onclick: again }, 'Relire depuis le début'));
  const btn = (i, t, fn, off) => h('button', { onclick: fn, 'aria-label': t, disabled: off }, icon(i));
  const pg = h('div.page.read', null, h('div.log', null, tops), live, end);
  $('#view').replaceChildren(h('div.rbar', null,
    btn('x', 'Quitter la lecture', () => { play = null; drawPlay(); }), h('span', null, title(node(play.S.at))),
    btn('undo', 'Revenir au choix précédent', back, !play.inputs.length),
    btn('pen', 'Modifier ce passage', () => openEditor(play.S.at)),
    btn('more', 'Options de lecture', () => menu('Lecture', [
      { label: mode.prog ? 'Afficher tout le texte d\'un coup' : 'Écrire le texte au fil de la lecture', sub: mode.prog ? 'Jusqu\'au choix suivant' : 'Phrase par phrase, comme dans le jeu', icon: 'text', fn: () => { setMode({ prog: !mode.prog }); if (mode.prog) play.fresh = true; drawPlay(!mode.prog); } },
      { label: details ? 'Masquer les détails techniques' : 'Afficher les détails techniques', sub: 'Jalons, émotions, commandes', icon: 'list', fn: () => { details = !details; drawPlay(true); } },
      { label: 'Voir ce nœud sur le plan', icon: 'plan', fn: () => { const n = node(play.S.at); view = 'plan'; fileId = n.file; paint(true); goTo(n); } },
      { label: 'Partager en lecture', icon: 'out', fn: shareRead },
      { label: 'Relire depuis le début', icon: 'loop', fn: again }]))), pg);
  pg.scrollTop = stay ? y : pick ? pick.getBoundingClientRect().top - pg.getBoundingClientRect().top - (pick.closest('.phone') ? 160 : 60) : 0;
  const from = revealFrom(play, ps, pick); if (from >= 0) reveal(play, pg, ps, [live, end], from);
  timing(play, end, stay ? [] : ps.slice(pick ? ps.indexOf(pick) + 1 : 0), i => { pickOpt(play, i); drawPlay(); });
}

/* ---------- Partager en lecture ---------- */
const readURL = () => new URL('lire.html', location.href).href;
function shareRead() {
  const st = P.nodes.filter(n => n.trig && n.trig.debut);
  if (!P.nodes.length) return toast('L\'histoire est encore vide');
  if (st.length === 1) return shareFrom(st[0].id);
  pickNode('Où commence la lecture ?', n => shareFrom(n.id));
}
async function shareFrom(id) {
  const d = window.Lecteur.readable(P, id), url = readURL() + '#' + await window.Lecteur.pack(d), long = url.length > 16000;
  const left = P.nodes.length - d.nodes.length, name = (W.slug(P.name) || 'histoire') + '.html';
  const send = async () => { if (navigator.share && isIOS) { try { await navigator.share({ title: P.name, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(url); };
  const s = sheet('Partager « ' + P.name + ' » en lecture',
    h('p', null, d.nodes.length + (d.nodes.length > 1 ? ' nœuds, ' : ' nœud, ') + 'lisibles avec les choix, sans l\'éditeur. Tes notes et la mise en scène n\'y sont pas.', left > 0 && ' ' + left + (left > 1 ? ' nœuds inaccessibles depuis ce début sont laissés de côté.' : ' nœud inaccessible depuis ce début est laissé de côté.')),
    !long && h('button.btn', { onclick: () => { s.close(); send(); } }, icon('link'), 'Envoyer un lien'),
    long && h('div.tip', null, 'Cette histoire est trop longue pour tenir dans un lien. Envoie le fichier.'),
    h('button.btn' + (long ? '' : '.alt'), { style: 'margin-top:8px', onclick: () => { s.close(); fileRead(d, name); } }, icon('out'), 'Envoyer un fichier'),
    h('p.dim.sm', { style: 'margin-top:12px' }, 'Le lien s\'ouvre d\'un toucher et contient toute l\'histoire. Le fichier s\'ouvre sur ordinateur ; sur iPhone, il se lit en passant par ', h('span', { style: 'overflow-wrap:anywhere' }, readURL()), '.'),
    h('p.dim.sm', null, 'Un partage est une photo de l\'histoire : après une modification, renvoie-le.'));
}
async function fileRead(d, name) {
  try {
    const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.text(); };
    const [css, a, b, c] = await Promise.all(['style.css', 'wall.js', 'lecteur.js', 'lire.js'].map(get)), js = t => t.replace(/<\/(script)/gi, '<\\/$1');
    const esc = t => t.replace(/[&<>"]/g, x => '&#' + x.charCodeAt(0) + ';');
    const html = '<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>' + esc(P.name) + '</title><style>' + css + '</style></head><body><main id="view"></main><noscript><div class="page"><h1>' + esc(P.name) + '</h1><p>Cet aperçu ne permet pas de choisir. Enregistre ce fichier, ouvre <a href="' + readURL() + '">' + readURL() + '</a> dans Safari, puis choisis-le.</p></div></noscript><script type="application/json" id="histoire">' + JSON.stringify(d).replace(/</g, '\\u003c') + '</' + 'script>' + [a, b, c].map(t => '<script>' + js(t) + '</' + 'script>').join('') + '</body></html>';
    share([{ path: name, text: html }], 'text/html');
  } catch (e) { toast('Fichier impossible à créer : ' + e.message); }
}

/* ---------- Exporter, importer ---------- */
async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copié'); } catch (e) { const a = h('textarea', { value: t, style: 'position:fixed;left:-999px' }); document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); toast(ok ? 'Copié' : 'Copie refusée : sélectionne le texte à la main'); } }
function code(name, t) { sheet(name, h('pre', null, t), h('button.btn', { style: 'margin-top:12px', onclick: () => copy(t) }, icon('copy'), 'Copier')); }
function outFiles() { const o = P.files.filter(f => P.nodes.some(n => n.file === f.id) || f.header).map(f => ({ path: f.path, text: W.writeFile(P, f), f })); if (P.chars.length) o.push({ path: P.persoPath, text: W.writeCharacters(P) }); return o; }
const baseName = p => p.split('/').pop();
async function share(list, type) {
  const fs = list.map(o => new File([o.data || o.text], baseName(o.path), { type: type || 'application/octet-stream' }));
  if (navigator.canShare && navigator.canShare({ files: fs })) { try { await navigator.share({ files: fs }); } catch (e) { if (e.name !== 'AbortError') fs.forEach(save); } return; }
  fs.forEach(save);
}
function save(f) { const u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); }
/** Archive .zip sans compression : garde l'arborescence story/… */
function zip(list) {
  const T = Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const enc = new TextEncoder(), parts = [], dir = []; let off = 0;
  const now = new Date(), dt = [(now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()];
  list.forEach(o => {
    const name = enc.encode(o.path), d = enc.encode(o.text); let c = ~0; for (const b of d) c = T[(c ^ b) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const hd = (sig, extra) => { const v = new DataView(new ArrayBuffer(sig ? 46 : 30)); let p = 0; const w = (x, s) => { s === 4 ? v.setUint32(p, x, true) : v.setUint16(p, x, true); p += s; }; w(sig ? 0x02014b50 : 0x04034b50, 4); if (sig) w(20, 2); w(20, 2); w(0x800, 2); w(0, 2); w(dt[0], 2); w(dt[1], 2); w(c, 4); w(d.length, 4); w(d.length, 4); w(name.length, 2); w(0, 2); if (sig) { w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(extra, 4); } return new Uint8Array(v.buffer); };
    parts.push(hd(0), name, d); dir.push(hd(1, off), name); off += 30 + name.length + d.length;
  });
  const dl = dir.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, dl, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...dir, new Uint8Array(e.buffer)]);
}
async function readFiles(fs) {
  const got = await Promise.all([...fs].map(async f => ({ name: f.name.replace(/\.txt$/i, ''), text: await f.text() })));
  const js = got.find(g => /\.json$/i.test(g.name) || g.text.trim().startsWith('{'));
  if (js) {
    let p; try { p = JSON.parse(js.text); } catch (e) {}
    if (!p || !isProject(p)) return toast('Ce n\'est pas une sauvegarde de Fil');
    if (!P.nodes.length) { setProject(p); view = 'plan'; paint(true); return home(); }
    return menu('« ' + p.name + ' », ' + p.nodes.length + ' nœuds', [
      { label: 'Ajouter comme nouveau projet', sub: 'Ne touche pas au projet ouvert', icon: 'plus', fn: () => { view = 'plan'; addProject(p); } },
      { label: 'Remplacer « ' + P.name + ' »', sub: 'Ses ' + P.nodes.length + ' nœuds actuels disparaissent', icon: 'loop', danger: true, fn: () => { setProject(p); view = 'plan'; paint(true); home(); } }]);
  }
  importWall(got);
}
function importWall(got) {
  const known = n => [P.persoPath, ...P.files.map(f => f.path)].find(p => baseName(p) === n);
  got.forEach(g => { if (!/\.wall$/i.test(g.name)) g.name += '.wall'; g.path = known(g.name) || 'story/' + g.name; });
  const go = () => { try { let f; got.sort((a, b) => /^===/m.test(a.text) - /^===/m.test(b.text)).forEach(g => { const r = W.importFile(P, g.path, g.text); if (r.file) f = r.file; }); if (f) { fileId = f; view = 'plan'; } commit(); paint(true); home(); toast(got.length > 1 ? got.length + ' fichiers importés' : 'Importé'); } catch (e) { toast('Fichier illisible : ' + e.message); P = JSON.parse(last); } };
  const clash = got.filter(g => P.files.some(f => f.path === g.path && P.nodes.some(n => n.file === f.id)));
  if (clash.length) sure('Remplacer ' + clash.map(g => baseName(g.path)).join(', ') + ' ?', 'Le contenu importé prend la place de la version dans l\'app.', 'Remplacer', go); else go();
}
function pasteForm() {
  const nm = h('input.mono', { placeholder: 'intro_001.wall', value: baseName(file(fileId).path), ...RAWKB }), t = h('textarea.mono', { rows: 9, placeholder: '=== intro.001\n…', style: 'overflow:auto', ...RAWKB });
  const s = sheet('Coller un .wall', h('label.f', { style: 'margin-top:0' }, 'Nom du fichier'), nm, h('label.f', null, 'Contenu'), t, h('button.btn', { style: 'margin-top:14px', onclick: () => { if (!t.value.trim() || !nm.value.trim()) return toast('Il manque le nom ou le contenu'); s.close(); importWall([{ name: nm.value.trim(), text: t.value }]); } }, 'Importer'));
}
function exportPage() {
  const probs = W.check(P), errs = probs.filter(e => e.lvl === 'err'), todo = probs.filter(e => e.lvl !== 'err'), fs = outFiles();
  const inp = h('input', { type: 'file', multiple: true, hidden: true, onchange: () => { readFiles(inp.files); inp.value = ''; } });
  const prob = e => h('button.warn' + (e.lvl === 'err' ? '.err' : ''), { onclick: () => e.node && openEditor(e.node) }, h('i'), h('span', null, e.msg, e.node && node(e.node) && h('small', null, title(node(e.node)))));
  return h('div.page', null, h('h1', null, 'Exporter'),
    inClaude && h('div.tip', { style: 'margin-top:10px' }, 'Aperçu dans Claude : seule la copie marche ici. Le partage de fichiers et le mode hors ligne viennent avec l\'app installée.'),
    !fs.length && h('p.dim', null, 'Rien à exporter pour l\'instant.'),
    errs.length ? h('div', null, h('h2', { style: 'color:var(--err)' }, errs.length + (errs.length > 1 ? ' erreurs' : ' erreur') + ' à corriger avant Godot'), errs.map(prob)) : fs.length ? h('p.dim', null, 'Aucune erreur. Les bulles et ce qui se passe derrière le mur sont écrits en commentaires (lignes « #| ») : le jeu les ignore, tu les places dans Godot.') : null,
    h('div', { style: 'margin-top:14px' }, fs.map(o => h('div.file', null, h('b', null, o.path), h('div.row', null, h('button.btn.alt', { onclick: () => code(baseName(o.path), o.text) }, 'Voir'), h('button.btn.alt', { onclick: () => copy(o.text) }, 'Copier'), !inClaude && h('button.btn.alt', { onclick: () => share([o]) }, 'Partager'))))),
    fs.length > 1 && !inClaude && h('button.btn', { onclick: () => share([{ path: 'story.zip', data: zip(fs) }], 'application/zip') }, icon('out'), 'Tout partager (.zip)'),
    todo.length ? h('details', null, h('summary', null, todo.length + (todo.length > 1 ? ' points' : ' point') + ' à revoir'), todo.map(prob)) : null,
    P.nodes.length > 0 && !inClaude && [h('h2', null, 'Faire lire'), h('p.dim.sm', null, 'Envoie ton histoire à quelqu\'un : il la lit et choisit, sans pouvoir la modifier.'), h('button.btn.alt', { onclick: shareRead }, icon('play'), 'Partager en lecture')],
    h('h2', null, 'Importer'), inp,
    h('div.row', null, h('button.btn.alt', { onclick: () => inp.click() }, 'Fichiers'), h('button.btn.alt', { onclick: pasteForm }, 'Coller du texte')),
    h('p.dim.sm', { style: 'margin-top:8px' }, 'Des .wall, personnages.wall compris, ou une sauvegarde .json.'),
    h('h2', null, 'Sauvegarde'),
    h('p.dim.sm', null, 'Tout reste sur ce téléphone. Supprimer l\'app efface l\'histoire : garde une copie de temps en temps.'),
    h('button.btn.alt', { onclick: () => { const t = JSON.stringify(P, null, 1); inClaude ? copy(t) : share([{ path: W.slug(P.name) + '-sauvegarde.json', text: t }], 'application/json'); } }, inClaude ? 'Copier la sauvegarde' : 'Enregistrer une sauvegarde'),
    h('div', { style: 'margin-top:14px' }, toggle('Garder la position des nœuds dans les .wall', P.keepPos, v => { P.keepPos = v; commit(); })),
    h('button.btn.danger', { onclick: () => sure('Repartir de zéro ?', '« ' + P.name + ' » est vidé, sans retour possible. Les autres projets ne bougent pas.', 'Tout effacer', () => { setProject(W.newProject(P.name)); view = 'plan'; paint(true); }) }, 'Repartir de zéro'));
}

/* ---------- Navigation ---------- */
function paint(full) {
  const errs = W.check(P).filter(e => e.lvl === 'err').length;
  $('#tabs').replaceChildren(...[['plan', 'Plan', 'plan'], ['lists', 'Listes', 'list'], ['play', 'Lire', 'play'], ['export', 'Exporter', 'out']].map(([k, t, i]) => h('button', { 'aria-current': view === k ? 'page' : null, onclick: () => { if (view === k && k !== 'plan') return; view = k; paint(true); } }, icon(i), t, k === 'export' && errs ? h('span.badge', null, String(errs)) : null)));
  if (view === 'plan') { if (full || !stage || !stage.isConnected) buildPlan(); else drawPlan(); }
  else if (full || view !== 'play') {
    const pg = $('#view .page'), y = pg ? pg.scrollTop : 0;
    if (view === 'play') play ? replay() : drawPlay(); else { const n = view === 'lists' ? listsPage() : exportPage(); $('#view').replaceChildren(n); if (!full) n.scrollTop = y; }
  }
}
if (window.visualViewport) { const f = () => document.body.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop) + 'px'); visualViewport.addEventListener('resize', f); visualViewport.addEventListener('scroll', f); }

(async () => {
  idx = await newest(IDX, x => Array.isArray(x.list) && x.list.length > 0) || idx;
  let p = await newest(pkey(idx.cur), isProject);
  if (!p) for (const e of idx.list) { p = await newest(pkey(e.id), isProject); if (p) { idx.cur = e.id; break; } }
  adopt(p || W.newProject()); if (p) saveIdx(); paint(true); home();
  window.FIL = { get P() { return P; }, setProject };
  if (!inClaude && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('Mise à jour prête : ferme puis rouvre l\'app'); });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
}
