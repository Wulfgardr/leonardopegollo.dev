import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const checkout = fileURLToPath(new URL('../', import.meta.url));
const destinazione = process.argv[2] && resolve(process.argv[2]);
const percorsiCattura = process.argv.slice(3);
if (destinazione) await mkdir(destinazione, { recursive: true });
const playModule = process.env.PLAYWRIGHT_MODULE;
assert.ok(playModule, 'Indicare PLAYWRIGHT_MODULE con il percorso assoluto di Playwright');
const { chromium } = createRequire(import.meta.url)(playModule);
const misure = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const tipi = {
  html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript',
  xml: 'application/xml', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2',
};

async function avviaServer(radice) {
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
      res.setHeader('Content-Security-Policy', csp);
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
    .sort();
}

async function apri(page, origine, percorso) {
  const risposta = await page.goto(origine + percorso);
  assert.equal(risposta?.status(), 200, percorso);
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.ready,
      ...[...document.images].filter((img) => img.checkVisibility()).map((img) => {
        img.loading = 'eager';
        return img.decode();
      }),
    ]);
  });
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

async function verificaPrreg(page) {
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
}

async function leggiLink(page, origine) {
  return page.evaluate((origine) => {
    const produzione = new URL(document.querySelector('link[rel="canonical"]').href).origin;
    return [...document.querySelectorAll('a[href], link[rel="canonical"], link[hreflang], link[rel="sitemap"]')]
      .map((el) => new URL(el.getAttribute('href'), location.href))
      .filter((url) => [origine, produzione].includes(url.origin))
      .map((url) => {
        const path = url.pathname.replace(/\/+$/, '') || '/';
        return [path + url.search, decodeURIComponent(url.hash.slice(1))];
      });
  }, origine);
}

async function verificaTema(pagina, origine, tema) {
  await apri(pagina, origine, '/mediflow');
  const controllo = pagina.locator('[data-cambia-tema]');
  const inverso = tema === 'light' ? 'dark' : 'light';
  const premuto = (valore) => String(valore === 'dark');
  const immagine = pagina.locator('.immagine-tema img:visible');
  assert.equal(await controllo.getAttribute('aria-pressed'), premuto(tema));
  assert.match(await immagine.getAttribute('src'), new RegExp(`-${tema}\\.webp$`));
  await controllo.focus();
  await pagina.keyboard.press('Enter');
  assert.equal(await controllo.getAttribute('aria-pressed'), premuto(inverso));
  assert.match(await immagine.getAttribute('src'), new RegExp(`-${inverso}\\.webp$`));
  await apri(pagina, origine, '/about');
  assert.equal(await pagina.locator('html').getAttribute('data-tema'), inverso);
  assert.equal(await controllo.getAttribute('aria-pressed'), premuto(inverso));
}


async function verificaPercorso(pagina, origine) {
  await apri(pagina, origine, '/');
  for (const [selettore, destinazione] of [
    ['.testatina a[href="/mediflow"]', '/mediflow'],
    ['.testatina a[hreflang="en"]', '/en/mediflow'],
    ['.testatina a[href="/en/blog"]', '/en/blog'],
    ['.voce-indice', '/en/blog/2026-09-09-who-owns-the-tools-of-healthcare'],
    ['.lingua-nota a', '/blog/2026-09-09-di-chi-sono-gli-strumenti-della-sanita'],
    ['.ritorno a', '/blog'],
    ['.testatina a[href="/about"]', '/about'],
  ]) {
    await pagina.locator(selettore).first().focus();
    await Promise.all([pagina.waitForURL(origine + destinazione), pagina.keyboard.press('Enter')]);
  }
  const link = pagina.locator('.binario a[href="#lavoro"]');
  await link.focus();
  await Promise.all([pagina.waitForURL(origine + '/about#lavoro'), pagina.keyboard.press('Enter')]);
  await pagina.waitForFunction(() => {
    const titolo = document.getElementById('lavoro').getBoundingClientRect();
    const testata = document.querySelector('.testatina').getBoundingClientRect().bottom;
    return titolo.top >= testata && titolo.bottom < innerHeight;
  });
}

const esito = [];
const annota = (riga) => {
  esito.push(riga);
  console.log(riga);
};

const dist = resolve(checkout, 'dist');
const pagine = await elencoPagine(dist);
for (const percorso of percorsiCattura) {
  assert.ok(pagine.includes(percorso), `Rotta da catturare sconosciuta: ${percorso}`);
}
const anteprima = await avviaServer(dist);
let browser;
try {
  browser = await chromium.launch({
    channel: 'chrome',
    chromiumSandbox: true,
    args: ['--enable-automation', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--disable-background-networking'],
  });
  const cdp = await browser.newBrowserCDPSession();
  const { arguments: argomenti } = await cdp.send('Browser.getBrowserCommandLine');
  assert.ok(!argomenti.includes('--no-sandbox'));
  annota(`Google Chrome ${browser.version()} con sandbox. Rete limitata al loopback. CSP di produzione attiva.`);

  const link = new Map();
  const risorse = new Map();
  for (const misura of misure) {
    for (const tema of ['light', 'dark']) {
      const contesto = await browser.newContext({
        viewport: misura, colorScheme: tema, reducedMotion: 'reduce', serviceWorkers: 'block',
        ...(misura.width === 390 ? { isMobile: true, hasTouch: true } : {}),
      });
      await contesto.route('**/*', (route) =>
        new URL(route.request().url()).origin === anteprima.url ? route.continue() : route.abort());
      const pagina = await contesto.newPage();
      const errori = [];
      pagina.on('pageerror', (error) => errori.push(String(error)));
      pagina.on('console', (msg) => {
        if (msg.type() === 'error') errori.push(msg.text());
      });
      for (const percorso of pagine) {
        await apri(pagina, anteprima.url, percorso);
        assert.equal(await pagina.locator('h1').count(), 1, percorso);
        const etichetta = `${percorso} · ${misura.width}×${misura.height} · ${tema}`;
        if (!link.has(percorso)) {
          link.set(percorso, await leggiLink(pagina, anteprima.url));
          risorse.set(percorso, new Set(await pagina.locator('[id]').evaluateAll((elementi) => elementi.map((el) => el.id))));
          for (const immagine of await pagina.locator('main img').all()) {
            const src = await immagine.getAttribute('src');
            if (!src?.startsWith('/images/mediflow-')) continue;
            const versione = /^\/images\/mediflow-(\d)(\d)(\d)\//.exec(src);
            assert.ok(versione, `${percorso}: immagine d’interfaccia senza versione nel percorso: ${src}`);
            assert.ok((await immagine.getAttribute('alt'))?.includes(versione.slice(1).join('.')), `${percorso}: l’alt di ${src} deve nominare la versione mostrata`);
          }
        }
        if (destinazione && (!percorsiCattura.length || percorsiCattura.includes(percorso))) {
          const nome = percorso === '/' ? 'home' : percorso.slice(1).replaceAll('/', '__');
          const radice = join(destinazione, `${misura.width}-${tema}`);
          await mkdir(radice, { recursive: true });
          await pagina.screenshot({ path: join(radice, `${nome}.png`) });
        }
        const tasti = await verificaTastiera(pagina);
        await verificaPrreg(pagina);
        const stile = await leggiAspetto(pagina);
        assert.equal(stile.viewport, misura.width, `${etichetta}: larghezza del viewport`);
        assert.equal(stile.larghezza, stile.viewport, `${etichetta}: overflow della pagina`);
        assert.deepEqual(stile.fuoriFoglio, [], `${etichetta}: testo fuori dal viewport`);
        assert.deepEqual(stile.difetti, [], `${etichetta}: contrasto del testo`);
        assert.deepEqual(stile.enfasi, [], `${etichetta}: enfasi non visibile`);
        assert.deepEqual(stile.testoCss, [], `${etichetta}: testo aggiunto dal CSS`);
        assert.ok(stile.font.some(([famiglia, stile]) => famiglia === 'Newsreader' && stile === 'normal'), etichetta);
        assert.ok(stile.focus >= 3 && stile.focusSalto >= 3, `${etichetta}: contrasto del focus`);
        if (percorso === '/' || percorso === '/en') assert.ok(stile.termineInProsa, `${etichetta}: local-first in prosa`);
        assert.deepEqual(errori, [], `${etichetta}: errori del browser`);
        annota(`PASS ${etichetta} · ${tasti} elementi da tastiera · contrasto min. ${stile.minimo.toFixed(2)}:1`);
      }
      await verificaPercorso(pagina, anteprima.url);
      await verificaTema(pagina, anteprima.url, tema);
      annota(`PASS navigazione e tema ${tema} · percorso da tastiera, immagine corrispondente e preferenza fra pagine · ${misura.width} px`);
      await contesto.close();
    }
  }

  for (const [pagina, destinazioni] of link) {
    for (const [destinazione, frammento] of destinazioni) {
      if (!risorse.has(destinazione)) {
        const response = await fetch(anteprima.url + destinazione);
        assert.equal(response.status, 200, `${pagina} → ${destinazione}`);
        await response.body?.cancel();
        risorse.set(destinazione, new Set());
      }
      if (frammento) {
        assert.ok(risorse.get(destinazione).has(frammento), `${pagina} → ${destinazione}#${frammento}`);
      }
    }
  }
  const linkVerificati = [...link.values()].reduce((totale, voci) => totale + voci.length, 0);
  annota(`PASS ${linkVerificati} link interni e relativi frammenti, anteprima statica di produzione.`);
  annota(`PASS ${pagine.length} rotte × ${misure.length} viewport × 2 temi.`);
} catch (error) {
  annota(error.stack);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise((ok) => anteprima.server.close(ok));
  if (destinazione) await writeFile(join(destinazione, 'verifica.log'), esito.join('\n') + '\n');
}
