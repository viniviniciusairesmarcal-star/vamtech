"""Separa as gravações de prova para o node: som em i16 + lista. Nenhuma foi usada no treino."""
import json, random, numpy as np; from sons import *
S = Sons(5); r = random.Random(42); L = []
def poe(n, x, t, q): L.append((n, x, t, q))
for i in S.I:
    if i[4] == "laps": poe("laps", S.x(i), i[2], i[3])
F = [i for i in S.I if i[4] == "fleurs_test"]; [poe("fleurs", S.x(i), i[2], i[3]) for i in r.sample(F, 200)]; [poe("ajuste", S.x(i), i[2], i[3]) for i in r.sample(S.dev, 150)]
[poe("palavra", S.x(i), i[2], i[3]) for i in r.sample(S.palfora, 400)]
o = 0; J = []
with open(f"{B}/pronto/prova.i16", "wb") as f:
    for n, x, t, q in L: f.write((x * 32767).astype(np.int16).tobytes()); J.append([n, o, len(x), t, q]); o += len(x)
json.dump(J, open(f"{B}/pronto/prova.json", "w")); print({n: sum(a[0] == n for a in J) for n in {a[0] for a in J}})
