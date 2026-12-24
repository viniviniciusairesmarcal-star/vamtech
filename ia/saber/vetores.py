"""Treina do zero os vetores de palavras da VAMIA no texto da Wikipédia (skip-gram, em vetores.c): palavras usadas nos mesmos lugares ficam perto.
Uso: python3 vetores.py pasta_da_extracao programa_vetores [voltas]"""
import sys, re, os, unicodedata, time, subprocess, collections, numpy as np
ent, prog = sys.argv[1:3]; voltas = sys.argv[3] if len(sys.argv) > 3 else '3'; AQUI = os.path.dirname(os.path.abspath(__file__)); D, NV = 64, 42000
js = open(AQUI + '/../../app/vamia/saber-motor.js', encoding='utf8').read(); PARA = set(re.search(r"PARA = new Set\('([^']+)'", js).group(1).split())      # mesmas palavras vazias do app
TIRA = {i: None for i in range(0x300, 0x370)}; PAL = re.compile(r'[a-z]+'); cache = {}
def raiz(w):
    if w in PARA or len(w) < 2: return ''
    w = re.sub(r'oes$|aes$', 'ao', w); w = re.sub(r'([rzs])es$', r'\1', w); return re.sub(r'([aeiou])s$', r'\1', w)[:7]
t0 = time.time(); ids, C, buf = {}, [], []; tudo = []
for a in ('corpo', 'resumos'):
    for l in open(f'{ent}/{a}.tsv', encoding='utf8'):
        for w in PAL.findall(unicodedata.normalize('NFD', l.lower()).translate(TIRA)):
            r = cache.get(w)
            if r is None: r = raiz(w); r = cache[w] = ids.setdefault(r, len(ids)) if r else -2
            if r >= 0: buf.append(r)
        buf.append(-1)
        if len(buf) > 5000000: tudo.append(np.array(buf, 'i4')); buf = []
tudo.append(np.array(buf, 'i4')); x = np.concatenate(tudo); f = np.bincount(x[x >= 0], minlength=len(ids)); o = np.argsort(-f)[:NV]; W = np.array(list(ids))[o]; m = np.full(len(ids) + 1, -9, 'i4'); m[o] = np.arange(NV); m[-1] = -1; x = m[x]; x = x[x != -9]
x.tofile(ent + '/p.i32'); f[o].astype('i4').tofile(ent + '/f.i32'); print(len(x) // 10**6, 'milhões de palavras,', NV, 'raízes, a mais rara aparece', f[o][-1], f'vezes ({time.time() - t0:.0f}s)', flush=True)
subprocess.run([prog, ent + '/p.i32', ent + '/f.i32', ent + '/v.f32', str(D), voltas, '2'], check=True)
X = np.fromfile(ent + '/v.f32', 'f4').reshape(NV, D); X = X - X.mean(0); X /= np.linalg.norm(X, axis=1, keepdims=True); Q = np.clip(np.round(X * 127), -127, 127).astype('i1')
open(AQUI + '/../../app/vamia/saber/vetores.bin', 'wb').write((f'{D} ' + ' '.join(W)).encode() + b'\n' + Q.tobytes()); print(f'{time.time() - t0:.0f}s', os.path.getsize(AQUI + '/../../app/vamia/saber/vetores.bin') // 1024, 'KB')
P = {w: i for i, w in enumerate(W)}
for w in 'nasceu montanh rapido inventa cachorr medico alta oceano morreu cantor'.split():
    if w in P: print(w, [str(W[i]) for i in np.argsort(-X @ X[P[w]])[1:8]])
