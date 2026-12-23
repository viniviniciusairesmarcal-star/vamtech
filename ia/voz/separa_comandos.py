"""Comandos de prova: as frases das duas provas da rede de comandos, montadas com cortes de voz das 40 pessoas que o treino nunca ouviu."""
import json, sys, random, numpy as np, os; from sons import *; from lingua import dita, treina
from dados import cru
import torch, alinha; from ouvido import Ouvido, HOP, SUB
Q = HOP * SUB; TROCA = {"pra": "para", "pro": "para o", "to": "estou", "ta": "esta", "poe": "coloca", "bota": "coloca", "cade": "onde esta", "vo": "avo"}
def corta_provas(S, pesos):                              # as gravações das provas (LapsBM e FLEURS, nunca treinadas) também viram cortes, só para este exame
    J = [j for j in json.load(open(f"{B}/pronto/prova.json")) if j[0] in ("laps", "fleurs")]; S.fonte["prova"] = np.memmap(f"{B}/pronto/prova.i16", np.int16, "r").copy(); alinha.mede.S = S; net = Ouvido(); net.load_state_dict(torch.load(pesos)); n = 0
    for g, i, c in alinha.mede((net, [("prova", (j[1], j[2], j[3], "prova" + str(j[4]), "x")) for j in J])):
        if not c or c[1] < -1.2: continue
        f, k = c[0], 0
        for w in i[2].split():
            a, b = f[k][0], f[k + len(w) - 1][1]; pa = f[k - 2][1] if k > 1 else a - 5; pb = f[k + len(w) + 1][0] if k + len(w) + 1 < len(f) else b + 6; ini, fim = max(a - 3.5, (a + pa) / 2), min(b + 4, (b + pb) / 2 + .7)
            if fim - ini >= 3: S.fora_b.setdefault(w, []).append(["prova", i[0] + max(0, int(ini * Q)), int(min(i[1], fim * Q) - max(0, ini * Q)), i[3]]); n += 1
            k += len(w) + 1
    print(n, "cortes das provas |", len(S.fora_b), "palavras de gente nova")
S = Sons(77, ["mls", "sint"]); S.abre_banco(); S.r = random.Random(4); corta_provas(S, sys.argv[1]); J = json.load(open(f"{B}/pronto/prova.json")); o = os.path.getsize(f"{B}/pronto/prova.i16") // 2; J = [j for j in J if j[0] not in ("comando", "chama")]; o = max(j[1] + j[2] for j in J); falta = 0; EM = "samu policia bombeiros socorro apoio".split()
with open(f"{B}/pronto/prova.i16", "r+b") as f:
    f.truncate(o * 2); f.seek(o * 2)
    for k, t in treina.provas():
        u = dita(cru(t))
        if not u: continue
        u = " ".join(w if w in S.fora_b or w in ("vamtech", "vamia") else TROCA.get(w, w) for w in u.split())
        for pre in ("", S.r.choice(["vamtech ", "vamia "])):
            try: z = S.comando(pre + u, S.fora_b)
            except (IndexError, TypeError): z = None
            if z is None: falta += 1; continue
            x = S.suja(z[0], .5); f.write((x * 32767).astype(np.int16).tobytes()); J.append(["chama" if pre else "comando", o, len(x), z[1], k]); o += len(x)
json.dump(J, open(f"{B}/pronto/prova.json", "w")); print({n: sum(a[0] == n for a in J) for n in {a[0] for a in J}}, "sem todas as palavras:", falta)
