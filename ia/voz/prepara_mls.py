"""Acrescenta o MLS português (161 h de audiolivros, CC BY 4.0) no mesmo formato."""
import json, os, sys; from multiprocessing import Pool; from prepara import *
def lista_mls():
    for g in ("train", "dev", "test"):
        for l in open(f"{B}/mls_portuguese_opus/{g}/transcripts.txt", encoding="utf8"):
            i, t = l.rstrip("\n").split("\t"); a, b, _ = i.split("_"); t = limpa(t)
            if t: yield f"{B}/mls_portuguese_opus/{g}/audio/{a}/{b}/{i}.opus", t, a, "mls_" + g
if __name__ == "__main__":
    J = {g: [] for g in ("mls", "mls_dev", "mls_test")}; pos = dict.fromkeys(J, 0); F = {g: open(f"{B}/pronto/{g}.i16", "wb") for g in J}
    with Pool(int(sys.argv[1])) as P:
        for r in P.imap(le, lista_mls(), chunksize=50):
            if r: g = r[3].replace("_train", ""); F[g].write(r[0].tobytes()); J[g].append((pos[g], len(r[0]), r[1], r[2], g)); pos[g] += len(r[0])
    for g in J: F[g].close(); json.dump(J[g], open(f"{B}/pronto/{g}.json", "w")); print(g, len(J[g]), round(pos[g] / 57.6e6, 1), "h")
