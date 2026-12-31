// telefono con motore WebKit (quello di Safari) e TV in Chromium
const L = require('./lib'),
  { spawn } = require('child_process'),
  fs = require('fs');
const { att } = L;
(async () => {
  const x = spawn('Xvfb', [':77', '-screen', '0', '1400x1000x24'], { stdio: 'ignore' }),
    d = spawn('WebKitWebDriver', ['--port=4777'], {
      env: {
        ...process.env,
        DISPLAY: ':77',
        WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1',
        WEBKIT_SKIA_ENABLE_CPU_RENDERING: '1', // vedi senza-tv-safari.js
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
  console.log(s.capabilities.browserName, s.capabilities.browserVersion);
  const js = (c, ...a) => W('POST', S + '/execute/sync', { script: c, args: a }),
    shot = async n => fs.writeFileSync(n, Buffer.from(await W('GET', S + '/screenshot'), 'base64'));
  const b = await L.chromium.launch(),
    p = await L.tv(b, { calm: 1 });
  const cod = await p.evaluate(() => S.net.codice);
  try {
    await W('POST', S + '/window/rect', { width: 400, height: 800 });
    await W('POST', S + '/url', { url: L.B + 't.html' + L.Q + '#' + cod });
    const fino = async (c, ms = 9000) => {
      for (let i = 0; i < ms / 200; i++) {
        if (await js('return !!(' + c + ')')) return 1;
        await att(200);
      }
      return 0;
    };
    const T = (n, v) => console.log(v ? ' ok' : '!! FALLITO', n);
    T('nome', await fino("document.querySelector('#nome')"));
    await js("const i=document.querySelector('#nome');i.value='Safari';i.form.requestSubmit()");
    T('avatar', await fino("document.querySelector('.edav .pri')"));
    await shot(__dirname + '/out/wk1.png');
    await js("document.querySelectorAll('.pezzi button')[1].click();document.querySelector('.edav .pri').click()");
    await p.evaluate(() => {
      for (let i = 0; i < 5; i++) entra('Amico ' + i, false);
      render();
    });
    T('in TV', await p.evaluate(() => S.people[0].name === 'Safari' && !!S.people[0].av));
    await p.evaluate(() => {
      start('impostore');
      render();
    });
    T('segreto', await fino("document.querySelector('.seg2')"));
    await js(
      "document.querySelector('.hold').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,cancelable:true}))",
    );
    T('si vede', await fino("document.querySelector('.seg2 b')"));
    await shot(__dirname + '/out/wk2.png');
    await js("document.querySelector('.hold').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}))");
    T('si nasconde', await fino("!document.querySelector('.seg2 b')"));
    await p.evaluate(() => {
      start('lati');
      ACT.voti();
      render();
    });
    T('voto', await fino("document.querySelector('.o.x button')"));
    await js("document.querySelector('.o.x button').click()");
    await att(700);
    T('voto in TV', await p.evaluate(() => S.R.b.v[S.people[0].id] === 'a'));
    await shot(__dirname + '/out/wk3.png');
    await W('POST', S + '/refresh', {});
    T('ricarica', await fino("document.querySelector('.o button[aria-pressed=true]')"));
    // un altro sullo stesso telefono: la sua pagina è in un riquadro
    await p.evaluate(() => (ACT.go('home'), render()));
    await att(700);
    await js("document.querySelector('header button').click()");
    await js("[...document.querySelectorAll('.lista button')].find(b=>b.textContent==='Aggiungi').click()");
    const pag = (k, c) =>
      `(()=>{const w=[...document.querySelectorAll('iframe')].find(f=>new URL(f.src).searchParams.get('p')==='${k}')?.contentWindow,document_=w?.document;return ${c}})()`;
    T('riquadri', await fino("document.querySelectorAll('iframe').length===2"));
    T('chi si aggiunge vede i nomi', await fino(pag(1, "document_?.querySelector('.o.g button')")));
    await shot(__dirname + '/out/wk6.png');
    await js(pag(1, "[...document_.querySelectorAll('.o.g button')].find(b=>b.textContent.includes('Amico 0')).click()"));
    T('Amico 0 gioca da qui', await fino("document.querySelectorAll('#proftab b')[1]?.textContent==='Amico 0'"));
    T('per la TV sono due telefoni', await p.evaluate(() => !!S.people[1].tel && S.people[1].tel !== S.people[0].tel));
    await p.evaluate(() => (start('lati'), ACT.voti(), render()));
    T('tocca anche a Safari', await fino("document.querySelector('#proftab .tocca')?.textContent.includes('Safari')"));
    await js("document.querySelector('#proftab .tocca').click()");
    await shot(__dirname + '/out/wk7.png');
    await js("document.querySelector('.profsono .pri').click()");
    await att(500);
    await shot(__dirname + '/out/wk8.png');
    await js(pag('', "document_.querySelector('.o.x button').click()"));
    await att(700);
    T('vota Safari e non Amico 0', await p.evaluate(() => S.R.b.v[S.people[0].id] === 'a' && S.R.b.v[S.people[1].id] == null));
    await att(12000);
    T(
      'la pagina chiusa resta collegata',
      await p.evaluate(() => S.people.slice(0, 2).every(x => Date.now() - Tel.live[x.tel].last < 9500)),
    );
    // anche la TV in WebKit
    await W('POST', S + '/window/rect', { width: 1366, height: 768 });
    await W('POST', S + '/url', { url: L.B + 'index.html' + L.Q });
    await att(1200);
    await js("for(let i=0;i<8;i++){entra('Amico '+i,false);S.people[i].av=Avatar.caso()}makeTeams(2);S.view='home';render()");
    await shot(__dirname + '/out/wk4.png');
    T('TV WebKit collegata', await js('return Tel.su>0'));
    await js("start('probabile');ACT.hint();ACT.prob();render()");
    await att(900);
    console.log(await js('return S.view+S.R.g+S.R.s'));
    await shot(__dirname + '/out/wk5.png');
    await js("window.__e=[];addEventListener('error',e=>__e.push(e.message));for(const k of TILES)if(G[k]){start(k);render()}");
    T('tutti i giochi si aprono', (await js('return __e')).length === 0);
  } catch (e) {
    console.log('!!', e.message);
  }
  await W('DELETE', S).catch(() => {});
  await b.close();
  d.kill();
  x.kill();
  process.exit();
})();
