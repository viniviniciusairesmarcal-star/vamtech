"""O que se costuma dizer: palavras e quais vêm juntas -> app/lingua.bin. Aprende com as frases do cofre e com os textos do FLEURS e do MLS."""
import sys, os, re, json, math, struct, random, collections, unicodedata, numpy as np
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQ + "/.."); sys.path.insert(0, AQ)
from prepara import limpa, B; from dados import Gera; import treina
def dita(ps):                                            # como a frase é FALADA: "15 % de 80" -> "quinze por cento de oitenta"
    s = " ".join(ps); s = s.replace("*", " vezes ").replace("/", " dividido por ").replace("+", " mais ").replace("=", " "); s = re.sub(r"(?<=\d) ?- ?(?=\d)", " menos ", s); return limpa(re.sub(r"\b(\d+)h(\d\d)?\b", lambda m: m[1] + " horas" + (" e " + m[2] if m[2] else ""), s))
CHAMA = ["vamtech", "vamia"]
def pedidos(r):                                          # pedidos gerais: gerador das frases de pedidos.txt
    L, G = {}, []
    for l in open(AQ + "/pedidos.txt", encoding="utf8"):
        l = l.rstrip("\n")
        if l[:1] == "@": k, v = l[1:].split(" ", 1); L[k] = v.split("|")
        elif l and l[0] != "#": G.append(l)
    def abre(t):
        while (m := re.search(r"\(([^()]*)\)|\{(\w+)\}", t)): t = t[:m.start()] + (r.choice(m[1].split("|")) if m[2] is None else str(r.randint(1, 120)) if m[2] == "n" else r.choice(L[m[2]])) + t[m.end():]
        return t
    return lambda: limpa(re.sub(" +", " ", abre(r.choice(G))).strip())
def dominio(n, sem=3, fora=()):
    g = Gera(sem, fora); r = random.Random(sem); ks = list(g.arv); em = "samu policia bombeiros socorro apoio".split(); D = []
    ped = pedidos(r)
    while len(D) < n:
        if r.random() < .3:
            t = ped(); D += [("geral", (r.choice(CHAMA) + " " if r.random() < .4 else "") + t)] if t else []; continue
        k = r.choice(ks + ["nada"] * 7 + em); t = dita([w for w, _ in g.frase(k)])
        if not t: continue
        D.append((k, (r.choice(CHAMA) + " " if r.random() < .4 else "") + t))
    return D
def textos(): return [i[2] for n in ("indice", "mls") for i in json.load(open(f"{B}/pronto/{n}.json")) if i[4] in ("fleurs_train", "mls") and i[2].count(" ")]
if __name__ == "__main__":
    pv = [f for _, f in treina.provas()]; dom = [t for _, t in dominio(260000, fora=pv)]; ger = textos(); print(len(dom), "comandos,", len(ger), "textos"); cd, cg = collections.Counter(w for t in dom for w in t.split()), collections.Counter(w for t in ger for w in t.split())
    msw = json.load(open(f"{B}/pronto/indice.json")); cm = collections.Counter(i[2] for i in msw if i[4].startswith("mswc") and " " not in i[2])
    voc = set(w for w, c in cd.items() if c > 1) | set(w for w, c in cg.most_common(16000) if c > 3) | set(w for w, c in cm.items() if c > 4) | set(CHAMA)
    for a in os.listdir(AQ + "/../../cofre/IA/Palavras"):
        for l in open(AQ + "/../../cofre/IA/Palavras/" + a, encoding="utf8"):
            if l.startswith("- "): voc |= set((limpa(l[2:]) or "").split())
    V = ["<s>", "</s>", "<fora>"] + sorted(voc); ix = {w: i for i, w in enumerate(V)}; print(len(V), "palavras"); n1, n2, n3 = [collections.Counter() for _ in range(3)]; pd = sum(cd.values()); pg = sum(cg.values())
    for T, p in ((dom, .7 * 1e6 / pd), (ger, .3 * 1e6 / pg)):
        for t in T:
            q = [0, 0] + [ix.get(w, 2) for w in t.split()] + [1]
            for i in range(2, len(q)): n1[q[i]] += p; n2[q[i - 1], q[i]] += p; n3[q[i - 2], q[i - 1], q[i]] += p
    for w in cm: n1[ix.get(w, 2)] += .02 * cm[w] ** .5
    E = .08; qz = lambda p: min(255, max(0, round(-math.log(max(p, 1e-9)) / E))); S = sum(n1.values()) + .3 * len(V); u = [(n1[i] + .3) / S for i in range(len(V))]; n2 = {k: c for k, c in n2.items() if c > .55}; tot = collections.Counter()
    for (a, b), c in n2.items(): tot[a] += c
    n0 = collections.Counter(a for a, _ in n2); dsc = .5; viz = collections.defaultdict(list)
    for (a, b), c in n2.items(): viz[a].append((b, c))
    ini, seg, pro, rec = [0], [], [], []; lug = {}; base = {}
    for a in range(len(V)):
        t = tot[a] + .6 * n0[a] + 3; usado = 0; uu = 0
        for b, c in sorted(viz[a]): p = (c + (.6 * n0[a] + 3) * u[b]) / t; base[a, b] = p; lug[a, b] = len(seg); seg.append(b); pro.append(qz(p)); usado += p; uu += u[b]
        ini.append(len(seg)); rec.append(qz(max(1e-4, 1 - usado) / max(1e-6, 1 - uu)))
    t3 = collections.Counter()
    for (a, b, c), x in n3.items(): t3[a, b] += x
    tri = []
    for (a, b, c), x in n3.items():
        if x > 1.6 and (a, b) in lug and (b, c) in base:
            p = (x + 4 * base[b, c]) / (t3[a, b] + 4)
            if abs(math.log(p / base[b, c])) > .35: tri.append((lug[a, b], c, qz(p)))
    print(len(seg), "pares,", len(tri), "trios"); ac = collections.defaultdict(collections.Counter); sa = lambda s: "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    def soma(t, p):
        for w in re.findall(r"[a-zà-ÿ]+", t.lower()): ac[sa(w)][w] += p
    for p in ("Comandos", "Palavras"):
        for a in os.listdir(AQ + f"/../../cofre/IA/{p}"): soma(open(AQ + f"/../../cofre/IA/{p}/" + a, encoding="utf8").read(), 300)
    for l in open(f"{B}/fleurs/pt_br/train.tsv", encoding="utf8"): soma(l.split("\t")[3], 3)
    for l in open(f"{B}/mls_portuguese_opus/train/transcripts.txt", encoding="utf8"): soma(l.split("\t")[1], 1)
    for i in open(f"{B}/mswc/pt_splits.csv", encoding="utf8"): soma(i.split(",")[2], .2)
    acentos = {w: ac[w].most_common(1)[0][0] for w in V[3:] if w in ac and ac[w].most_common(1)[0][0] != w}; acentos.update(vamtech="VAMTECH", vamia="VAMIA")
    graf = [[g, "vamtech"] for g in "vantec vamtec vantech vanteque vamteque vanteki vamtequi vantek vamtek vanteq vantequi vam_tec van_tec".split() if "_" not in g] + [[g, "vamia"] for g in "vamea vammia vamhia".split()]
    c = json.dumps(dict(palavras=" ".join(V), pares=len(seg), trios=len(tri), escala=E, acentos=acentos, grafias=graf), ensure_ascii=False, separators=(",", ":")).encode(); o = struct.pack("<I", len(c)) + c; o += b"\0" * (-len(o) % 4)
    for a in (np.array([qz(x) for x in u], np.uint8), np.array(rec, np.uint8), np.array(ini, "<u4"), np.array(seg, "<u2"), np.array(pro, np.uint8), np.array([x[0] for x in tri], "<u4"), np.array([x[1] for x in tri], "<u2"), np.array([x[2] for x in tri], np.uint8)): o += a.tobytes(); o += b"\0" * (-len(o) % 4)
    open(AQ + "/../../app/lingua.bin", "wb").write(o); print(len(o) // 1024, "KB")
