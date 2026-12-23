"""Prova com frases de gente de verdade: MASSIVE pt-PT (Amazon, CC BY 4.0). Só mede; nenhuma frase daqui entra no treino.
python prova_externa.py pasta/pt-PT.jsonl [dev|test|train] [pesos...]"""
import sys, json, collections, numpy as np
from treina import *
ACEITA = dict(weather_query=["clima"], datetime_query=["hora", "data"], qa_maths=["conta"], alarm_set=["avisar"], alarm_remove=["parar"], general_greet=["conversa"])
AMBIGUA = {"calendar_set", "calendar_query", "calendar_remove", "lists_query", "lists_createoradd", "lists_remove", "recommendation_locations", "transport_query", "transport_traffic", "alarm_query", "datetime_convert", "audio_volume_mute", "general_quirky"}
def roda(net, nomes, arq, parte, v=0):
    r = [x for x in map(json.loads, open(arq, encoding="utf8")) if x["partition"] == parte]; Q, _ = net.ler([cru(x["utt"]) for x in r]); c = [nomes[j] for j in Q.argmax(1)]
    em = [nomes.index(k) for k in EMERG]; pe = Q[:, em].sum(1); T = collections.defaultdict(lambda: [0, 0, collections.Counter()])
    for x, k in zip(r, c):
        i = x["intent"]; certo = ACEITA.get(i, ["nada"])
        if i in AMBIGUA: continue
        g = i if i in ACEITA else "fora do que ele sabe"; T[g][1] += 1; T[g][0] += k in certo; T[g][2][k] += k not in certo
    for g, (a, n, e) in T.items(): print(f"  {g:22s} {a/n:6.1%} de {n:5d}  erros: {e.most_common(4)}")
    f = [(p, x["utt"], x["intent"]) for p, x in zip(pe, r) if p > .5]; print(f"  alarme falso de emergência: {len(f)} em {len(r)} frases")
    for p, u, i in sorted(f)[::-1][:v]: print(f"    {p:.2f} {i}: {u}")
    if v:
        n = 0
        for x, k, q in zip(r, c, Q):
            if x["intent"] in ACEITA and k not in ACEITA[x["intent"]] and n < v * 2: n += 1; print(f"    [{x['intent']}] {k} {q.max():.2f}: {x['utt']}")
    return T
if __name__ == "__main__": n, k = abre_junta(sys.argv[3:] or [AQUI + "/pesos0.npz", AQUI + "/pesos1.npz"]); roda(n, k, sys.argv[1], sys.argv[2], 25 if sys.argv[2] == "dev" else 0)
