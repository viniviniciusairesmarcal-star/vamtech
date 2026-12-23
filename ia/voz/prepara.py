"""Junta as gravações num arquivo só (16 kHz, 16 bits) e um índice: inicio, tamanho, frase, pessoa, grupo.
Fontes: FLEURS pt_br e MSWC pt (as duas CC BY 4.0) para treinar; LapsBM só para a prova."""
import sys, os, csv, glob, json, re, unicodedata, numpy as np, soundfile as sf
from multiprocessing import Pool
B = os.environ.get("VOZ", "/home/user/voz"); UN = "zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split()
DZ = "- - vinte trinta quarenta cinquenta sessenta setenta oitenta noventa".split(); CT = "- cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos".split()
def fala(n):                                             # 1945 -> mil novecentos e quarenta e cinco
    if n < 20: return UN[n]
    if n < 100: return DZ[n // 10] + (" e " + UN[n % 10] if n % 10 else "")
    if n == 100: return "cem"
    if n < 1000: return CT[n // 100] + (" e " + fala(n % 100) if n % 100 else "")
    if n < 10**6: m, r = divmod(n, 1000); return ("" if m == 1 else fala(m) + " ") + "mil" + ((" e " if r < 100 or r % 100 == 0 else " ") + fala(r) if r else "")
    m, r = divmod(n, 10**6); return fala(m) + (" milhao" if m == 1 else " milhoes") + (" " + fala(r) if r else "")
def limpa(s):                                            # só letras sem acento; número vira palavra; None se não der para ter certeza
    s = "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    s = re.sub(r"(\d+)[ªº]", "?", s); s = re.sub(r"(?<=\d)[. ](?=\d{3}\b)", "", s); s = re.sub(r"(\d+),(\d+)", lambda m: fala(int(m[1])) + " virgula " + fala(int(m[2])), s); s = s.replace("%", " por cento ")
    s = re.sub(r"(\d+):(\d\d)", lambda m: fala(int(m[1])) + (" e " + fala(int(m[2])) if int(m[2]) else " horas"), s)
    s = re.sub(r"\d+", lambda m: " " + fala(int(m[0])) + " " if len(m[0]) < 9 else "?", s); s = re.sub(r"[-–—'’/]", " ", s); s = re.sub(r"[.,;:!\"“”«»()\[\]…]|\?$", " ", s)
    s = " ".join(s.split()); return s if s and re.fullmatch(r"[a-z ]+", s) else None
def le(a):
    p, t, q, g = a
    try: x, r = sf.read(p, dtype="float32", always_2d=True)
    except Exception: return None
    x = x.mean(1)
    if r != 16000:
        from scipy.signal import resample_poly; k = np.gcd(r, 16000); x = resample_poly(x, 16000 // k, r // k)
    m = np.abs(x).max() if len(x) else 0
    return ((x / m * 20000).astype(np.int16), t, q, g) if m > 1e-3 and len(x) > 3200 else None
def lista():
    L = []
    for g in ("train", "dev", "test"):
        for l in open(f"{B}/fleurs/pt_br/{g}.tsv", encoding="utf8"):
            c = l.rstrip("\n").split("\t"); t = limpa(c[2])
            if t: L.append((f"{B}/fleurs/pt_br/audio/{g}/{c[1]}", t, "f" + c[0], "fleurs_" + g))
    for r in csv.DictReader(open(f"{B}/mswc/pt_splits.csv", encoding="utf8")):
        t = limpa(r["WORD"])
        if t: L.append((f"{B}/mswc/pt/clips/{r['LINK']}", t, r["SPEAKER"][:12], "mswc_" + r["SET"].lower()))
    for p in sorted(glob.glob(f"{B}/laps/**/*.wav", recursive=True)):
        q = p[:-4] + ".txt"
        if os.path.exists(q):
            b = open(q, "rb").read()
            try: t = limpa(b.decode("utf8"))
            except UnicodeDecodeError: t = limpa(b.decode("latin1"))
            if t: L.append((p, t, os.path.basename(os.path.dirname(p)), "laps"))
    return L
if __name__ == "__main__":
    L = lista(); print(len(L), "gravações"); I = []; pos = 0
    with open(f"{B}/pronto/som.i16", "wb") as f, Pool(4) as P:
        for r in P.imap(le, L, chunksize=200):
            if r: f.write(r[0].tobytes()); I.append((pos, len(r[0]), r[1], r[2], r[3])); pos += len(r[0])
    json.dump(I, open(f"{B}/pronto/indice.json", "w"))
    H = {}
    for i in I: h = H.setdefault(i[4], [0, 0, set()]); h[0] += 1; h[1] += i[1] / 57.6e6; h[2].add(i[3])
    for k, (n, h, s) in H.items(): print(f"{k:14s} {n:7d} gravações {h:6.1f} h {len(s):5d} pessoas/frases")
