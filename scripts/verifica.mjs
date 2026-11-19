import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { testiMediflow } from '../src/data/mediflow-testi.mjs';

const checkout = fileURLToPath(new URL('../', import.meta.url));
const fonte = 'd0fc8754704162ff62dae62e89e6db4701f888bc';
const destinazione = process.argv[2] && resolve(process.argv[2]);
const percorsiCattura = process.argv.slice(3);
if (destinazione) await mkdir(destinazione, { recursive: true });
const playModule = process.env.PLAYWRIGHT_MODULE;
assert.ok(playModule, 'Indicare PLAYWRIGHT_MODULE con il percorso assoluto di Playwright');
const { chromium } = createRequire(import.meta.url)(playModule);
const misure = [{ width: 1440, height: 900 }, { width: 375, height: 812 }];
const tipi = {
  html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript',
  xml: 'application/xml', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2',
};

async function avviaServer(radice, conCsp) {
  const headers = await readFile(join(radice, '_headers'), 'utf8');
  const csp = /^\s*Content-Security-Policy: (.+)$/m.exec(headers)?.[1];
  assert.ok(csp, '_headers deve contenere una CSP');
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://127.0.0.1');
    const percorso = resolve(radice, `.${decodeURIComponent(pathname)}`);
    if (percorso !== radice && !percorso.startsWith(radice + sep)) {
      res.writeHead(403).end();
      return;
    }
    const file = extname(percorso) ? percorso : join(percorso, 'index.html');
    try {
      if (!(await stat(file)).isFile()) throw new Error('Risorsa assente');
      if (conCsp) res.setHeader('Content-Security-Policy', csp);
      res.setHeader('Content-Type', tipi[extname(file).slice(1)] ?? 'application/octet-stream');
      createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((onListening, onError) => {
    server.once('error', onError);
    server.listen(0, '127.0.0.1', onListening);
  });
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

async function elencoPagine(radice) {
  return (await readdir(radice, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name === 'index.html')
    .map((entry) => entry.parentPath.slice(radice.length) || '/')
    .filter((pagina) => pagina !== '/mediflow')
    .sort();
}

async function apri(page, origine, percorso) {
  const risposta = await page.goto(origine + percorso);
  assert.equal(risposta?.status(), 200, percorso);
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.ready,
      ...Array.from(document.images, (img) => img.decode()),
    ]);
  });
}

function preparaRiferimento({ percorso, mediflow }) {
  const stile = document.createElement('style');
  stile.textContent = '.visually-hidden { display: none !important; } .article .meta { text-transform: none !important; }';
  document.head.append(stile);
  const note = document.querySelector('.notes-home');
  if (note) document.querySelector('.project-home').before(note);

  if (percorso === '/en') {
    document.querySelector('.project-visual').remove();
    document.querySelector('.project-head > div').innerHTML = `
      <p>MediFlow is a free and open-source medical record for outpatient practice and community healthcare. It keeps the archive on your computer and works even without artificial intelligence.</p>
      <p></p>
      <p></p>
      <a href="https://getmediflow.dev/en">Discover MediFlow →</a>`;
  }

  if (percorso === '/' || percorso === '/en') {
    const testi = percorso === '/en' ? mediflow.en : mediflow.it;
    const [, stato, superfici] = document.querySelectorAll('.project-head > div > p');
    stato.textContent = testi.stato;
    if (testi.nota) {
      const nota = document.createElement('a');
      nota.href = testi.nota.url;
      nota.textContent = testi.nota.testo;
      stato.append(' ', nota);
    }
    if (testi.superfici) superfici.textContent = testi.superfici;
    else superfici.remove();
  }

  if (percorso === '/en/about') {
    const paragrafo = (titolo) =>
      Array.from(document.querySelectorAll('main h2')).find((h2) => h2.textContent === titolo).nextElementSibling;
    const testo = (el) => el.textContent.replace(/\s+/gu, ' ').trim();
    const sito = paragrafo('Why a website');
    const seguito = sito.nextElementSibling;
    const introduzione = testo(sito).split(' When you study,')[0];
    const conclusione = testo(seguito).slice(testo(seguito).indexOf('Clinical data are not opinions.'));
    sito.textContent = `${introduzione} I would like to try to write about what it means to provide healthcare when the time between a question, data and a prototype becomes much shorter. ${conclusione}`;
    seguito.remove();

    paragrafo('Bounded collaborations').textContent = 'I am interested in collaborations on AI in health and the public sector, with defined problems, traceable sources and explicit criteria for verification.';
    const strumenti = paragrafo('Tools I use');
    strumenti.textContent = testo(strumenti).split(' I write code myself')[0] + ' In MediFlow I design, direct and review: Codex and Claude Code write most of the code on my instructions.';
  }
}

async function leggiPagina(page) {
  return page.evaluate(() => {
    const normalizza = (value) => value.replace(/\s+/gu, ' ').trim();
    const visibile = (elemento) => elemento.checkVisibility({ checkVisibilityCSS: true });
    const raccogli = (selettore, leggi) => Array.from(document.body.querySelectorAll(selettore))
      .filter(visibile)
      .map(leggi);
    const testo = (elemento) => normalizza(elemento.innerText);
    const frecce = document.createElement('style');
    frecce.textContent = '.post-link .arrow[aria-hidden=true], .voce-indice .freccia[aria-hidden=true] { display: none !important; }';
    document.head.append(frecce);
    const lettura = {
      testo: testo(document.body),
      titoli: raccogli('h1,h2,h3,h4,h5,h6', testo),
      enfasi: raccogli('b,strong,em,i', (el) => [el.localName, testo(el)]),
      link: raccogli('a[href]', (el) => [testo(el), el.getAttribute('href'), el.target]),
      vettori: Array.from(document.querySelectorAll('.mermaid svg'), (el) => el.outerHTML),
      lingua: document.documentElement.lang,
      title: document.title,
      metadati: Array.from(document.querySelectorAll('link[rel=canonical], link[hreflang], meta[name=robots], meta[name=description]'),
        (el) => el.outerHTML),
    };
    frecce.remove();
    return lettura;
  });
}

function confronta(atteso, pagina, percorso) {
  if (pagina.testo !== atteso.testo) {
    let indice = 0;
    while (atteso.testo[indice] === pagina.testo[indice]) indice++;
    assert.fail(`${percorso}: testo diverso al carattere ${indice + 1}\nFonte: ${atteso.testo.slice(Math.max(0, indice - 30), indice + 100)}\nSito:  ${pagina.testo.slice(Math.max(0, indice - 30), indice + 100)}`);
  }
  for (const chiave of ['titoli', 'enfasi', 'link', 'vettori', 'lingua', 'title', 'metadati']) {
    assert.deepEqual(pagina[chiave], atteso[chiave], `${percorso}: ${chiave}`);
  }
}

async function leggiAspetto(page) {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const penna = canvas.getContext('2d', { willReadFrequently: true });
    const cache = new Map();
    const dipingi = (css) => {
      if (cache.has(css)) return cache.get(css);
      penna.clearRect(0, 0, 1, 1);
      penna.fillStyle = css;
      penna.fillRect(0, 0, 1, 1);
      const colore = Array.from(penna.getImageData(0, 0, 1, 1).data);
      cache.set(css, colore);
      return colore;
    };
    const mescola = (sopra, sotto) => sopra.slice(0, 3).map((canale, i) =>
      (sopra[3] * canale + (255 - sopra[3]) * sotto[i]) / 255);
    const luminanza = (rgb) => rgb.slice(0, 3).reduce((totale, canale, indice) => {
      const p = canale / 255;
      return totale + [0.2126, 0.7152, 0.0722][indice] *
        (p <= 0.04045 ? p / 12.92 : ((p + 0.055) / 1.055) ** 2.4);
    }, 0);
    const contrasto = (a, b) => {
      const [scuro, chiaro] = [a, b].map(luminanza).sort((a, b) => a - b);
      return (chiaro + 0.05) / (scuro + 0.05);
    };
    const sfondo = (el) => {
      if (!el) return [255, 255, 255];
      const colore = dipingi(getComputedStyle(el).backgroundColor);
      return colore[3] === 255 ? colore : mescola(colore, sfondo(el.parentElement));
    };
    const visibile = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    const cammina = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const coppie = new Map();
    const difetti = [];
    while (cammina.nextNode()) {
      const el = cammina.currentNode.parentElement;
      const testo = cammina.currentNode.textContent.trim();
      if (!testo || !visibile(el) || el.closest('svg,script,style')) continue;
      const style = getComputedStyle(el);
      const fondo = sfondo(el);
      const davanti = mescola(dipingi(style.color), fondo);
      const rapporto = contrasto(davanti, fondo);
      coppie.set(`${style.color} su ${fondo.join(',')}`, rapporto);
      const grande = parseFloat(style.fontSize) >= (Number(style.fontWeight) >= 700 ? 18.66 : 24);
      if (rapporto < (grande ? 3 : 4.5)) difetti.push([testo.slice(0, 90), rapporto, style.color, fondo]);
    }
    const enfasi = Array.from(document.querySelectorAll('b,strong,em,i'))
      .filter((el) => visibile(el) && !el.closest('svg'))
      .filter((el) => {
        const stile = getComputedStyle(el);
        return el.matches('b,strong') ? Number(stile.fontWeight) < 600 : stile.fontStyle !== 'italic';
      }).map((el) => el.textContent.trim());
    const testoCss = Array.from(document.querySelectorAll('body *'))
      .filter((el) => visibile(el) && !el.closest('svg,script,style'))
      .flatMap((el) => ['::before', '::after'].map((pseudo) => getComputedStyle(el, pseudo).content))
      .filter((valore) => !['none', 'normal', '""'].includes(valore));
    const fuoriFoglio = [...document.querySelectorAll('main p, main h1, main h2, main .voce-indice')]
      .filter((el) => visibile(el) && !el.closest('svg'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.left < -1 || r.right > document.documentElement.clientWidth + 1;
      }).map((el) => el.innerText.slice(0, 70));
    const termine = document.querySelector('.termine');
    const primoLink = document.querySelector('.testatina a');
    const salto = document.querySelector('.salta');
    const contorno = (el, fondo) => contrasto(dipingi(getComputedStyle(el).outlineColor), fondo);
    primoLink.focus();
    const focus = contorno(primoLink, sfondo(primoLink.parentElement));
    salto.focus();
    const focusSalto = contorno(salto, sfondo(document.body));
    const testoSalto = contrasto(dipingi(getComputedStyle(salto).color), sfondo(salto));
    return {
      larghezza: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
      font: Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => [f.family, f.style]),
      termineInProsa: termine?.localName === 'span' &&
        getComputedStyle(termine).fontFamily === getComputedStyle(termine.parentElement).fontFamily,
      difetti, enfasi, testoCss, fuoriFoglio,
      minimo: Math.min(...coppie.values(), testoSalto), focus, focusSalto,
    };
  });
}

async function verificaTastiera(page) {
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus-visible').getAttribute('href'), '#main');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
  assert.equal(new URL(page.url()).hash, '#main');

  for (const sommario of await page.locator('details > summary').all()) {
    await sommario.focus();
    await page.keyboard.press('Enter');
    assert.ok(await sommario.evaluate((el) => el.parentElement.open), 'Indice apribile da tastiera');
  }
  await page.evaluate(() => {
    document.querySelectorAll('a,summary,button').forEach((el, i) => { el.dataset.verifica = String(i); });
    document.activeElement.blur();
    window.scrollTo(0, 0);
  });
  await page.locator('.salta').focus();
  const attesi = await page.evaluate(() => Array.from(document.querySelectorAll('a[href],summary,button'))
    .filter((el) => !el.disabled && el.tabIndex >= 0 && el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
    .map((el) => el.dataset.verifica));
  const visti = new Set([attesi[0]]);
  for (let i = 0; i < attesi.length + 25 && visti.size < attesi.length; i++) {
    await page.keyboard.press('Tab');
    const focus = await page.evaluate(() => {
      const el = document.activeElement;
      const stile = getComputedStyle(el);
      const confini = el.getBoundingClientRect();
      return {
        id: el.dataset.verifica,
        outline: parseFloat(stile.outlineWidth),
        mostra: el.matches(':focus-visible') && stile.outlineStyle !== 'none',
        nelViewport: confini.top < innerHeight && confini.bottom > 0 && confini.left < innerWidth && confini.right > 0,
      };
    });
    if (focus.id === undefined) continue;
    assert.ok(focus.mostra && focus.outline >= 2 && focus.nelViewport, `Focus su elemento ${focus.id}`);
    visti.add(focus.id);
  }
  assert.deepEqual([...visti].sort(), [...attesi].sort(), 'Elementi raggiungibili da tastiera');
  return visti.size;
}

async function verificaPrreg(page, base, percorso) {
  const flusso = page.locator('[data-prreg-flow]');
  if (!await flusso.count()) return;
  assert.equal(await flusso.getAttribute('data-prreg-enhanced'), 'true');
  const passi = flusso.locator('[data-prreg-step]');
  for (let i = 0; i < await passi.count(); i++) {
    if (i === 0) await passi.first().focus();
    else await page.keyboard.press('ArrowRight');
    assert.equal(await passi.nth(i).getAttribute('aria-pressed'), 'true');
    assert.ok(await passi.nth(i).evaluate((el) => el.matches(':focus-visible')));
    const pannello = flusso.locator('[data-prreg-panel]').nth(i);
    assert.ok(await pannello.isVisible());
    await base.locator('[data-prreg-step]').nth(i).evaluate((el) => el.click());
    confronta(await leggiPagina(base), await leggiPagina(page), `${percorso} · PRREG ${i + 1}`);
  }
  await page.keyboard.press('End');
  assert.equal(await passi.last().getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Home');
  assert.equal(await passi.first().getAttribute('aria-pressed'), 'true');
  await flusso.locator('[data-prreg-next]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await passi.nth(1).getAttribute('aria-pressed'), 'true');
  await flusso.locator('[data-prreg-prev]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await passi.first().getAttribute('aria-pressed'), 'true');
  await base.locator('[data-prreg-step]').first().evaluate((el) => el.click());
}

async function controprove(page, atteso) {
  const modifiche = [
    ['main p', (el) => el.append('!')],
    ['main h2', (el) => { el.hidden = true; }],
    ['main em', (el) => el.replaceWith(...el.childNodes)],
    ['main b', (el) => el.replaceWith(...el.childNodes)],
    ['main a[href]', (el) => el.setAttribute('href', '/')],
  ];
  for (const [selettore, cambia] of modifiche) {
    await page.locator(selettore).first().evaluate(cambia);
    const mutato = await leggiPagina(page);
    assert.throws(() => confronta(atteso, mutato, selettore), { name: 'AssertionError' });
    await page.reload();
  }
}

const esito = [];
const annota = (riga) => {
  esito.push(riga);
  console.log(riga);
};
const dist = resolve(checkout, 'dist');
await mkdir(join(checkout, '.astro'), { recursive: true });
const temporanea = await mkdtemp(join(checkout, '.astro', 'verifica-saggio-'));
const server = [];
let browser;
try {
  const archivio = execFileSync('git', ['archive', fonte], { cwd: checkout, maxBuffer: 32 * 1024 * 1024 });
  execFileSync('tar', ['-xf', '-'], { cwd: temporanea, input: archivio });
  annota(`Fonte dal commit ${fonte}. Build Astro della fonte in cartella temporanea.`);
  execFileSync('npm', ['run', 'build'], { cwd: temporanea, stdio: 'inherit' });

  const distFonte = join(temporanea, 'dist');
  const pagine = await elencoPagine(dist);
  for (const pagina of pagine) {
    const html = await readFile(join(dist, pagina, 'index.html'), 'utf8');
    for (const [, src, alt] of html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"[^>]*?\salt="([^"]*)"/g)) {
      const versione = /^\/images\/mediflow-(\d)(\d)(\d)\//.exec(src);
      assert.ok(versione, `${pagina}: immagine d’interfaccia senza versione nel percorso: ${src}`);
      assert.ok(alt.includes(versione.slice(1).join('.')), `${pagina}: l’alt di ${src} deve nominare la versione mostrata`);
    }
  }
  annota('Immagini d’interfaccia: ognuna ha la versione nel percorso e nell’alt.');
  assert.deepEqual(pagine, await elencoPagine(distFonte), 'Rotte pubblicate');
  for (const percorso of percorsiCattura) {
    assert.ok(pagine.includes(percorso), `Rotta da catturare sconosciuta: ${percorso}`);
  }
  for (const risorsa of ['rss.xml', 'en/rss.xml', 'sitemap.xml', 'mediflow/index.html']) {
    assert.deepEqual(await readFile(join(dist, risorsa)), await readFile(join(distFonte, risorsa)), risorsa);
  }
  annota('RSS italiano e inglese, sitemap e redirect /mediflow coincidono byte per byte.');

  const confronto = await avviaServer(distFonte, false);
  server.push(confronto.server);
  const anteprima = await avviaServer(dist, true);
  server.push(anteprima.server);
  browser = await chromium.launch({
    channel: 'chrome',
    chromiumSandbox: true,
    args: ['--enable-automation', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--disable-background-networking'],
  });
  const cdp = await browser.newBrowserCDPSession();
  const { arguments: argomenti } = await cdp.send('Browser.getBrowserCommandLine');
  assert.ok(!argomenti.includes('--no-sandbox'));
  const contesto = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce', serviceWorkers: 'block' });
  await contesto.route('**/*', (route) => {
    const origine = new URL(route.request().url()).origin;
    return [confronto.url, anteprima.url].includes(origine) ? route.continue() : route.abort();
  });

  const base = await contesto.newPage();
  const pagina = await contesto.newPage();
  const errori = [];
  pagina.on('pageerror', (error) => errori.push(String(error)));
  pagina.on('console', (msg) => {
    if (msg.type() === 'error') errori.push(msg.text());
  });
  annota(`Google Chrome ${browser.version()} con sandbox. Rete limitata ai due server locali. CSP di produzione attiva sull’anteprima.`);
  for (const percorso of pagine) {
    for (const misura of misure) {
      await base.setViewportSize(misura);
      await pagina.setViewportSize(misura);
      await apri(base, confronto.url, percorso);
      await base.evaluate(preparaRiferimento, { percorso, mediflow: testiMediflow });
      await apri(pagina, anteprima.url, percorso);
      const atteso = await leggiPagina(base);
      confronta(atteso, await leggiPagina(pagina), percorso);
      await verificaPrreg(pagina, base, percorso);
      for (const scheda of [base, pagina]) {
        await scheda.evaluate(() => {
          for (const dettagli of document.querySelectorAll('details')) dettagli.open = true;
        });
      }
      confronta(await leggiPagina(base), await leggiPagina(pagina), `${percorso} · indice aperto`);
      const stile = await leggiAspetto(pagina);
      const etichetta = `${percorso} · ${misura.width}×${misura.height}`;
      assert.equal(stile.larghezza, stile.viewport, `${etichetta}: overflow della pagina`);
      assert.deepEqual(stile.fuoriFoglio, [], `${etichetta}: testo fuori dal foglio`);
      assert.deepEqual(stile.difetti, [], `${etichetta}: contrasto del testo`);
      assert.deepEqual(stile.enfasi, [], `${etichetta}: enfasi non visibile`);
      assert.deepEqual(stile.testoCss, [], `${etichetta}: testo aggiunto dal CSS`);
      assert.ok(stile.font.some(([famiglia, stile]) => famiglia === 'Newsreader' && stile === 'normal'), etichetta);
      if (atteso.enfasi.some(([tag]) => ['em', 'i'].includes(tag))) {
        assert.ok(stile.font.some(([famiglia, stile]) => famiglia === 'Newsreader' && stile === 'italic'), etichetta);
      }
      assert.ok(stile.focus >= 3 && stile.focusSalto >= 3, `${etichetta}: contrasto del focus`);
      if (percorso === '/' || percorso === '/en') {
        assert.ok(stile.termineInProsa, `${etichetta}: local-first in prosa`);
      }

      await apri(pagina, anteprima.url, percorso);
      if (destinazione && (!percorsiCattura.length || percorsiCattura.includes(percorso))) {
        const nome = percorso === '/' ? 'home' : percorso.replace(/^\//, '').replaceAll('/', '__') + (percorso === '/en' ? '__home' : '');
        const radice = join(destinazione, `${misura.width}x${misura.height}`);
        await mkdir(radice, { recursive: true });
        await pagina.screenshot({ path: join(radice, `${nome}.png`) });
        await pagina.screenshot({ path: join(radice, `${nome}--intera.png`), fullPage: true });
      }
      const tasti = await verificaTastiera(pagina);
      assert.deepEqual(errori, [], `${etichetta}: errori del browser`);
      annota(`PASS ${etichetta} · ${atteso.testo.length} caratteri · ${atteso.enfasi.length} enfasi · ${atteso.link.length} link · ${tasti} elementi da tastiera · contrasto min. ${stile.minimo.toFixed(2)}:1 · focus min. ${Math.min(stile.focus, stile.focusSalto).toFixed(2)}:1`);
    }
  }
  await apri(pagina, anteprima.url, '/');
  for (const [selettore, arrivo] of [
    ['.testatina a[href="/blog"]', '/blog'],
    ['.voce-indice', '/blog/2026-09-09-di-chi-sono-gli-strumenti-della-sanita'],
    ['.lingua-nota a', '/en/blog/2026-09-09-who-owns-the-tools-of-healthcare'],
    ['.ritorno a', '/en/blog'],
    ['.testatina a[href="/en/about"]', '/en/about'],
    ['.testatina a[hreflang="it"]', '/about'],
  ]) {
    await pagina.locator(selettore).first().focus();
    await Promise.all([pagina.waitForURL(new URL(arrivo, anteprima.url).href), pagina.keyboard.press('Enter')]);
  }
  annota('Percorso da tastiera riuscito dalla home italiana al blog, alla nota, alla traduzione e alle biografie.');
  for (const percorso of ['/about', '/en/about']) {
    await apri(base, confronto.url, percorso);
    await base.evaluate(preparaRiferimento, { percorso, mediflow: testiMediflow });
    await apri(pagina, anteprima.url, percorso);
    await controprove(pagina, await leggiPagina(base));
    annota(`Cinque controprove respinte su ${percorso}: punteggiatura, titolo nascosto, corsivo, grassetto e destinazione di un link.`);
  }

  for (const misura of misure) {
    await pagina.setViewportSize(misura);
    await apri(pagina, anteprima.url, '/blog');
    const sito = pagina.locator('.testata');
    await sito.hover();
    assert.equal(await sito.evaluate((el) => getComputedStyle(el).textDecorationLine), 'underline');
    const riga = pagina.locator('.voce-indice').first();
    const fondo = await riga.evaluate((el) => getComputedStyle(el).backgroundColor);
    await riga.hover();
    assert.notEqual(await riga.evaluate((el) => getComputedStyle(el).backgroundColor), fondo);
    await riga.click();
    assert.equal(await pagina.locator('.testatina a[aria-current=location]').getAttribute('href'), '/blog');

    const indice = pagina.locator('.article-index');
    await indice.locator('summary').focus();
    await pagina.keyboard.press('Enter');
    const voce = indice.locator('a[href^="#"]').first();
    const frammento = await voce.getAttribute('href');
    await pagina.keyboard.press('Tab');
    assert.equal(await pagina.locator(':focus-visible').getAttribute('href'), frammento);
    await pagina.keyboard.press('Enter');
    await pagina.waitForURL((url) => url.hash === frammento);
    const posizione = await pagina.locator(frammento).evaluate((el) => el.getBoundingClientRect().top);
    assert.ok(posizione >= 19 && posizione < misura.height / 2, `Titolo raggiunto dall'indice: ${posizione}px`);
    annota(`PASS stati dei link e salto dall’indice al titolo · ${misura.width}×${misura.height}`);
  }
  annota(`PASS ${pagine.length} rotte × ${misure.length} viewport.`);
} catch (error) {
  annota(error.stack);
  process.exitCode = 1;
} finally {
  await browser?.close();
  for (const istanza of server) await new Promise((resolve) => istanza.close(resolve));
  await rm(temporanea, { recursive: true, force: true });
  if (destinazione) await writeFile(join(destinazione, 'verifica.log'), esito.join('\n') + '\n');
}
