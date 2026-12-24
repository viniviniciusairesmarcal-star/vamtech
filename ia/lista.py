"""Lista dos arquivos da VAMIA que o celular guarda na instalação. O Python (13 MB) fica de fora: só entra se for usado."""
import json, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app"); L = []
for d, _, F in os.walk(A + "/vamia"): L += [os.path.relpath(os.path.join(d, f), A) for f in F if "lib/python" not in d and "saber" not in os.path.basename(d) and f.rsplit(".", 1)[-1] not in ("md", "json") and "LICEN" not in f.upper()]
json.dump(sorted(L), open(A + "/vamia/lista.json", "w"), indent=0); print(len(L), "arquivos,", sum(os.path.getsize(os.path.join(A, f)) for f in L) // 1024, "KB")
