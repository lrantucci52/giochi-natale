// Nomi, cose e città: le categorie. g il gruppo, l: 'h' solo nella serata Normale, n: 1 se vale anche il cognome o una parola dentro
// (per i nomi di persone famose), così «Brad Pitt» va bene sia per la B sia per la P.
const NOMI_GRUPPI = [
  ['c', 'Classiche'],
  ['f', 'Famosi e TV'],
  ['v', 'Vita vera'],
  ['r', 'Da ridere'],
  ['h', 'Da grandi'],
];
TESTI.nomi = [
  { g: 'c', t: 'Nome di persona' },
  { g: 'c', t: 'Cosa' },
  { g: 'c', t: 'Città' },
  { g: 'c', t: 'Nazione' },
  { g: 'c', t: 'Animale' },
  { g: 'c', t: 'Frutta o verdura' },
  { g: 'c', t: 'Mestiere' },
  { g: 'c', t: 'Sport' },
  { g: 'c', t: 'Parte del corpo' },
  { g: 'c', t: 'Vestito o accessorio' },
  { g: 'c', t: 'Marca' },
  { g: 'f', t: 'Personaggio famoso', n: 1 },
  { g: 'f', t: 'Cantante o gruppo', n: 1 },
  { g: 'f', t: 'Attore o attrice', n: 1 },
  { g: 'f', t: 'Calciatore', n: 1 },
  { g: 'f', t: 'Personaggio dei cartoni', n: 1 },
  { g: 'f', t: 'Film' },
  { g: 'f', t: 'Serie TV' },
  { g: 'f', t: 'Canzone' },
  { g: 'v', t: 'Cosa che trovi in frigo' },
  { g: 'v', t: 'Cosa che perdi sempre' },
  { g: 'v', t: 'Cosa che puzza' },
  { g: 'v', t: 'Paura o fobia' },
  { g: 'v', t: 'Bugia che dicono tutti' },
  { g: 'v', t: 'Cosa che fai di nascosto' },
  { g: 'v', t: 'Piatto o ingrediente' },
  { g: 'v', t: 'Cocktail o cosa da bere' },
  { g: 'r', t: 'Motivo per lasciare qualcuno' },
  { g: 'r', t: 'Scusa per non uscire' },
  { g: 'r', t: 'Cosa che fai da ubriaco' },
  { g: 'r', t: 'Regalo di Natale orrendo' },
  { g: 'r', t: 'Insulto da nonna' },
  { g: 'r', t: 'Nomignolo da fidanzati' },
  { g: 'r', t: 'Nome assurdo per un figlio' },
  { g: 'r', t: 'Motivo per farsi licenziare' },
  { g: 'r', t: 'Cosa da non urlare in chiesa' },
  { g: 'r', t: 'Reato' },
  { g: 'r', t: 'Superpotere inutile' },
  { g: 'r', t: 'Modo stupido di morire' },
  { g: 'r', t: 'Cosa da non dire a un colloquio' },
  { g: 'h', l: 'h', t: 'Parolaccia' },
  { g: 'h', l: 'h', t: 'Cosa da non dire a letto' },
  { g: 'h', l: 'h', t: 'Posto dove fare sesso' },
  { g: 'h', l: 'h', t: 'Modo di chiamare il pene' },
  { g: 'h', l: 'h', t: 'Mestiere da film porno' },
  { g: 'h', l: 'h', t: 'Cosa che ti smonta sul più bello' },
  { g: 'h', l: 'h', t: 'Scusa per non fare sesso' },
  { g: 'h', l: 'h', t: 'Nome d’arte da pornostar' },
  { g: 'h', l: 'h', t: 'Cosa da scrivere all’ex alle 3' },
  { g: 'h', l: 'h', t: 'Oggetto da non infilarsi' },
];
// le lettere: quelle con cui si trova sempre qualcosa, e quelle in più per chi vuole soffrire
const LETTERE = 'ABCDEFGILMNOPRSTV',
  // le tre che fanno penare, e quelle che non sono dell'alfabeto italiano o con cui non comincia niente (H)
  LETTERE_RARE = 'QUZ',
  LETTERE_FUORI = 'HJKWXY';
// che cosa scrivono le persone d'esempio nelle partite di prova, per le categorie già scelte: due parole a lettera, nell'ordine di LETTERE
const NOMI_PROVA = {
  'Nome di persona':
    'Anna,Andrea|Bruno,Beatrice|Carlo,Chiara|Dario,Diana|Elisa,Enrico|Fabio,Francesca|Gaia,Giorgio|Irene,Ivan|Luca,Laura|Marco,Marta|Nicola,Noemi|Olga,Omar|Paolo,Paola|Rita,Riccardo|Sara,Stefano|Tommaso,Teresa|Valerio,Viola',
  Cosa: 'Aspirapolvere,Accendino|Bottiglia,Borsa|Ciabatta,Chiodo|Divano,Dado|Elastico,Elmetto|Forchetta,Forbici|Gomma,Guanto|Imbuto,Interruttore|Lampada,Lenzuolo|Martello,Moka|Nastro,Naftalina|Ombrello,Orologio|Padella,Pentola|Righello,Rasoio|Sedia,Scopa|Tavolo,Telecomando|Vaso,Valigia',
  Città:
    'Ancona,Atene|Bologna,Berlino|Catania,Cagliari|Dublino,Dubai|Empoli,Edimburgo|Firenze,Foggia|Genova,Ginevra|Imola,Istanbul|Lecce,Londra|Milano,Madrid|Napoli,Novara|Oristano,Oslo|Palermo,Parigi|Roma,Rimini|Siena,Siviglia|Torino,Trieste|Venezia,Verona',
  Animale:
    'Aquila,Ape|Balena,Bue|Cane,Cavallo|Delfino,Dromedario|Elefante,Ermellino|Foca,Formica|Gatto,Giraffa|Ippopotamo,Istrice|Leone,Lupo|Mucca,Maiale|Narvalo,Nibbio|Orso,Oca|Panda,Pinguino|Rana,Riccio|Serpente,Struzzo|Tigre,Topo|Volpe,Vespa',
  'Personaggio famoso':
    'Alberto Angela,Adele|Brad Pitt,Beyoncé|Checco Zalone,Cleopatra|Dante,Di Caprio|Einstein,Elodie|Fedez,Freddie Mercury|Gerry Scotti,Garibaldi|Ilary Blasi,Icardi|Lady Gaga,Laura Pausini|Maria De Filippi,Messi|Napoleone,Nino Frassica|Obama,Ornella Vanoni|Paolo Bonolis,Picasso|Raffaella Carrà,Rihanna|Shakira,Scamarcio|Totti,Tom Cruise|Valentino Rossi,Vasco Rossi',
  'Motivo per lasciare qualcuno':
    'Alito,Astrologia|Bugie,Balla da solo in casa|Corna,Calzini a letto|Dice «buongiornissimo»,Dorme sempre|È juventino,Egoismo|Fantacalcio,Fischia mentre cucina|Gelosia,Giochi di ruolo|Ignora i messaggi,Igiene|Letto rubato,Lascia la tavoletta alzata|Mamma sua,Mastica forte|Noia,Non ride mai|Odia i cani,Orologio in chat|Puzza di piedi,Pizza con l’ananas|Russa,Rutta a tavola|Si taglia le unghie a tavola,Suocera|Tirchio,Tradimento|Vocali da 8 minuti,Vegano di lunedì',
};
