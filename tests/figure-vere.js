// Le figure prese dal sito stesso: la ruota del Ruotone, quella dei sorteggi e i cavalli in corsa, fotografati dalla pagina vera.
// Le usa figure.js. Serve il server delle prove acceso (node server.js).
const CASA = `http://localhost:${process.env.PORTA || 8123}/`;
const FOTO = {
  ruotone: async () => {
    const W = 1200,
      tela = () =>
        Object.assign(document.createElement("canvas"), {
          width: W,
          height: W,
        }),
      [sopra, disco, foglio] = [tela(), tela(), tela()],
      x = foglio.getContext("2d"),
      I = await Ruotone.carica(),
      d = W * 0.12;
    await document.fonts.load("800 40px Inter");
    Palco.cornice(sopra, W);
    sopra.getContext("2d").drawImage(I.stella, -d / 2, -d / 2, d, d);
    await Ruotone.disegna(disco, W * 0.9);
    x.translate(W / 2, W / 2);
    x.rotate(0.1);
    x.drawImage(disco, -W * 0.45, -W * 0.45);
    x.rotate(-0.1);
    x.drawImage(sopra, -W / 2, -W / 2);
    // le lampadine: nel gioco le fa il foglio di stile
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        q = [Math.sin(a) * W * 0.473, -Math.cos(a) * W * 0.473],
        g = x.createRadialGradient(...q, 0, ...q, W * 0.02);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.35, "#ffe9a0");
      g.addColorStop(1, "#ffd76a00");
      x.fillStyle = g;
      x.fillRect(q[0] - W * 0.02, q[1] - W * 0.02, W * 0.04, W * 0.04);
    }
    return foglio.toDataURL();
  },
  cavalli: async () => {
    const t = document.createElement("canvas"),
      s = (document.body.append(t), Scena(t)),
      F = ippoForme(s),
      luce = IPPO_LUCE.giorno,
      cose = [],
      [giro, alto, lontano, mira] = [0.42, 0.1, 5, [0.42, 1.06, 0]];
    [t.width, t.height] = [1680, 1260];
    // [corsia, avanti, di lato, momento della falcata]
    for (const [k, x, z, f] of [
      [3, 0.72, -0.95, 0.42],
      [1, 0.4, -0.4, 0.62],
      [0, -0.2, 0.3, 0.1],
    ]) {
      const ossa = new Float32Array(16 * CAV_OSSA),
        m = Mat.da(FERMO3, [x, 0, z]),
        [manto, crini, balze, maniche] = CAV_MANTI[k];
      cavPosa(ossa, { f, r: 1 });
      cose.push(
        { f: F.cavallo, fo: F.cavalloOmbra, m, c: lineare(manto), z: ossa, tinte: [CAV_COLORI[k], crini, balze, maniche].flatMap(lineare), lucido: 0.3 }, // prettier-ignore
        { f: F.numero, m: Mat.per(m, ossa.subarray(0, 16)), c: [0.86, 0.86, 0.84], q: [k * 0.125, 0.5, 0.125, 0.125], su: 1, piatto: 1 }, // prettier-ignore
      );
    }
    s.disegna({
      cose,
      occhio: [
        mira[0] + Math.sin(giro) * Math.cos(alto) * lontano,
        mira[1] + Math.sin(alto) * lontano,
        Math.cos(giro) * Math.cos(alto) * lontano,
      ],
      mira,
      raggio: 3,
      centro: [0, 0, 0],
      sole: [-0.2, 0.68, 0.7],
      buio: luce.buio,
      luce: luce.luce,
      nebbia: [...lineare(luce.basso), 0],
      ombre: true,
      profondo: 60,
    });
    return t.toDataURL();
  },
  calcio: async () => {
    const t = document.createElement("canvas"),
      s = (document.body.append(t), Scena(t)),
      F = stForme(s),
      ossa = new Float32Array(16 * OSSA),
      maglia = "#e8483f",
      m = Mat.da(Mat.giro([0, 1, 0], -0.55), [0, 0, 0]),
      luce = IPPO_LUCE.giorno;
    [t.width, t.height] = [1200, 1200];
    // il momento del tiro: la palla è appena partita
    stPosa(ossa, { f: 1.2, r: 0.2, t: 0.1 });
    s.disegna({
      cose: [
        {
          f: F.uomo1,
          fo: F.uomoOmbra,
          m,
          c: lineare(maglia),
          z: ossa,
          tinte: camTinte(maglia, 9, 0),
          lucido: 0.12,
        },
        {
          f: F.palla,
          m: Mat.da(
            Mat.giro([0, 0, 1], 0.6),
            [0.52, 0.26, 0.42],
            [1.35, 1.35, 1.35],
          ),
          c: [1, 1, 1],
        },
      ],
      campo: 0.38,
      occhio: [0.2, 0.75, 3.2],
      mira: [0.12, 0.49, 0],
      raggio: 2,
      centro: [0, 0, 0],
      sole: [-0.2, 0.68, 0.7],
      buio: luce.buio,
      luce: luce.luce,
      nebbia: [...lineare(luce.basso), 0],
      ombre: true,
      profondo: 60,
    });
    return t.toDataURL();
  },
  // questa è fatta di forme e fogli di stile: resta sola nella pagina e si fotografa
  ruota: () => {
    const L = [
      "Marco",
      "Giulia",
      "Ale",
      "Sara",
      "Luca",
      "Fede",
      "Teo",
      "Vale",
    ].map((t, _, a) => ({ t, q: 1 / a.length }));
    document.body.innerHTML = `<style>html,body{background:none!important}body::before,body::after{display:none!important}</style><div class="disco" id="foto" style="position:fixed;left:0;top:0;width:700px;height:700px;max-width:none"><svg viewBox="-100 -100 200 200" id="disco" style="transform:rotate(-14deg)">${giraDisegno(L)}</svg>${GIRA_FERMO}</div>`;
  },
};
module.exports = async (b, nome) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(CASA);
  await p.waitForFunction(
    () => typeof giraDisegno === "function" && typeof ippoForme === "function",
  );
  let dati = await p.evaluate(FOTO[nome]);
  if (!dati) {
    await p.waitForTimeout(300);
    dati =
      "data:image/png;base64," +
      (await p.locator("#foto").screenshot({ omitBackground: true })).toString(
        "base64",
      );
  }
  await p.close();
  return dati;
};
