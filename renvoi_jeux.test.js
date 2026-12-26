'use strict';
/* ============================================================================
 * CASINO, PARIS ET JEUX RETIRES — CHAQUE PAGE RENVOIE, NE TOMBE PAS EN 404 (26/12/2026)
 *
 * Demande du proprietaire : « supprime le casino, les paris sportifs, les jeux ».
 * Meme convention que les pages IA retirees (essai_renvoi.js) : une adresse a pu
 * etre partagee (Telegram, X), donc une page retiree ne tombe pas en 404 — elle
 * RENVOIE vers l'accueil (index.html), en gardant `?query` et l'ancre. Ce que
 * l'essai tient, pour chacune des 18 pages :
 *   1. un renvoi et rien d'autre : anglais, noindex, canonique vers index.html,
 *      meta refresh (sans JavaScript) + location.replace qui garde ?query et ancre,
 *      un seul lien texte en anglais, aucun script/style/film charge, < 2500 signes ;
 *   2. plus aucun chemin n'y mene : absente du sitemap, et aucune page du site ne
 *      porte un <a href> vers elle.
 * ==========================================================================*/
const fs = require('fs'), path = require('path');
const SITE = __dirname;
const DOMAINE = 'https://swoleeswoge.dog';
const CIBLE = 'index.html';
const lis = (f) => fs.readFileSync(path.join(SITE, f), 'utf8');

const RETIREES = ['swoge_casino', 'swoge_blackjack', 'swoge_poker', 'swoge_bonanza', 'roulette',
  'plinko', 'crash', 'swoge_spin', 'boulier', 'games', 'swogebet', 'connect4', 'dames', 'morpion',
  'morpion_fantome', 'swoge_smash', 'dernier_chiffre', 'swoge_polymarket'].map((p) => p + '.html');

let n = 0, rates = 0;
const ok = (c, m) => { n++; if (c) console.log('  ok   ' + m); else { rates++; console.log('  RATE ' + m); } };

console.log('-- 1. chaque page retiree est un renvoi, rien d autre --');
for (const f of RETIREES) {
  const s = lis(f);
  ok(/<html lang="en">/.test(s), f + ' : page en anglais');
  ok(/<meta name="robots" content="noindex[^"]*">/.test(s), f + ' : hors des moteurs (noindex)');
  ok(s.includes('<link rel="canonical" href="' + DOMAINE + '/' + CIBLE + '">'), f + ' : canonique vers ' + CIBLE);
  ok(s.includes('<meta http-equiv="refresh" content="0; url=' + CIBLE + '">'), f + ' : meta refresh vers ' + CIBLE + ' (sans JavaScript)');
  ok(s.includes('location.replace("' + CIBLE + '" + location.search + location.hash)'), f + ' : location.replace garde ?query et #ancre');
  const liens = [...s.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)];
  ok(liens.length === 1 && liens[0][1] === CIBLE && /^[\x20-\x7E]+$/.test(liens[0][2]),
     f + ' : un seul lien texte en anglais, vers ' + CIBLE);
  const corps = (s.match(/<body[^>]*>([\s\S]*?)<\/body>/) || ['', ''])[1].replace(/<[^>]+>/g, '');
  ok(/retired|moved/i.test(corps) && !/\b(la|le|les|vers|est|elle)\b/.test(corps), f + ' : le texte montre est en anglais');
  ok(!/<script[^>]+src=|<link[^>]+stylesheet|<video|<iframe/.test(s), f + ' : aucun script, style ou film charge');
  ok(s.length < 2500, f + ' : ' + s.length + ' signes, un renvoi et pas une page');
}

console.log('\n-- 2. plus aucun chemin n y mene --');
const sitemap = lis('sitemap.xml');
for (const f of RETIREES) ok(!sitemap.includes('/' + f + '<'), f + ' : absente du sitemap');
const autres = fs.readdirSync(SITE).filter((x) => x.endsWith('.html') && !RETIREES.includes(x));
for (const f of RETIREES) {
  const re = new RegExp('<a [^>]*href=["\']' + f.replace(/\./g, '\\.') + '(?:[?#][^"\']*)?["\']');
  const qui = autres.filter((x) => re.test(lis(x)));
  ok(qui.length === 0, f + ' : aucune page du site n y renvoie par un lien' + (qui.length ? ' [' + qui.join(', ') + ']' : ' (' + autres.length + ' pages relues)'));
}

console.log(`\nrenvoi_jeux.test.js : ${n} verifications, ${rates} echec(s)`);
process.exit(rates ? 1 : 0);
