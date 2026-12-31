// La serata senza TV con il motore di Safari: la partita in un riquadro di WebKit, gli altri tre telefoni in Chromium (servono WebKitWebDriver e Xvfb).
const L = require('./lib'),
  { spawn } = require('child_process');
const { att } = L;
(async () => {
  const x = spawn('Xvfb', [':77', '-screen', '0', '1400x1000x24'], { stdio: 'ignore' }),
    d = spawn('WebKitWebDriver', ['--port=4777'], {
      env: {
        ...process.env,
        DISPLAY: ':77',
        WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1',
        // il WebKit per Linux (2.52) va in crash quando disegna con la scheda grafica: Safari di Apple disegna in un altro modo
        WEBKIT_SKIA_ENABLE_CPU_RENDERING: '1',
        no_proxy: 'localhost,127.0.0.1',
        LIBGL_ALWAYS_SOFTWARE: '1',
      },
      stdio: 'ignore',
    });
  await att(1500);
  const W = async (m, p, b) => {
    const r = await fetch('http://127.0.0.1:4777' + p, {
      method: m,
      headers: { 'content-type': 'application/json' },
      body: b ? JSON.stringify(b) : undefined,
    });
    const j = await r.json();
    if (!r.ok) throw Error(JSON.stringify(j).slice(0, 300));
    return j.value;
  };
  const s = await W('POST', '/session', {
    capabilities: {
      alwaysMatch: {
        'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] },
      },
    },
  });
  const S = '/session/' + s.sessionId;
  console.log(s.capabilities.browserVersion);
  const js = (c, ...a) => W('POST', S + '/execute/sync', { script: c, args: a });
  const casa = async c => {
    const e = await W('POST', S + '/element', { using: 'css selector', value: '#casa' });
    await W('POST', S + '/frame', { id: e });
    try {
      return await js(/^ACT/.test(c) ? c : 'return ' + c);
    } finally {
      await W('POST', S + '/frame', { id: null });
    }
  };
  const T = (n, v) => console.log(v ? ' ok' : '!! FALLITO', n);
  const fino = async (f, ms = 15000) => {
    for (const t = Date.now(); Date.now() - t < ms; await att(250)) {
      const v = await f().catch(() => 0);
      if (v) return v;
    }
    return 0;
  };
  const b = await L.chromium.launch();
  try {
    await W('POST', S + '/window/rect', { width: 400, height: 800 });
    await W('POST', S + '/url', { url: L.B + 't.html?solo&' + L.Q.slice(1) });
    await fino(() => js("return [...document.querySelectorAll('.btn')].some(b=>b.textContent==='Cominciamo')"));
    await js("[...document.querySelectorAll('.btn')].find(b=>b.textContent==='Cominciamo').click()");
    T('nome', await fino(() => js("return !!document.querySelector('#nome')")));
    await att(1500);
    await js("const i=document.querySelector('#nome');i.value='Safari';i.form.requestSubmit()");
    T('avatar', await fino(() => js("return !!document.querySelector('.edav .pri')")));
    await js("document.querySelector('.edav .pri').click()");
    const cod = await js('return location.hash.slice(1)');
    T('partita nel riquadro', await fino(() => casa('S.people.length===1&&Tel.su')));
    T('i tasti si leggono', await fino(() => js("return document.querySelectorAll('.giochi .k').length>4")));
    const F = [];
    for (const n of ['Bea', 'Ciro', 'Dino']) {
      const c = await b.newContext({ viewport: { width: 390, height: 760 }, reducedMotion: 'reduce' });
      const p = await c.newPage();
      L.spia(p, n);
      await p.goto(`${L.B}t.html?solo&${L.Q.slice(1)}#${cod}`);
      await p.waitForSelector('#nome');
      await p.fill('#nome', n);
      await p.click('form .btn');
      await p.click('.edav .pri');
      F.push(p);
    }
    T('entrano', await fino(() => casa('S.people.length===4')));
    await casa("ACT.play('trivia');render()");
    await fino(() => js("return [...document.querySelectorAll('.k')].some(b=>b.textContent==='Avvia partita')"));
    await js("[...document.querySelectorAll('.k')].find(b=>b.textContent==='Avvia partita').click()");
    T('parte', await fino(() => casa("S.R.s==='dom'")));
    const l0 = await casa('left()');
    await att(5000);
    const l1 = await casa('left()');
    T('il tempo corre ' + l0 + ' ' + l1, l0 - l1 >= 4 && l0 - l1 <= 6);
    T('copie', await fino(() => casa('Casa.vice.length===2&&Casa.vice.every(x=>x.fin>=Casa.v-3)')));
    await js("document.querySelector('.q4 button').click()");
    T('risponde', await fino(() => casa('S.R.fila.length===1')));
    await W('POST', S + '/refresh', {});
    T('ricaricata riprende', await fino(() => casa("S.R?.g==='trivia'")));
    await W('POST', S + '/url', { url: 'about:blank' });
    T(
      'chiusa: la prende un altro',
      await fino(async () => {
        for (const p of F) if (p.frames().some(f => /index\.html\?casa/.test(f.url()))) return 1;
      }, 45000),
    );
    await W('POST', S + '/url', { url: L.B + 't.html?solo&' + L.Q.slice(1) + '#' + cod });
    await att(1000);
    T(
      'torna ed e un telefono come gli altri',
      await fino(() => js("return !document.querySelector('#casa')&&Vice.e>10&&!!schermo?.me"), 30000),
    );
  } catch (e) {
    console.log('!!', e.message);
  }
  await W('DELETE', S).catch(() => {});
  await b.close();
  x.kill();
  d.kill();
  process.exit(0);
})();
