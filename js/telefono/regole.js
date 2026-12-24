// Telefono: il regolamento del gioco, dal libretto in alto. I testi (pronti/regole.js) si caricano al primo tocco.
let regCarico = 0; // 0 da caricare, 1 in arrivo, 2 pronti
const regPronte = () => {
  if (regCarico) return regCarico === 2;
  regCarico = 1;
  const x = document.createElement('script');
  x.src = $('#pregole').href;
  x.onload = () => {
    regCarico = 2;
    disegna();
  };
  // rete lenta: si riprova da solo
  x.onerror = () =>
    setTimeout(() => {
      regCarico = 0;
      disegna();
    }, 2500);
  document.head.append(x);
  return false;
};
const libretto = () => {
  const b = el('button', {
    class: 'libro',
    'aria-label': 'Regole del gioco',
    'aria-pressed': String(modifica === 'regole'),
    on: {
      click: () => {
        modifica = modifica === 'regole' ? false : 'regole';
        disegna();
        scrollTo(0, 0);
      },
    },
  });
  b.innerHTML = ico('book-open');
  return b;
};
V.regole = s => {
  const torna = el(
    'button',
    {
      class: 'btn pri sotto',
      on: {
        click: () => {
          modifica = false;
          disegna();
        },
      },
    },
    'Torna al gioco',
  );
  if (!regPronte()) return [el('h1', {}, s.me.rg[1]), el('p', { class: 's' }, 'Carico il regolamento…'), torna];
  const f = el('div', { class: 'regolam' });
  f.innerHTML = Regolamento.html(...s.me.rg);
  return [f, torna];
};
