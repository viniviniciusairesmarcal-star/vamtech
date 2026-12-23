"""Pesos -> app/vamia/visao-pesos.bin (1 byte por conexão). python exporta_visao.py pesos.pt [saida.bin]"""
import sys, os, json, struct, numpy as np, torch
from leitor import KS, LET
AQ = os.path.dirname(os.path.abspath(__file__)); e = torch.load(sys.argv[1]); L = []; B = b""
for i in range(3):                                       # junta a normalização do lote com a própria convolução
    w, b = e[f"co.{i}.weight"], e[f"co.{i}.bias"]; g = e[f"bn.{i}.weight"] / (e[f"bn.{i}.running_var"] + 1e-5).sqrt(); e[f"co.{i}.weight"] = w * g[:, None, None, None]; e[f"co.{i}.bias"] = (b - e[f"bn.{i}.running_mean"]) * g + e[f"bn.{i}.bias"]
for k, v in e.items():
    if k.startswith(("meio", "bn.")): continue
    v = v.float().numpy(); n = k.replace(".weight", ".w").replace(".bias", ".b")
    if v.ndim == 4: v = v.transpose(3, 2, 1, 0).reshape(-1, v.shape[0])               # (coluna, linha, canal) -> saída
    elif n.endswith("dw.w"): v = v[:, 0]                                              # [canal, tempo]
    elif v.ndim == 2: v = v.T                                                         # [entrada, saída]
    if v.ndim == 2: c = np.abs(v).max(1) / 127 + 1e-12; L.append([n, v.shape, [float(f"{x:.4g}") for x in c]]); B += np.round(v / c[:, None]).clip(-127, 127).astype(np.int8).tobytes()
    else: L.append([n, v.shape, 0]); B += v.astype("<f4").tobytes()
d = e["sai.weight"].shape[1]; c = json.dumps(dict(d=d, m=e["bl.0.a.weight"].shape[0] // d, ks=KS, letras=LET, c=[e[f"co.{i}.weight"].shape[0] for i in range(3)], pesos=L), separators=(",", ":"), ensure_ascii=False).encode()
o = sys.argv[2] if len(sys.argv) > 2 else AQ + "/../../app/vamia/visao-pesos.bin"; open(o, "wb").write(struct.pack("<I", len(c)) + c + B); print(o, os.path.getsize(o) // 1024, "KB")
