/* Page de lecture seule. L'histoire vient du lien (après le #), du fichier
   lui-même, ou d'un fichier choisi. Rien n'est envoyé à un serveur. */
(() => {
'use strict';
let P = null, play = null, key = '';
const L = window.Lecteur(() => P), { contact, h, inked, begin, pickOpt, scene, reveal, revealFrom, timing } = L, view = document.getElementById('view');
const hash = s => { let a = 5381; for (let i = 0; i < s.length; i++) a = (a * 33 ^ s.charCodeAt(i)) >>> 0; return a.toString(36); };

function open(d) {
  P = window.Lecteur.revive(d); document.title = P.name; key = 'fil-lu:' + hash(JSON.stringify(d));
  if (d.prog && !mode.own) mode.prog = true;      // l'auteur a choisi cet affichage ; le lecteur peut en changer
  let inputs = []; try { const v = JSON.parse(localStorage.getItem(key)); if (Array.isArray(v)) inputs = v; } catch (e) {}
  inputs.length ? cover(inputs) : start([]);
}
const { mode, setMode } = window.Lecteur;
function start(inputs) { play = { id: P.start, inputs, fresh: !inputs.length }; begin(play); draw(); }
function cover(inputs) {
  view.replaceChildren(h('div.page.stack', { style: 'align-content:center' }, h('h1', { style: 'margin-bottom:14px' }, P.name),
    h('button.btn', { onclick: () => start(inputs) }, 'Reprendre la lecture'), h('button.btn.alt', { onclick: () => start([]) }, 'Recommencer')));
}
function draw() {
  try { localStorage.setItem(key, JSON.stringify(play.inputs)); } catch (e) {}
  const { ps, tops, pick, live } = scene(play, false), w = play.wait;
  const back = () => { play.inputs.pop(); play.rev = null; begin(play); draw(); }, again = () => start([]);
  const end = w ? h('div.choices' + (w.ph ? '.reply' : ''), null, w.ph && h('div.dim.sm', null, 'Répondre à ' + contact(w.ph)), w.mom && w.mom.dur > 0 && h('div.tbar', { 'aria-hidden': 'true' }, h('i')), w.opts.map((o, i) => h('button.opt' + (o.life ? '.timed' : '') + (w.ph && o.mute ? '.act' : '') + (o.seen ? '.seen' : '') + (o.wait ? '.soft' : '') + (o.tint ? '.t-' + o.tint : ''), { onclick: () => { pickOpt(play, i); draw(); } }, h('span', null, inked(o.text)))))
    : h('div.choices.stack', null, h('p.endw', null, play.S.todo ? 'À suivre…' : 'Fin'), play.inputs.length > 0 && h('button.btn', { onclick: back }, 'Changer le dernier choix'), h('button.btn.alt', { onclick: again }, 'Relire depuis le début'));
  const pg = h('div.page.read', null, h('div.log', null, !play.inputs.length && h('h1', { style: 'margin-bottom:20px' }, P.name), tops), live, end);
  view.replaceChildren(h('div.rbar', null, h('span', { style: 'text-align:left;padding-left:12px' }, P.name), h('button', { style: 'width:auto;padding:0 12px;font-weight:700;color:var(--accent)', onclick: () => { setMode({ prog: !mode.prog }); if (mode.prog) play.fresh = true; draw(); } }, mode.prog ? 'Tout le texte' : 'Au fil'), play.inputs.length > 0 && h('button', { style: 'width:auto;padding:0 12px;font-weight:700;color:var(--accent)', onclick: back }, 'Revenir')), pg);
  pg.scrollTop = pick ? pick.getBoundingClientRect().top - pg.getBoundingClientRect().top - (pick.closest('.phone') ? 160 : 60) : 0;
  const from = revealFrom(play, ps, pick); if (from >= 0) reveal(play, pg, ps, [live, end], from);
  timing(play, end, ps.slice(pick ? ps.indexOf(pick) + 1 : 0), i => { pickOpt(play, i); draw(); });
}
function choosePage(msg) {
  const inp = h('input', { type: 'file', hidden: true, onchange: async () => {
    try {
      const t = await inp.files[0].text(), m = /<script type="application\/json" id="histoire">([\s\S]*?)<\/script>/.exec(t), d = JSON.parse(m ? m[1] : t);
      const full = !m && Array.isArray(d.files) && Array.isArray(d.nodes) && d.nodes.length;      // une sauvegarde de Fil se lit aussi
      open(full ? window.Lecteur.readable(d, (d.nodes.find(n => n.trig && n.trig.debut) || d.nodes[0]).id) : d);
    } catch (e) { choosePage('Ce fichier ne contient pas d\'histoire lisible.'); }
  } });
  view.replaceChildren(h('div.page', null, h('h1', null, 'Lire une histoire'), msg && h('div.tip', { style: 'margin-top:12px' }, msg), h('p.dim', null, 'Choisis le fichier que tu as reçu. Il reste sur ton appareil.'), inp, h('button.btn', { onclick: () => inp.click() }, 'Choisir le fichier')));
}
async function boot() {
  const own = document.getElementById('histoire'), s = location.hash.slice(1);
  try { if (own) return open(JSON.parse(own.textContent)); if (s) return open(await window.Lecteur.unpack(s)); }
  catch (e) { return choosePage('Ce lien est incomplet ou abîmé. Demande à la personne de le renvoyer, ou utilise le fichier.'); }
  choosePage();
}
addEventListener('hashchange', boot);
boot();
})();
