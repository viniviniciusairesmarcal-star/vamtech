"""Voz de regras (espeak-ng: fórmulas, não rede neural) só para palavras raras: VAMTECH, VAMIA e comandos. Pouca coisa, para complementar as vozes reais."""
import subprocess, random, json, sys, io, wave, numpy as np; from multiprocessing import Pool; from lingua import dominio, B; import treina
def fala(a):
    t, v, p, s, k = a; w = t.replace("vamtech", random.Random(k).choice(["vamtéc", "vantéc", "vamtéqui", "van téc"])).replace("vamia", random.Random(k).choice(["vamía", "vâmia", "vamia"]))
    b = subprocess.run(["espeak-ng", "-v", v, "-p", str(p), "-s", str(s), "--stdout", w], capture_output=True).stdout; x = np.frombuffer(b[44:], np.int16).astype(np.float32); n = int(len(x) * 16000 / 22050); x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x); return (x / np.abs(x).max() * 20000).astype(np.int16), t, v
if __name__ == "__main__":
    r = random.Random(1); pv = [f for _, f in treina.provas()]; D = [t for _, t in dominio(6000, 11, pv)] + [w + c for w in ("vamtech", "vamia") for c in [""] * 400]; A = [(t, "pt-br" + r.choice(["", "+m1", "+m2", "+m3", "+m4", "+m6", "+m7", "+f1", "+f2", "+f3", "+f4", "+f5"]), r.randint(20, 80), r.randint(120, 210), k) for k, t in enumerate(D)]; I = []; o = 0
    with open(f"{B}/pronto/sint.i16", "wb") as f, Pool(2) as P:
        for x, t, v in P.imap(fala, A, 20): f.write(x.tobytes()); I.append((o, len(x), t, v, "sint")); o += len(x)
    json.dump(I, open(f"{B}/pronto/sint.json", "w")); print(len(I), "falas,", round(o / 57.6e6, 1), "h")
