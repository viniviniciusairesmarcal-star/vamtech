"""A rede já treinada diz onde cada palavra começa e termina; daí sai um banco de palavras de gente de verdade.
python alinha.py pesos.pt -> pronto/banco.json: palavra -> [[arquivo, inicio, tamanho, pessoa], ...]"""
import os, sys, json, random, collections, numpy as np, torch
from multiprocessing import Pool; from ouvido import *; from sons import *
Q = HOP * SUB
def caminho(E, alvo, solto):                             # melhor encaixe das letras no tempo. solto: pode haver restos de outras palavras nas pontas
    l = [0]
    for c in alvo: l += [IX[c], 0]
    T, S = len(E), len(l); em = E[:, l].copy(); q = E[:, 1:].max(1)
    if solto: em[:, 0] = np.maximum(em[:, 0], q - .7); em[:, -1] = np.maximum(em[:, -1], q - .7)
    pula = np.array([s > 1 and l[s] != 0 and l[s] != l[s - 2] for s in range(S)]); D = np.full(S, -1e9); D[0] = em[0, 0]; D[1] = em[0, 1]; bk = np.zeros((T, S), np.int8)
    for t in range(1, T):
        a = D; b = np.concatenate([[-1e9], D[:-1]]); c = np.where(pula, np.concatenate([[-1e9, -1e9], D[:-2]]), -1e9); M = np.stack([a, b, c]); k = M.argmax(0); bk[t] = k; D = M[k, np.arange(S)] + em[t]
    s = S - 1 if D[-1] > D[-2] else S - 2; tot = D[s]; f = [None] * len(alvo)
    for t in range(T - 1, -1, -1):
        if s % 2: i = s // 2; f[i] = (t, f[i][1] if f[i] else t)
        s -= int(bk[t, s])
    if any(x is None for x in f): return None
    a, b = f[0][0], f[-1][1]; return f, float(np.mean([E[x[0]:x[1] + 1, IX[c]].max() for x, c in zip(f, alvo)]))
def mede(z):
    net, L = z; torch.set_num_threads(1); o = []; S = mede.S; net.eval()
    with torch.no_grad():
        for k in range(0, len(L), 32):
            b = L[k:k + 32]; ys = [mel(torch.from_numpy(x / (np.abs(x).max() + 1e-6) * .61)) for x in (S.x(i[1], S.fonte[i[0]]) for i in b)]; n = torch.tensor([len(y) for y in ys]); X = torch.zeros(len(b), int(n.max()), NMEL)
            for j, y in enumerate(ys): X[j, :len(y)] = y
            with torch.autocast("cpu", torch.bfloat16): Y, T, _ = net(X, n)
            Y = Y.float().log_softmax(-1).numpy()
            for (g, i), y, t in zip(b, Y, T.tolist()): r = caminho(y[:t], i[2], g == "som" and i[4].startswith("mswc")); o.append((g, i, r))
    return o
if __name__ == "__main__":
    S = Sons(3); S.fonte = {"som": S.som, "mls": np.memmap(f"{B}/pronto/mls.i16", np.int16, "r")}; mede.S = S; r = random.Random(0); net = Ouvido(); net.load_state_dict(torch.load(sys.argv[1])); M = json.load(open(f"{B}/pronto/mls.json")); G = {}; [G.setdefault(i[3], []).append(i) for i in M]
    L = [("som", i) for i in S.pal + S.palfora] + [("som", i) for i in S.frases] + [("mls", i) for v in G.values() for i in r.sample(v, min(len(v), 500))]; r.shuffle(L); cmd = set(open(f"{B}/pronto/comandos.txt").read().split()); ja = collections.Counter(); K = []
    for g, i in L:                                       # basta um punhado de vozes por palavra; as dos comandos ganham mais
        w = i[2]
        if " " not in w and i[3] not in S.fora: ja[w] += 1; K += [(g, i)] if ja[w] <= (120 if w in cmd or w.startswith("tec") or w in ("vamos", "vamo") else 8) else []
        else: K.append((g, i))
    L = K; L = L[:int(os.environ.get('SO', 10 ** 9))]; ns_total = len(L); torch.set_num_threads(1); banco = collections.defaultdict(list); fora = collections.defaultdict(list); ped = {"vam": [], "tec": [], "ia": []}; ns = []
    with Pool(int(os.environ.get("NUCLEOS", 4))) as P:
        for o in P.imap_unordered(mede, [(net, L[k:k + 640]) for k in range(0, len(L), 640)]):
            for g, i, c in o:
                if not c: continue
                f, nota = c; ns.append(nota)
                if nota < -1.2: continue
                k = 0; w0 = i[2].split(); som = lambda a, b: [g, i[0] + max(0, int(a * Q)), int(min(i[1], b * Q) - max(0, a * Q)), i[3]]
                for w in w0:                             # corta no meio do silêncio/letra vizinha
                    a, b = f[k][0], f[k + len(w) - 1][1]; pa = f[k - 2][1] if k > 1 else a - 5; pb = f[k + len(w) + 1][0] if k + len(w) + 1 < len(f) else b + 6; ini, fim = max(a - 3.5, (a + pa) / 2 if len(w0) > 1 else a - 3.5), min(b + 4, (b + pb) / 2 + .7 if len(w0) > 1 else b + 4)
                    (fora if i[3] in S.fora else banco)[w].append(som(ini, fim)) if fim - ini >= 3 else None
                    if i[3] not in S.fora and i[4] != "mls":
                        if w in ("vamos", "vamo"): ped["vam"].append(som(ini, (f[k + 2][1] + f[k + 3][0]) / 2 + .3))
                        if w.startswith("tec") and len(w) > 4: ped["tec"].append(som((a - 2), f[k + 2][1] + 1.7))
                        if w.endswith("ia") and len(w) > 2 and w[-3] in "mvrd": ped["ia"].append(som((f[k + len(w) - 3][1] + f[k + len(w) - 2][0]) / 2, fim))
                    k += len(w) + 1
    for d in (banco, fora):
        for w in d: r.shuffle(d[w]); d[w] = d[w][:150]
    json.dump(dict(banco=banco, fora=fora, pedacos=ped), open(f"{B}/pronto/banco.json", "w")); print(len(L), "gravações; nota média", round(float(np.mean(ns)), 2), "| aproveitadas", round(float(np.mean(np.array(ns) > -1.2)), 2), "|", len(banco), "palavras,", sum(map(len, banco.values())), "cortes |", {k: len(v) for k, v in ped.items()}, "| prova:", len(fora), "palavras")
