"""Comandos de prova: as frases das duas provas da rede de comandos, montadas com cortes de voz das 40 pessoas que o treino nunca ouviu."""
import json, sys, random, numpy as np, os; from sons import *; from lingua import dita, treina
from dados import cru
S = Sons(77, ["mls", "sint"]); S.abre_banco(); S.r = random.Random(4); J = json.load(open(f"{B}/pronto/prova.json")); o = os.path.getsize(f"{B}/pronto/prova.i16") // 2; J = [j for j in J if j[0] not in ("comando", "chama")]; o = max(j[1] + j[2] for j in J); falta = 0; EM = "samu policia bombeiros socorro apoio".split()
with open(f"{B}/pronto/prova.i16", "r+b") as f:
    f.truncate(o * 2); f.seek(o * 2)
    for k, t in treina.provas():
        u = dita(cru(t))
        if not u: continue
        for pre in ("", S.r.choice(["vamtech ", "vamia "])):
            try: z = S.comando(pre + u, S.fora_b)
            except (IndexError, TypeError): z = None
            if z is None: falta += 1; continue
            x = S.suja(z[0], .5); f.write((x * 32767).astype(np.int16).tobytes()); J.append(["chama" if pre else "comando", o, len(x), z[1], k]); o += len(x)
json.dump(J, open(f"{B}/pronto/prova.json", "w")); print({n: sum(a[0] == n for a in J) for n in {a[0] for a in J}}, "sem todas as palavras:", falta)
