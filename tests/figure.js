// Crea le figure dei giochi (figure/*.webp): oggetti 3D di Fluent Emoji (Microsoft, licenza MIT) e carte nostre, composti in una scena.
// uso, dalla cartella tests: node figure.js [gioco,gioco]. Gli oggetti si scaricano da soli in out/oggetti.
// I pezzi vero:… sono fotografati dal sito stesso (tests/figure-vere.js): prima si accende node server.js
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const fs = require("fs"),
  path = require("path"),
  vere = require("./figure-vere"),
  QUI = path.join(__dirname, ".."),
  OGGETTI = path.join(__dirname, "out/oggetti"),
  FONTE =
    "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/";
// [oggetto, x, y del centro, grandezza, gradi]; dal fondo a davanti, foglio 560 × 420.
// Le carte sono mazzo:numero (n napoletane, f francesi, u Uno), le fiches fiche:valore, i dadi dado:numero e bicchiere:0, la rivoltella revolver:0
const F = {
  // la prima pagina: aggiungere giocatori, dare un’occhiata
  gruppo: [
    ["smiling_face_with_sunglasses", 165, 240, 205, -10],
    ["cowboy_hat_face", 405, 235, 215, 10],
    ["partying_face", 285, 225, 250, 0],
  ],
  guarda: [["eyes", 175, 235, 290, 0]],
  meme: [
    ["framed_picture", 230, 215, 300, -8],
    ["rolling_on_the_floor_laughing", 410, 270, 215, 10],
  ],
  mai: [
    ["raised_hand", 180, 200, 230, -16],
    ["see-no-evil_monkey", 360, 235, 290, 4],
  ],
  bevi: [
    ["flushed_face", 190, 205, 235, -8],
    ["beer_mug", 365, 235, 275, 8],
  ],
  ovvia: [
    ["bar_chart", 235, 205, 300, -8],
    ["microphone", 395, 255, 230, 14],
  ],
  tabu: [
    ["megaphone", 180, 190, 235, -10],
    ["zipper-mouth_face", 365, 240, 270, 8],
  ],
  raffica: [
    ["stopwatch", 200, 215, 285, -8],
    ["speech_balloon", 390, 205, 230, 8],
  ],
  rovescio: [
    ["upside-down_face", 205, 215, 285, -8],
    ["cross_mark", 400, 235, 190, 8],
  ],
  frecce: [["bersaglio:0", 280, 212, 372, 0]],
  fronte: [
    ["thinking_face", 290, 250, 290, 0],
    ["telefono:?", 290, 128, 235, -5],
  ],
  lettere: [
    ["let:A:g", 160, 235, 165, -14],
    ["let:?:n", 420, 240, 165, 13],
    ["let:S:v", 290, 205, 190, -2],
  ],
  sintonia: [
    ["radio", 200, 235, 270, -8],
    ["bullseye", 390, 215, 260, 8],
  ],
  mimi: [
    ["performing_arts", 215, 210, 290, -8],
    ["shushing_face", 395, 255, 220, 8],
  ],
  parole: [
    ["speech_balloon", 250, 200, 310, -4],
    ["game_die", 390, 275, 190, 10],
  ],
  impostore: [
    ["magnifying_glass_tilted_left", 170, 270, 200, -8],
    ["disguised_face", 350, 215, 300, 6],
  ],
  nomi: [
    ["globe_showing_europe-africa", 390, 160, 210, 0],
    ["spiral_notepad", 230, 235, 270, -8],
    ["pencil", 400, 290, 190, 8],
  ],
  disegna: [
    ["artist_palette", 250, 220, 310, -8],
    ["paintbrush", 420, 210, 220, 12],
  ],
  carte: [
    ["smiling_face_with_horns", 180, 185, 220, -12],
    ["joker", 355, 235, 285, 10],
  ],
  probabile: [
    ["eyes", 170, 165, 180, -10],
    ["backhand_index_pointing_right", 210, 300, 190, -14],
    ["crystal_ball", 390, 225, 285, 4],
  ],
  completa: [
    ["speech_balloon", 260, 195, 310, -4],
    ["pencil", 400, 285, 200, 6],
  ],
  lati: [["balance_scale", 330, 220, 330, 0]],
  trivia: [
    ["light_bulb", 175, 210, 230, -16],
    ["brain", 360, 235, 280, 6],
  ],
  sapientoni: [
    ["money_bag", 170, 280, 185, -10],
    ["trophy", 345, 215, 310, 6],
  ],
  fake: [
    ["newspaper", 225, 225, 290, -8],
    ["lying_face", 390, 250, 230, 8],
  ],
  lingua: [
    ["speech_balloon", 195, 160, 210, -8],
    ["globe_showing_europe-africa", 360, 235, 285, 6],
  ],
  emoji: [
    ["popcorn", 185, 225, 245, -10],
    ["clapper_board", 365, 235, 270, 8],
  ],
  numero: [
    ["input_numbers", 170, 265, 190, -12],
    ["bullseye", 350, 215, 300, 4],
  ],
  lupus: [
    ["full_moon", 205, 160, 230, 0],
    ["wolf", 355, 240, 300, 4],
  ],
  vero: [
    ["face_with_monocle", 175, 195, 215, -12],
    ["lying_face", 355, 240, 275, 6],
  ],
  conosci: [
    ["thinking_face", 190, 205, 230, -10],
    ["heart_with_arrow", 370, 235, 265, 8],
  ],
  soldi: [
    ["money_with_wings", 190, 165, 225, -10],
    ["money-mouth_face", 360, 245, 270, 8],
  ],
  intesa: [
    ["speech_balloon", 180, 155, 180, -8],
    ["handshake", 340, 240, 310, 0],
  ],
  chi: [
    ["prince", 165, 220, 215, -8],
    ["robot", 460, 200, 185, 8],
    ["detective", 320, 240, 280, 0],
  ],
  navale: [
    ["collision", 185, 160, 180, -10],
    ["ship", 340, 225, 320, 0],
  ],
  russa: [
    ["skull", 420, 270, 190, 10],
    ["revolver:0", 235, 210, 300, -10],
  ],
  bomba: [
    ["collision", 230, 185, 280, -10],
    ["bomb", 360, 250, 260, 6],
  ],
  cinque: [
    ["high_voltage", 180, 200, 220, -10],
    ["stopwatch", 355, 230, 295, 8],
  ],
  stress: [
    ["alarm_clock", 185, 230, 230, -12],
    ["exploding_head", 365, 225, 290, 6],
  ],
  sfide: [
    ["party_popper", 185, 215, 220, -10],
    ["boxing_glove", 360, 230, 295, 6],
  ],
  sicbo: [
    ["dado:2", 150, 170, 158, -14],
    ["dado:6", 405, 165, 158, 12],
    ["dado:5", 268, 268, 172, -4],
    ["fiche:100", 432, 318, 118, 0],
  ],
  ruotone: [
    ["vero:ruotone", 265, 208, 384, 0],
    ["wrapped_gift", 455, 318, 160, 10],
  ],
  roulette: [
    ["roulette:0", 250, 205, 350, 0],
    ["fiche:50", 415, 285, 130, 10],
    ["fiche:100", 470, 340, 130, -8],
  ],
  slot: [
    ["slot_machine", 270, 225, 330, -4],
    ["cherries", 455, 300, 150, 10],
  ],
  schedina: [
    ["receipt", 165, 205, 250, -8],
    ["vero:calcio", 335, 212, 420, 0],
  ],
  cavalli: [["vero:cavalli", 280, 212, 556, 0]],
  santa: [
    ["christmas_tree", 210, 190, 290, -4],
    ["wrapped_gift", 380, 270, 225, 8],
  ],
  tombola: [
    ["admission_tickets", 220, 205, 280, -8],
    ["coin", 400, 285, 180, 8],
  ],
  ruota: [["vero:ruota", 285, 210, 384, 0]],
  dadi: [
    ["game_die", 220, 235, 230, -14],
    ["game_die", 400, 220, 260, 12],
  ],
  libero: [
    ["joystick", 215, 225, 260, -8],
    ["trophy", 390, 235, 240, 8],
  ],
  premi: [
    ["coin", 180, 280, 185, -8],
    ["1st_place_medal", 420, 200, 200, 8],
    ["money_bag", 310, 235, 270, 0],
  ],
  // i pezzi del tavoliere (cartella tavoliere/): tvl:nome
  forza4: [
    ["tvl:quattro", 265, 205, 400, -7],
    ["tvl:gettone1", 455, 315, 135, 10],
  ],
  dama: [
    ["tvl:nP-dama", 175, 160, 205, -8],
    ["tvl:nP-dama", 205, 300, 190, 6],
    ["tvl:bD-dama", 365, 225, 265, 6],
  ],
  scacchi: [
    ["tvl:nQ", 175, 215, 290, -9],
    ["tvl:bR", 420, 245, 240, 9],
    ["tvl:bN", 300, 225, 315, 0],
  ],
  tris: [
    ["cross_mark", 215, 190, 220, -10],
    ["hollow_red_circle", 385, 250, 215, 0],
  ],
  briscola: [
    ["n:39", 185, 235, 178, -17],
    ["n:0", 395, 235, 178, 17],
    ["n:19", 290, 210, 190, 0],
  ],
  scopa: [
    ["n:12", 200, 235, 176, -14],
    ["n:3", 380, 235, 176, 14],
    ["n:6", 290, 212, 192, 0],
  ],
  scopone: [
    ["n:29", 150, 245, 160, -21],
    ["n:15", 245, 222, 170, -7],
    ["n:36", 340, 222, 170, 7],
    ["n:9", 435, 245, 160, 21],
  ],
  tressette: [
    ["n:32", 185, 235, 178, -17],
    ["n:31", 395, 235, 178, 17],
    ["n:30", 290, 210, 190, 0],
  ],
  uno: [
    ["u:7", 160, 245, 172, -24],
    ["u:44", 245, 212, 172, -8],
    ["u:62", 335, 212, 172, 8],
    ["u:104", 420, 245, 172, 24],
  ],
  bugia: [
    ["b:12", 165, 240, 178, -18],
    ["b:13", 285, 212, 178, -3],
    ["b:8", 410, 240, 178, 15],
  ],
  bugiad: [
    ["dado:5", 175, 285, 150, -14],
    ["dado:3", 395, 295, 140, 12],
    ["bicchiere:0", 285, 195, 270, 6],
  ],
  blackjack: [
    ["f:0", 205, 200, 215, -12],
    ["f:25", 345, 215, 215, 8],
    ["fiche:100", 180, 335, 118, 0],
    ["fiche:5", 440, 325, 130, 0],
  ],
  poker: [
    ["f:22", 165, 250, 165, -26],
    ["f:23", 235, 215, 165, -9],
    ["f:24", 315, 210, 165, 6],
    ["f:25", 390, 240, 165, 21],
    ["fiche:500", 300, 345, 120, 0],
  ],
  burraco: [
    ["f:19", 160, 250, 172, -24],
    ["f:20", 245, 215, 172, -8],
    ["f:1", 335, 215, 172, 8],
    ["f:22", 420, 250, 172, 24],
  ],
};
const prendi = async (f) => {
  const qui = path.join(OGGETTI, f + ".png");
  if (!fs.existsSync(qui)) {
    const n = f[0].toUpperCase() + f.slice(1).replace(/_/g, " ");
    let r;
    for (const u of [
      `${n}/3D/${f}_3d.png`,
      `${n}/Default/3D/${f}_3d_default.png`,
    ]) {
      r = await fetch(FONTE + encodeURI(u));
      if (r.ok) break;
    }
    if (!r.ok) throw Error("Oggetto non trovato: " + f);
    fs.writeFileSync(qui, Buffer.from(await r.arrayBuffer()));
  }
  return "data:image/png;base64," + fs.readFileSync(qui).toString("base64");
};
(async () => {
  fs.mkdirSync(OGGETTI, { recursive: true });
  const solo = process.argv[2]?.split(","),
    b = await chromium.launch(),
    p = await b.newPage({ viewport: { width: 560, height: 420 } }),
    mazzi = [
      "mazzo",
      "mazzo-uno",
      "mazzo-francese",
      "bugiardo",
      "fiches",
      "revolver",
      "roulette",
      "tavoliere",
      "bersaglio",
    ]
      .map((f) => fs.readFileSync(`${QUI}/js/comune/${f}.js`, "utf8"))
      .join("\n");
  await p.goto("file://" + QUI + "/lib/carte-LICENZA.txt");
  for (const [k, L] of Object.entries(F)) {
    if (solo && !solo.includes(k)) continue;
    const pezzi = [];
    for (const [f, ...r] of L)
      pezzi.push([
        f.includes(":") ? f : await prendi(f),
        ...r,
        f.startsWith("vero:") && (await vere(b, f.slice(5))),
      ]);
    await p.evaluate(
      async ([pezzi, mazzi, base]) => {
        const {
          Mazzo,
          Fiches,
          Bugia,
          Revolver,
          Roulette,
          Tavoliere,
          Bersaglio,
        } = new Function(
          mazzi +
            "\nreturn { Mazzo, Fiches, Bugia, Revolver, Roulette, Tavoliere, Bersaglio };",
        )();
        document.documentElement.innerHTML = `<head><base href="${base}"><style>
          @font-face { font-family: Inter; src: url(font/inter.woff2); font-weight: 100 900 }
          body { margin: 0; background: transparent }
          .p { position: absolute; filter: drop-shadow(0 10px 12px #0006) }
          .p.dietro { filter: drop-shadow(0 10px 12px #0006) brightness(.86) }
          .p > * { display: block; width: 100%; height: auto }
          .carta { border-radius: 14px; overflow: hidden; background: #fffef8; aspect-ratio: var(--f) }
          .carta > * { display: block; width: 100%; height: 100%; object-fit: cover }
        </style></head><body>${pezzi
          .map(([f, x, y, s, g, foto], i) => {
            const [m, v] = f.startsWith("data:") ? [] : f.split(":"),
              dentro = !m
                ? `<img src="${f}">`
                : foto
                  ? `<img src="${foto}">`
                  : m === "roulette"
                    ? '<canvas class="rlegno"></canvas><canvas class="rdisco" style="position:absolute;inset:0"></canvas>'
                    : m === "bersaglio"
                      ? '<canvas class="fbers"></canvas><canvas class="fvolo" style="position:absolute;left:-25%;top:-25%;width:150%"></canvas>'
                      : m === "fiche"
                        ? Fiches.svg(+v)
                        : m === "telefono"
                          ? `<div style="display:grid;place-items:center;aspect-ratio:1.9;border-radius:9%/17%;border:${s * 0.035}px solid #1d1d22;box-sizing:border-box;background:#d9561a;color:#fff;font:800 ${s * 0.36}px/1 Inter">${v}</div>`
                          : m === "tvl"
                            ? v === "quattro"
                              ? `<div style="position:relative;height:${s * 0.8669}px"><div style="position:absolute;inset:3%;border-radius:18px;background:#0b1a33"></div>${[..."..................0.....01....001...01101."].map((x, i) => (x === "." ? "" : `<img src="tavoliere/gettone${x}.webp" style="position:absolute;width:13.314%;${Tavoliere.posto("forza4", i)}">`)).join("")}<img src="tavoliere/forza4.webp" style="position:absolute;width:100%;height:100%"></div>`
                              : `<img src="tavoliere/${v}.webp">`
                            : m === "let"
                              ? `<div style="display:grid;place-items:center;aspect-ratio:1;border-radius:17%;font:800 ${s * 0.6}px/1 Inter;${{ v: "background:#2c9150;color:#fff", g: "background:#f0bd2d;color:#221a00", n: "background:#5a5a62;color:#fff" }[f.split(":")[2]]};box-shadow:inset 0 -${s * 0.07}px 0 #0000003d">${v}</div>`
                              : m === "dado"
                                ? Bugia.dado(+v)
                                : m === "revolver"
                                  ? Revolver.figura()
                                  : m === "bicchiere"
                                    ? Bugia.bicchiere("")
                                    : `<div class="carta" style="--f:${Mazzo.FORMA[m]}">${Mazzo.faccia(+v, m)}</div>`;
            return `<div class="p ${!m && i < pezzi.length - 1 ? "dietro" : ""}" style="left:${x}px;top:${y}px;width:${s}px;transform:translate(-50%,-50%) rotate(${g}deg)">${dentro}</div>`;
          })
          .join("")}</body>`;
        await document.fonts.load("800 40px Inter");
        if (document.querySelector(".rlegno")) {
          Roulette.cornice(document.querySelector(".rlegno"), 700);
          Roulette.disco(document.querySelector(".rdisco"), 700);
        }
        if (document.querySelector(".fbers")) {
          Bersaglio.dipingi(document.querySelector(".fbers"), 744, 456);
          const t = document.querySelector(".fvolo"),
            c = t.getContext("2d"),
            vista = (x, y, z) => [x - z * 0.5, -y - z * 0.22, 1 + z / 1500];
          t.width = t.height = 744 * 1.5;
          // la freccetta più grande del vero: la figura si vede piccola
          for (const [x, y, col] of [[2, 1, "#e5484d"]]) {
            c.setTransform(2.7, 0, 0, 2.7, t.width / 2 + x, t.height / 2 - y);
            const f = Bersaglio.posizione(0, 0);
            Bersaglio.ombra(c, f, vista);
            Bersaglio.freccia(c, { ...f, col }, vista);
          }
        }
        await Promise.all([...document.images].map((i) => i.decode()));
      },
      [pezzi, mazzi, "file://" + QUI + "/"],
    );
    const png = await p.screenshot({ omitBackground: true });
    // in webp, leggero: si carica solo quando serve
    const webp = await p.evaluate(async (s) => {
      const i = new Image();
      i.src = "data:image/png;base64," + s;
      await i.decode();
      const c = document.createElement("canvas");
      [c.width, c.height] = [i.width, i.height];
      c.getContext("2d").drawImage(i, 0, 0);
      return c.toDataURL("image/webp", 0.86).split(",")[1];
    }, png.toString("base64"));
    fs.writeFileSync(`${QUI}/figure/${k}.webp`, Buffer.from(webp, "base64"));
  }
  await b.close();
})();
