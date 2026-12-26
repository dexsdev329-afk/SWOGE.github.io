'use strict';
/* LES LIENS MUETS (28/09/2026) : sur l'accueil et le Casino, `a[href]{pointer-events:none}`
   eteint tout lien sans `.vif`. Six entrees du menu y etaient mortes — signale par le
   proprietaire (« des pages ne sont pas cliquables via certaines pages »). Ici, un VRAI
   navigateur : aucun lien visible de ces pages n'est muet, et chaque entree du menu recoit
   le clic a son centre (rien par-dessus), sur ordinateur et sur telephone. */
const fs = require('fs'), path = require('path'), http = require('http');
const SITE = __dirname;
let chromium = null;
try { chromium = require('playwright').chromium; } catch (e) {}
let n = 0, rates = 0;
const ok = (c, m) => { n++; if (c) console.log('  ok   ' + m); else { rates++; console.log('  RATE ' + m); } };
(async () => {
  if (!chromium) { console.log('playwright absent : essai ignore'); return; }
  const srv = http.createServer((q, r) => { const f = path.join(SITE, decodeURIComponent(q.url.split('?')[0]));
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); }); });
  await new Promise((s) => srv.listen(0, '127.0.0.1', s));
  const port = srv.address().port, nav = await chromium.launch();
  const PAGES = fs.readdirSync(SITE).filter((f) => f.endsWith('.html') && /a\[href\], button\{ *pointer-events:none/.test(fs.readFileSync(path.join(SITE, f), 'utf8')));
  /* 26/12/2026 : le Casino (games.html) est retire — devenu un renvoi. L accueil
     reste la page qui eteint ses liens par defaut. */
  ok(PAGES.includes('index.html'), 'les pages qui eteignent leurs liens par defaut : ' + PAGES.join(', '));
  for (const f of PAGES) for (const w of [1280, 390]) {
    const ctx = await nav.newContext({ viewport: { width: w, height: 900 } }), p = await ctx.newPage();
    await p.route((u) => !u.href.startsWith('http://127.0.0.1:' + port), (r) => r.abort());
    await p.goto('http://127.0.0.1:' + port + '/' + f, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(500);
    const muets = await p.$$eval('a[href]', (as) => as.filter((a) => { const b = a.getBoundingClientRect(); return b.width && b.height && a.getAttribute('href') !== '#' && getComputedStyle(a).pointerEvents === 'none'; })
      .map((a) => a.getAttribute('href')));
    ok(muets.length === 0, f + ' a ' + w + ' px : aucun lien visible muet' + (muets.length ? ' [' + muets.join(', ') + ']' : ''));
    const menu = await p.$$eval('.sw-nav a[href]', (as) => as.map((a) => { a.scrollIntoView({ block: 'center', inline: 'center' }); const b = a.getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return { h: a.getAttribute('href'), ok: !!e && (e === a || a.contains(e)) }; }));
    const morts = menu.filter((x) => !x.ok).map((x) => x.h);
    /* 30/09 : « au moins 12 » gardait d un menu tronque ; OSINT et eSIM sont devenus des onglets
       d Agents et le menu en compte 11. On exige la liste exacte, dans l ordre : plus strict qu un nombre. */
    /* 01/10 : SWOGE AI, AI Perps, Predict et Polymarket AI ne font plus qu une entree, « AI Trading »
       (outils/onglets_ia.js) ; on passe de l une a l autre par les onglets en tete des quatre pages.
       14/10/2026 : les autres pages IA sont retirees ; « AI Trading » mene a la seule colonie, sans onglets. */
    /* 01/10 : « met le dans Agents » — l Agent Store est un onglet d Agents (?mode=store), plus une entree a part. */
    /* 02/10 : « rajoute le launchpad dans menu » — entre Agents et Docs. */
    /* 12/10 : « tres propre fait ca » — la maquette blanche du Studio devient studio.html, et son entree
       entre au menu juste apres Agents, comme sur la maquette (une nouvelle adresse : swoge_studio.html
       reste le renvoi vers SwoleMind). */
    /* 26/12/2026 : Casino (games.html) et Sports (swogebet.html) retires du menu
       commun — ne restent que les pages vivantes. */
    const MENU = 'index.html,swoge_wallet.html,swoge_ai.html,swoge_agents.html,studio.html,launchpad.html,whitepaper.html';
    ok(menu.map((x) => x.h).join(',') === MENU && !morts.length, f + ' a ' + w + ' px : les ' + menu.length + ' entrees du menu commun, dans l ordre, recoivent le clic' + (morts.length ? ' [mortes : ' + morts.join(', ') + ']' : '') + (menu.map((x) => x.h).join(',') === MENU ? '' : ' [menu : ' + menu.map((x) => x.h).join(', ') + ']'));
    await ctx.close();
  }
  await nav.close(); srv.close();
  console.log('\n' + (rates ? 'RATES : ' + rates + '/' + n : 'VERIFICATIONS : ' + n + ' — tout passe'));
  process.exit(rates ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
