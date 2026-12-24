"""Treina do zero a rede que escolhe a frase que responde (e sabe quando calar). Lê as medidas de medidas.js.
Treino: perguntas reais do MKQA (parte de treino), perguntas naturais escritas para isso (naturais.txt) e perguntas feitas da própria base. Escolha: parte de validação. A parte de teste só é lida com --teste, uma vez.
Uso: python3 treina_rede.py pasta_das_medidas [--teste]"""
import sys, os, json, numpy as np, torch, time
P = sys.argv[1]; AQUI = os.path.dirname(os.path.abspath(__file__)); torch.set_num_threads(2); torch.manual_seed(3); C = 46
def le(n):
    x = np.fromfile(f'{P}/{n}.bin', 'f4').reshape(-1, C); q = json.load(open(f'{P}/{n}.json')); return x[:, 0].astype(int), x[:, 1], x[:, 2:], q
def lotes(d, passo, rng=None):                   # junta perguntas inteiras em lotes com o mesmo comprimento
    qi, y, v, Q = d; ini = np.flatnonzero(np.r_[True, qi[1:] != qi[:-1]]); fim = np.r_[ini[1:], len(qi)]; o = np.arange(len(ini))
    if rng is not None: o = rng.permutation(o)
    for i in range(0, len(o), passo):
        L = o[i:i + passo]; m = max(fim[k] - ini[k] for k in L); X = np.zeros((len(L), m, C - 2), 'f4'); Y = np.zeros((len(L), m), 'f4'); M = np.zeros((len(L), m), bool)
        for a, k in enumerate(L): n = fim[k] - ini[k]; X[a, :n] = v[ini[k]:fim[k]]; Y[a, :n] = y[ini[k]:fim[k]]; M[a, :n] = True
        yield torch.tensor(X), torch.tensor(Y), torch.tensor(M), [qi[ini[k]] for k in L]
tr, fe, va, na, nv, fv = (le(n) for n in ('treino', 'feitas', 'valida', 'naturais', 'naturais_v', 'feitas_v')); todos = np.concatenate([tr[2], fe[2]]); m, s = todos.mean(0), todos.std(0) + 1e-3; mt, st = torch.tensor(m), torch.tensor(s)
def rede(h): return torch.nn.Sequential(torch.nn.Linear(C - 2, h), torch.nn.Tanh(), torch.nn.Linear(h, h // 2), torch.nn.Tanh(), torch.nn.Linear(h // 2, 1))
class Turma(torch.nn.Module):                    # várias redes votando
    def __init__(s, L): super().__init__(); s.L = torch.nn.ModuleList(L)
    def forward(s, x): return sum(r(x) for r in s.L) / len(s.L)
def nota(R, d):                                  # por pergunta: pontos da melhor frase, se ela traz a resposta, distância para a segunda de outro texto, se havia resposta
    o = []
    with torch.no_grad():
        for X, Y, M, L in lotes(d, 64):
            p = R((X - mt) / st)[..., 0].masked_fill(~M, -1e9); t, i = p.max(1); o += zip(t.tolist(), Y.gather(1, i[:, None])[:, 0].tolist(), Y.max(1)[0].tolist(), L)
    return o
def treina(h, sem, voltas=14, taxa=2e-3):
    torch.manual_seed(sem); rng = np.random.default_rng(sem); R = rede(h); O = torch.optim.AdamW(R.parameters(), taxa, weight_decay=2e-2); melhor = (0, None); passos = voltas * (len(tr[3]) + len(fe[3]) + 7 * len(na[3])) // 24; k = 0
    for v in range(voltas):
        a, b = list(lotes(tr, 24, rng)), list(lotes(fe, 24, rng)); J = a + b + [l for _ in range(7) for l in lotes(na, 24, rng)]; rng.shuffle(J)
        for X, Y, M, _ in J:
            p = R((X - mt) / st)[..., 0].masked_fill(~M, -1e9); tem = Y.sum(1) > 0; perda = 0
            if tem.any(): perda = -(torch.logsumexp(p.masked_fill(Y == 0, -1e9), 1) - torch.logsumexp(p, 1))[tem].mean()
            topo = p.max(1)[0]; alvo = Y.gather(1, p.argmax(1)[:, None])[:, 0]; perda = perda + .35 * torch.nn.functional.binary_cross_entropy_with_logits(topo, alvo)      # e aprende a ter pouca certeza quando errou
            O.zero_grad(); perda.backward(); torch.nn.utils.clip_grad_norm_(R.parameters(), 1); k += 1
            for g in O.param_groups: g['lr'] = taxa * .5 * (1 + np.cos(np.pi * min(1, k / passos)))
            O.step()
        ac = 0
        for d, w in ((va, .35), (nv, .4), (fv, .25)): N = nota(R, d); ac += w * sum(x[1] for x in N if x[2]) / max(1, sum(1 for x in N if x[2]))
        if ac >= melhor[0]: melhor = (ac, {a: b.clone() for a, b in R.state_dict().items()})
    R.load_state_dict(melhor[1]); return R, melhor[0]
def curva(N, tot, com):                          # respondendo só acima do corte: quantas certas, quantas erradas
    N = sorted(N, reverse=True); o, c = [], 0
    for i, x in enumerate(N): c += x[1]; o.append((x[0], i + 1, c / (i + 1)))
    return o
if __name__ == '__main__':
    t0 = time.time(); L = [(h, sem) for h, sem in ((32, 1), (32, 2), (48, 3), (48, 4))]; res = []
    for h, sem in L: R, ac = treina(h, sem); res.append((ac, h, sem, R)); print(f'{h} neurônios, sorteio {sem}: nota {ac:.1%} nas que tinham resposta à mão  ({time.time() - t0:.0f}s)', flush=True)
    R = Turma([x[3] for x in sorted(res, key=lambda x: -x[0])[:4]]); N = nota(R, va)[::4] + nota(R, fv)[::4] + nota(R, nv) * 3
    x = torch.tensor([[n[0]] for n in N]); y = torch.tensor([[n[1]] for n in N]); a = torch.zeros(1, requires_grad=True); b = torch.zeros(1, requires_grad=True); O = torch.optim.LBFGS([a, b], max_iter=100)
    def f(): O.zero_grad(); l = torch.nn.functional.binary_cross_entropy_with_logits(x * a + b, y); l.backward(); return l
    O.step(f); a, b = a.item(), b.item()
    redes = [[[np.round(sd[f'{i}.weight'].T.numpy(), 3).tolist(), np.round(sd[f'{i}.bias'].numpy(), 3).tolist()] for i in (0, 2, 4)] for sd in (r.state_dict() for r in R.L)]
    open(AQUI + '/../../app/vamia/saber-rede.js', 'w').write('/* rede que escolhe a frase que responde, treinada do zero por ia/saber/treina_rede.py */\n(typeof window !== "undefined" ? window : globalThis).SABER_REDE = ' + json.dumps(dict(m=[round(float(v), 5) for v in m], s=[round(float(v), 5) for v in s], a=round(a, 4), b=round(b, 4), redes=redes), separators=(',', ':')) + ';\n')
    for n in ['valida', 'feitas_v', 'naturais_v'] + (['teste'] if '--teste' in sys.argv else []):
        if not os.path.exists(f'{P}/{n}.bin'): continue
        d = le(n); N = nota(R, d); tot = len(d[3]); poss = sum(1 for z in N if z[2]); print(f'{n}: {tot} perguntas, resposta ao alcance em {poss}, primeira escolha certa em {sum(z[1] for z in N):.0f}')
        for cor in (.3, .4, .5, .6, .7, .8): K = [z for z in N if 1 / (1 + np.exp(-(a * z[0] + b))) >= cor]; print(f'   certeza >= {cor}: responde {len(K)} ({len(K) / tot:.0%}), acerta {sum(z[1] for z in K) / max(1, len(K)):.0%} delas')
