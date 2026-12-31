// Le reazioni: una fila di faccine in fondo alla pagina di chi aspetta. Un tocco e la faccina sale in TV (js/tv/reazioni.js).
let reazioneDa = 0;
const reazioni = () =>
  el(
    'div',
    { class: 'reaz', role: 'group', 'aria-label': SOLO ? 'Manda una reazione a tutti' : 'Manda una reazione in TV' },
    ...FACCINE.map((t, v) =>
      el(
        'button',
        {
          'aria-label': t,
          on: {
            click: e => {
              const b = e.currentTarget;
              b.firstChild.animate?.(
                [{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.35)', offset: 0.35 }, { transform: 'none' }],
                { duration: 380, easing: 'ease-out' },
              );
              if (Date.now() - reazioneDa < 400) return; // chi tocca a raffica non riempie il collegamento
              reazioneDa = Date.now();
              vibra(10);
              manda({ t: 're', v });
            },
          },
        },
        el('img', { src: `reazioni/${v}.webp`, alt: '', width: 40, height: 40, draggable: 'false' }),
      ),
    ),
  );
