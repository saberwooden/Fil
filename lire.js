/* Page de lecture seule. L'histoire vient du lien (après le #), du fichier
   lui-même, ou d'un fichier choisi. Rien n'est envoyé à un serveur. */
(() => {
'use strict';
let P = null, play = null, key = '';
const L = window.Lecteur(() => P), { h, inked, begin, choose, story, bands } = L, view = document.getElementById('view');
const hash = s => { let a = 5381; for (let i = 0; i < s.length; i++) a = (a * 33 ^ s.charCodeAt(i)) >>> 0; return a.toString(36); };

function open(d) {
  P = window.Lecteur.revive(d); document.title = P.name; key = 'fil-lu:' + hash(JSON.stringify(d));
  let inputs = []; try { const v = JSON.parse(localStorage.getItem(key)); if (Array.isArray(v)) inputs = v; } catch (e) {}
  inputs.length ? cover(inputs) : start([]);
}
function start(inputs) { play = { id: P.start, inputs }; begin(play); draw(); }
function cover(inputs) {
  view.replaceChildren(h('div.page.stack', { style: 'align-content:center' }, h('h1', { style: 'margin-bottom:14px' }, P.name),
    h('button.btn', { onclick: () => start(inputs) }, 'Reprendre la lecture'), h('button.btn.alt', { onclick: () => start([]) }, 'Recommencer')));
}
function draw() {
  try { localStorage.setItem(key, JSON.stringify(play.inputs)); } catch (e) {}
  const { ps, pick } = story(play.log, false), w = play.wait;
  const back = () => { play.inputs.pop(); begin(play); draw(); }, again = () => start([]);
  const end = w ? h('div.choices', null, w.opts.map((o, i) => h('button.opt' + (o.seen ? '.seen' : '') + (o.wait ? '.soft' : '') + (o.tint ? '.t-' + o.tint : ''), { onclick: () => { play.inputs.push(i); choose(play, i); draw(); } }, h('span', null, inked(o.text)))))
    : h('div.choices.stack', null, h('p.endw', null, play.S.todo ? 'À suivre…' : 'Fin'), play.inputs.length > 0 && h('button.btn', { onclick: back }, 'Changer le dernier choix'), h('button.btn.alt', { onclick: again }, 'Relire depuis le début'));
  const pg = h('div.page.read', null, h('div.log', null, !play.inputs.length && h('h1', { style: 'margin-bottom:20px' }, P.name), ps), end);
  view.replaceChildren(h('div.rbar', null, h('span', { style: 'text-align:left;padding-left:12px' }, P.name), play.inputs.length > 0 && h('button', { style: 'width:auto;padding:0 12px;font-weight:700;color:var(--accent)', onclick: back }, 'Revenir')), pg);
  const lg = pg.querySelector('.log'); bands(lg, ps, play.log); pg.scrollTop = pick ? lg.offsetTop + pick.offsetTop - 60 : 0;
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
