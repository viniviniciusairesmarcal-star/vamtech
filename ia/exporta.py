"""Encolhe os pesos para 1 byte cada e grava app/cerebro-dados.js; escreve o boletim no cofre."""
import sys, json, base64, datetime, numpy as np
from treina import *
redes = [abre(f"{AQUI}/pesos{s}.npz") for s in (0, 1)]; nomes = redes[0][1]; g = Gera(77, [f for _, f in provas()]); J = Junta([n for n, _ in redes]); rev = []
for k in nomes:                                          # frases de revisão: o celular usa para não esquecer enquanto aprende
    while sum(a == k for _, a in rev) < (20 if k == "nada" else 7):
        w = g.frase(k); f = " ".join(x for x, _ in w[:24])
        if f and len(w) > 1 and nomes[J.ler([cru(f)])[0].argmax()] == k and [f, k] not in rev: rev.append([f, k])
saida = []
for n, _ in redes:
    r = {}
    for k, v in n.p.items():
        e = float(np.abs(v).max()) / 127; q = np.round(v / e).clip(-127, 127).astype(np.int8); r[k] = dict(e=e, d=base64.b64encode(q.tobytes()).decode()); n.p[k] = (q * e).astype(np.float32)
    saida.append(r)
d = dict(H=H, D=D, C=C1, Z=Z, TMAX=TMAX, GMAX=GMAX, nomes=nomes, rot=ROT, conexoes=sum(n.tamanho for n, _ in redes), revisao=rev, redes=saida)
s = "/* gerado por ia/exporta.py; não edite à mão */\nwindow.CEREBRO_DADOS=" + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n"; open(AQUI + "/../app/cerebro-dados.js", "w", encoding="utf8").write(s); print(len(s) // 1024, "KB,", d["conexoes"], "conexões")
F = [f for _, f in provas()]; Q, U = J.ler([cru(f) for f in F])
json.dump([[f, nomes[q.argmax()], round(float(q.max()), 4), " ".join(w for w, t in zip(cru(f), u) if t)] for f, q, u in zip(F, Q, U)], open(sys.argv[1], "w")) if len(sys.argv) > 1 else None
for p in ("prova.tsv", "prova2.tsv", "prova3.tsv", "prova4.tsv"): print(p); nota(J, nomes, prova(f"{AQUI}/{p}"))

import glob                                              # o cofre inteiro (menos a parte pessoal) vai junto do app, para "Baixar cofre" e para criar a pasta
c = AQUI + "/../cofre/"
b = "# Boletim\n\nNotas da rede nas provas, com frases que ela nunca viu no treino.\n\n| Prova | Comando certo | Emergência percebida | Alarme falso |\n|---|---|---|---|\n"
for nome, p in (("Prova 1", "prova.tsv"), ("Prova 2", "prova2.tsv"), ("Prova 3, pedidos gerais", "prova3.tsv"), ("Prova 4, conversa e emergência", "prova4.tsv")):
    P = prova(f"{AQUI}/{p}"); Q, _ = J.ler([cru(f) for _, f in P]); E = [nomes.index(k) for k in ("samu", "policia", "bombeiros", "socorro", "apoio")]; em = Q[:, E].sum(1) > .5; v = [k in ("samu", "policia", "bombeiros", "socorro", "apoio") for k, _ in P]
    b += f"| {nome} ({len(P)} frases) | {sum(nomes[q.argmax()] == k for q, (k, _) in zip(Q, P)) / len(P):.0%} | {sum(a and x for a, x in zip(em, v))} de {sum(v)} | {sum(a and not x for a, x in zip(em, v))} de {len(P) - sum(v)} |\n".replace("%", " %")
x = AQUI + "/boletim_extra.md"; b += "\n" + (open(x, encoding="utf8").read() if os.path.exists(x) else "") + "\nVoltar ao [[Painel]].\n"; open(c + "IA/Boletim.md", "w", encoding="utf8").write(b)
A = sorted(p for p in glob.glob(c + "**/*.md", recursive=True) + glob.glob(c + ".obsidian/*.json") if "/Pessoal/" not in p)
json.dump({p[len(c):]: open(p, encoding="utf8").read() for p in A}, open(AQUI + "/../app/cofre.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")); print(len(A), "notas no cofre.json")
