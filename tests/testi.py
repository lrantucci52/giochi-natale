"""Rifà js/testi/ dal file dei contenuti (fuori dal repository): python3 tests/testi.py contenuti.json
Scrive solo i giochi che trova. Sistema apostrofi e virgolette, toglie i doppioni e dice quanti testi ha scritto."""
import json, os, re, sys

d = json.load(open(sys.argv[1]))
G = {g["id"]: g for g in d["giochi"]}
X = d["extra"]
S = X["testi_sito"]
FUORI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "js", "testi")


def a(s):  # testo pulito: apostrofi tipografici, virgolette basse
    if not isinstance(s, str):
        return s
    s = re.sub(r'"([^"]*)"', r"«\1»", s.replace("'", "’"))
    return re.sub(r"“([^”]*)”", r"«\1»", s).strip()


def u(s):
    s = a(s)
    return s[0].upper() + s[1:]


# correzioni fatte rileggendo: il testo com'è nei contenuti (già pulito) → come deve essere; None = tolto
RILETTI = {
    "Gesù moltiplicò il pane, il vino e, poco noto, ___.": "Gesù moltiplicò i pani, i pesci e, poco noto, ___.",
    **dict.fromkeys(
        """un mare di guai|una sorpresa salata|la forza oscura|essere ricco|fare la cosa giusta|un set di asciugamani, di nuovo
un fuorigioco di un’unghia|un menisco in regalo|un colpo d’aria|un ombrellone in prima fila|perdere male|il cugino di Milano
la follia di un uomo|Massimo Boldi in una mostra d’arte|una pernacchia di Boldi|Pippo Baudo, che l’aveva inventato lui|Piero Angela, che ci manca
un congiuntivo sbagliato con sicurezza|una carbonara con la panna|scoprire una parente su OnlyFans|il Molise|un buco del culo sbiancato
un pelo pubico tra i denti|nascondere un’erezione|una busta chiusa da Maria|una rissa per l’ultima fetta|una multa per ogni anno di vita
la zia che vota con la pancia|il leg day|un viaggio in India per ritrovarsi e perdere il bagaglio|un falò di confronto in parrocchia
un documentario sui trichechi|una puntata di Don Matteo con troppi morti|un Babbo Natale con il fiatone""".replace("\n", "|").split("|")
    ),
}


def riga(x):
    return "  " + json.dumps(x, ensure_ascii=False)


def base(x, /, **k):
    """i campi comuni: l tono, f difficoltà, es esempi della «i»"""
    if x.get("livello"):
        k["l"] = x["livello"][0]
    if x.get("difficolta"):
        k["f"] = x["difficolta"]
    if x.get("esempi"):
        k["es"] = [a(e) for e in x["esempi"][:2]]
    return k


def riletti(L):
    ok = []
    for x in L:
        t = x.get("t") if isinstance(x, dict) else None
        n = RILETTI.get(t, t)
        if t and not n:
            continue
        ok.append({**x, "t": n} if t else x)
    return ok


def scrivi(k, titolo, L, prima="", dopo=""):
    visti, ok = set(), []
    for x in riletti(L):
        c = json.dumps({n: v for n, v in x.items() if n not in ("l", "es", "f")}, ensure_ascii=False).lower()
        if c in visti:
            print("  doppione tolto in", k, c[:90])
            continue
        visti.add(c)
        ok.append(x)
    s = f"// {titolo}: un testo per riga.\n{prima}TESTI.{k} = [\n" + ",\n".join(map(riga, ok)) + f"\n];\n{dopo}"
    with open(os.path.join(FUORI, k + ".js"), "w") as f:
        f.write(s)
    print(k, len(ok))


def elenco(nome, L):
    return f"const {nome} = [\n" + ",\n".join(map(riga, riletti(L))) + "\n];\n"


C = lambda i: G[i]["contenuti"]
NOTA = " l = tono: s soft, h hard; f = difficoltà: 1 facile, 2 media, 3 difficile; es = esempi del punto «i»"
scrivi("vero", "Vero o falso." + NOTA, [base(x, t=a(x["testo"])) for x in C("vero-falso")])
scrivi("cinque", "Cinque secondi." + NOTA, [base(x, t=u(re.sub(r"^Dimmi ", "", x["testo"]))) for x in C("cinque-secondi")])
scrivi("probabile", "Chi è più probabile che…" + NOTA, [base(x, t=re.sub(r"^Chi è più probabile che ", "", a(x["testo"]))) for x in C("piu-probabile")])
scrivi("soldi", "Lo faresti per soldi?" + NOTA + "; c = cifra", [base(x, t=a(x["testo"]), c=x["cifra"]) for x in C("soldi")])
scrivi("lati", "Questo o quello." + NOTA, [base(x, a=a(x["a"]), b=a(x["b"])) for x in C("minoranza")])
scrivi("conosci", "Quanto mi conosci?" + NOTA + "; o = risposte", [base(x, t=a(x["testo"]), o=[a(o) for o in x["opzioni"]]) for x in C("conosci")])
scrivi("completa", "Completa la frase." + NOTA, [base(x, t=a(x["testo"])) for x in C("completa")])
scrivi("impostore", "L’impostore." + NOTA + "; c = categoria, a = aiuto, s = parola simile, per l’infiltrato", [base(x, t=u(x["parola"]), c=a(x["categoria"]), a=u(x["aiuto"]), s=u(x["simile"])) for x in C("impostore")])
scrivi("manche", "Tre manche." + NOTA, [base(x, t=u(x["testo"])) for x in C("tre-manche")])
scrivi("intesa", "L’intesa vincente." + NOTA, [base(x, t=u(x["testo"])) for x in C("intesa-vincente")])
scrivi("canta", "Canticchiala." + NOTA + "; c = chi la canta", [base(x, t=a(x["titolo"]), c=a(x["artista"])) for x in C("canticchia")])
scrivi("stress", "Stress quiz." + NOTA + "; c = risposta", [base(x, t=a(x["domanda"]), c=u(str(x["risposta"]))) for x in C("stress-quiz")])
scrivi("sfide", "Sfide lampo." + NOTA + "; p = prova, c = che cosa serve", [base(x, t=a(x["nome"]), p=a(x["prova"]), c=a(x["serve"])) for x in C("sfide-lampo")])
scrivi("ridere", "Prova a non ridere", [base(x, t=a(x["testo"])) for x in C("non-ridere")])
scrivi("bomba", "La bomba." + NOTA, [base(x, t=a(x["t"])) for x in S["bomba"]])
scrivi("numero", "Chi va più vicino." + NOTA + "; c = la risposta, un numero", [base(x, t=a(x["t"]), c=x["c"]) for x in S["numero"]])
scrivi("emoji", "Film e serie TV in emoji." + NOTA + "; c = gli indizi, s = 1 se è una serie TV", [base(x, t=a(x["t"]), c=x["c"], **({"s": 1} if x.get("tipo") == "serie" else {})) for x in S["emoji"]])

j = G["sapientoni"]
cat = j["categorie"]
scrivi(
    "sapientoni",
    "Jeopardy. k = numero della categoria nell’elenco qui sotto, v = valore, t = domanda, c = risposta",
    [base({**x, "difficolta": 0}, k=cat.index(x["categoria"]), v=x["valore"], t=a(x["domanda"]), c=a(str(x["risposta"]))) for x in j["contenuti"]],
    elenco("CATEGORIE", [a(c) for c in cat]),
    "// domanda finale\n" + elenco("FINALI", [base(x, t=a(x["domanda"]), c=a(str(x["risposta"]))) for x in j["finali"]]),
)
if "trivia" in G:
    j = G["trivia"]
    cat = j["categorie"]
    scrivi(
        "trivia",
        "Trivia. k = numero della categoria, t = domanda, c = risposta giusta, e = le tre sbagliate, x = curiosità" + NOTA,
        [base(x, k=cat.index(x["categoria"]), t=a(x["d"]), c=a(str(x["r"])), e=[a(str(e)) for e in x["errate"]], **({"x": a(x["spiega"])} if x.get("spiega") else {})) for x in j["contenuti"]],
        elenco("TEMI", [a(c) for c in cat]),
    )
if "non-ho-mai" in G:
    scrivi("mai", "Non ho mai." + NOTA, [base(x, t=a(x["testo"])) for x in C("non-ho-mai")])
if "disegna" in G:
    scrivi("disegna", "Disegna e indovina." + NOTA, [base(x, t=u(x["parola"])) for x in C("disegna")])
if "dis" in C("indovina-chi")[0]:
    CAMPI = ["Musica", "TV", "Internet e soldi", "Cinema", "Storia e cultura", "Politica e potere", "Sport", "Supereroi e fumetti", "Film e serie", "Cartoni e anime", "Videogiochi", "Miti e leggende"]
    SEGNI = dict(zip("microfono stella pallone cuore bandiera telefono libro pistola soldi spada fulmine chitarra padella pennello casco racchetta bacchetta macchina-foto bilancia".split(), "🎤 ⭐ ⚽ ❤️ 🏛️ 📱 📖 🔫 💰 ⚔️ ⚡ 🎸 🍳 🎨 🏁 🎾 🪄 📷 ⚖️".split()))

    def ritratto(x):
        d = x["dis"]
        segno = d.get("simbolo") or SEGNI.get(d.get("oggetto"), "")
        if d.get("solo_iniziali"):
            return "|||||" + segno
        capelli = d.get("capelli", "corti")
        if capelli == "mossi" and not x["donna"]:
            capelli = "ciuffo"  # i capelli mossi del disegno sono lunghi
        return "|".join([capelli, d.get("colcap", ""), d.get("testa", ""), d.get("vestito", ""), d.get("colves", ""), segno, d.get("pelle", ""), d.get("barba", ""), "+".join(d.get("viso", [])), d.get("occhiali", "")]).rstrip("|")

    si = lambda v: 1 if v else 0
    scrivi(
        "chi",
        "Indovina chi?. r = persona reale, d = donna, i = italiano, v = in vita, c = numero della categoria, z = il ritratto (js/comune/ritratto.js)",
        [{**base(x), "t": a(x["nome"]), "c": CAMPI.index(x["categoria"]), "r": si(x["reale"]), "d": si(x["donna"]), "i": si(x["italiano"]), **({"v": si(x["vivo"])} if x.get("vivo") is not None else {}), "z": ritratto(x)} for x in C("indovina-chi")],
        elenco("CAMPI", CAMPI),
        "// domande suggerite\n" + elenco("CHI_DOMANDE", [base(x, t=a(x["testo"])) for x in G["indovina-chi"]["domande"]]),
    )
if "missione_segreta" in X:
    scrivi("missione", "Missione segreta: parole e frasi da infilare nei discorsi." + NOTA, [base(x, t=a(x["testo"])) for x in X["missione_segreta"]["parole"]])
if "lingua" in G:
    scrivi("lingua", "Riconosci la lingua. c = lingua, e = le altre, x = traduzione, {nome} = una persona presente, v = codice della voce, d = 1 si scrive da destra" + NOTA, [base(x, t=x["frase"].replace("'", "’"), c=a(x["lingua"]), e=[a(e) for e in x["altre"]], x=a(x["traduzione"]), v=x["voce"], **({"d": 1} if x.get("da_destra") else {})) for x in C("lingua")])
if "carte" in G:
    j = G["carte"]
    scrivi("carte", "Carte senza vergogna: le frasi, con ___ per ogni buco." + NOTA, [base(x, t=a(x["testo"])) for x in j["contenuti"]], "", "// le carte da tenere in mano\n" + elenco("RISPOSTE", [base(x, t=a(x["testo"])) for x in j["risposte"]]))
    f = os.path.join(os.path.dirname(sys.argv[1]), "carte-cah.json")
    if os.path.exists(f):
        j = json.load(open(f))
        gia = {a(x["testo"]).lower() for x in G["carte"]["contenuti"] + G["carte"]["risposte"]}
        L = lambda k: riletti([base(x, t=a(x["testo"])) for x in j[k] if a(x["testo"]).lower() not in gia])
        with open(os.path.join(FUORI, "carte-cah.js"), "w") as o:
            o.write(f"// {a(j['riga_crediti'])}\n// {j['sito']} {j['licenza_url']}\n// Solo questo file ha questa licenza: si aggiunge a js/testi/carte.js.\nTESTI.carte.push(\n" + ",\n".join(map(riga, L("frasi"))) + "\n);\nRISPOSTE.push(\n" + ",\n".join(map(riga, L("risposte"))) + "\n);\n")
        print("carte-cah", len(L("frasi")), len(L("risposte")))
for k, titolo, L in (
    ("mini", "Mini penitenze di Cinque secondi e Battaglia navale", X["mini_penitenze"]),
    ("penitenze", "Penitenze di chi si salva dallo shottino", X["shottino"].get("penitenze") or X["mini_penitenze"]),
    ("finale", "Penitenze per l’ultimo in classifica", X["penitenze_ultimo"]["lista"]),
):
    scrivi(k, titolo + ". l = tono: s soft, h hard", [base(x, t=a(x["testo"])) for x in L])
