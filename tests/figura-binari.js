// La figura di Binario morto (figure/binari.webp), composta con i disegni del gioco. Serve il server delle prove acceso: node figura-binari.js
const L = require('./lib'),
  fs = require('fs'),
  path = require('path');
(async () => {
  const b = await L.chromium.launch(),
    p = await L.tv(b, { clock: false, rete: false });
  const webp = await p.evaluate(async () => {
    const pezzi = [
        [Treno.svg, 4, 92, 268, 212],
        [Passeggeri.svg('corna/rosso diavolo/rosso camicia/bianco caffe', 1), 268, 88, 176, 220],
        [Passeggeri.svg('crocchia/grigio tondi vestito/viola soldi'), 392, 176, 176, 220],
      ],
      binari =
        '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="420"><g stroke="#7a4a2b" stroke-width="16">' +
        [...Array(9)].map((_, i) => `<path d="M${40 + i * 60} 292l-14 26M${40 + i * 60} 378l-14 26"/>`).join('') +
        '</g><g fill="none" stroke="#1d1545" stroke-width="15" stroke-linecap="round"><path d="M14 304H546M14 390H546"/></g><g fill="none" stroke="#c9c6da" stroke-width="6" stroke-linecap="round"><path d="M14 304H546M14 390H546"/></g></svg>',
      c = Object.assign(document.createElement('canvas'), { width: 560, height: 420 }),
      x = c.getContext('2d'),
      metti = async (s, ...q) => {
        const i = new Image();
        i.src =
          'data:image/svg+xml,' +
          encodeURIComponent(s.includes('xmlns') ? s : s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
        await i.decode();
        x.drawImage(i, ...q);
      };
    await metti(binari, 0, 0, 560, 420);
    for (const [s, X, Y, w, h] of pezzi) await metti(s.replace('<svg', `<svg width="${w * 2}" height="${h * 2}"`), X, Y, w, h);
    return c.toDataURL('image/webp', 0.86).split(',')[1];
  });
  fs.writeFileSync(path.join(__dirname, '../figure/binari.webp'), Buffer.from(webp, 'base64'));
  await b.close();
})();
