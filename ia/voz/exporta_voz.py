"""Pesos -> app/ouvido-dados.bin (1 byte por conexão). python exporta_voz.py pesos.pt [saida.bin]"""
import sys, os, json, struct, numpy as np, torch
from ouvido import KS
AQ = os.path.dirname(os.path.abspath(__file__)); e = torch.load(sys.argv[1]); L = []; B = b""
for k, v in e.items():
    if k.startswith("meio"): continue
    v = v.float().numpy(); n = k.replace(".weight", ".w").replace(".bias", ".b")
    if k == "ent.weight": v = v.transpose(2, 1, 0).reshape(-1, v.shape[0])            # [5 quadros * 64, d]
    elif n.endswith("dw.w"): v = v[:, 0]                                              # [canal, tempo]
    elif v.ndim == 2: v = v.T                                                         # [entrada, saída]
    if v.ndim == 2: c = np.abs(v).max(1) / 127 + 1e-12; L.append([n, v.shape, [float(f"{x:.4g}") for x in c]]); B += np.round(v / c[:, None]).clip(-127, 127).astype(np.int8).tobytes()
    else: L.append([n, v.shape, 0]); B += v.astype("<f4").tobytes()
d = e["sai.weight"].shape[1]; c = json.dumps(dict(d=d, m=e["bl.0.a.weight"].shape[0] // d, ks=KS, conexoes=sum(v.numel() for k, v in e.items() if not k.startswith("meio")), pesos=L), separators=(",", ":")).encode()
o = sys.argv[2] if len(sys.argv) > 2 else AQ + "/../../app/ouvido-dados.bin"; open(o, "wb").write(struct.pack("<I", len(c)) + c + B); print(o, os.path.getsize(o) // 1024, "KB")
