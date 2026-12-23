/* Leitor próprio de QR code e de código de barras (EAN, UPC, ITF de boleto, Code 128), para quando o navegador não tem um. Entrada: imagem cinza { w, h, g }. */
(() => {
  const R = typeof self !== 'undefined' ? self : globalThis;
  /* ---- preto e branco, comparando com a vizinhança ---- */
  function pb(I) {
    const { w, h, g } = I, b = Math.max(6, Math.round(Math.min(w, h) / 90)), cw = Math.ceil(w / b), ch = Math.ceil(h / b), med = new Float32Array(cw * ch), o = new Uint8Array(w * h);
    for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) { let s = 0, n = 0, a = 255, z = 0; for (let y = cy * b; y < Math.min(h, cy * b + b); y++) for (let x = cx * b; x < Math.min(w, cx * b + b); x++) { const v = g[y * w + x]; s += v; n++; if (v < a) a = v; if (v > z) z = v; } let m = s / n; if (z - a < 24) { m = a / 2; if (cx && cy) { const v = (med[(cy - 1) * cw + cx] + 2 * med[cy * cw + cx - 1] + med[(cy - 1) * cw + cx - 1]) / 4; if (a < v) m = v; } } med[cy * cw + cx] = m; }
    for (let cy = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++) { let s = 0, n = 0; for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) { const a = cx + u, c = cy + v; if (a >= 0 && c >= 0 && a < cw && c < ch) { s += med[c * cw + a]; n++; } } const t = s / n; for (let y = cy * b; y < Math.min(h, cy * b + b); y++) for (let x = cx * b; x < Math.min(w, cx * b + b); x++) o[y * w + x] = g[y * w + x] <= t ? 1 : 0; }
    return { w, h, m: o };
  }
  /* ---- os três quadrados dos cantos (1:1:3:1:1) ---- */
  function cantos(B) {
    const { w, h, m } = B, C = [], bom = (c, tol) => { const t = c[0] + c[1] + c[2] + c[3] + c[4]; if (t < 7) return false; const u = t / 7; return Math.abs(c[0] - u) < u * tol && Math.abs(c[1] - u) < u * tol && Math.abs(c[2] - 3 * u) < 3 * u * tol && Math.abs(c[3] - u) < u * tol && Math.abs(c[4] - u) < u * tol; };
    const cruz = (x, y, dx, dy, lim) => {    // mede as faixas a partir do meio
      const p = (i) => { const a = x + dx * i, b = y + dy * i; return a < 0 || b < 0 || a >= w || b >= h ? -1 : m[b * w + a]; }; const c = [0, 0, 0, 0, 0]; let i = 0; while (p(i) === 1 && c[2] < lim * 3) { c[2]++; i--; } while (p(i) === 0 && c[1] < lim) { c[1]++; i--; } while (p(i) === 1 && c[0] < lim) { c[0]++; i--; } const ini = i; void ini; let j = 1; while (p(j) === 1 && c[2] < lim * 3) { c[2]++; j++; } const fim = j; while (p(j) === 0 && c[3] < lim) { c[3]++; j++; } while (p(j) === 1 && c[4] < lim) { c[4]++; j++; }
      return bom(c, .75) ? { m: fim - c[2] / 2, t: c.reduce((a, b) => a + b) / 7 } : null;
    };
    const pas = Math.max(1, Math.floor(h / 700));
    for (let y = 0; y < h; y += pas) {
      const r = []; let x = 0; while (x < w) { const v = m[y * w + x], s = x; while (x < w && m[y * w + x] === v) x++; r.push([v, s, x - s]); }
      for (let i = 0; i + 4 < r.length; i++) {
        if (!r[i][0]) continue; const c = [0, 1, 2, 3, 4].map(k => r[i + k][2]); if (!bom(c, .55)) continue; const u = c.reduce((a, b) => a + b) / 7; let cx = r[i + 2][1] + r[i + 2][2] / 2, cy = y;
        const a = cruz(Math.floor(cx), cy, 0, 1, Math.ceil(u * 2.4)); if (!a) continue; cy = y + a.m; const b = cruz(Math.floor(cx), Math.min(h - 1, Math.floor(cy)), 1, 0, Math.ceil(u * 2.4)); if (!b) continue; cx = Math.floor(cx) + b.m; if (Math.max(a.t, b.t) > 2.2 * Math.min(a.t, b.t)) continue;
        const t = (a.t + b.t) / 2, q = C.find(q => Math.abs(q.x - cx) < 3 * t && Math.abs(q.y - cy) < 3 * t); if (q) { q.x = (q.x * q.n + cx) / (q.n + 1); q.y = (q.y * q.n + cy) / (q.n + 1); q.t = (q.t * q.n + t) / (q.n + 1); q.n++; } else C.push({ x: cx, y: cy, t, n: 1 });
      }
    }
    return C.sort((a, b) => b.n - a.n).slice(0, 14);
  }
  const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function trios(C) {
    const o = []; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) for (let k = j + 1; k < C.length; k++) {
      const t = [C[i], C[j], C[k]], ts = t.map(c => c.t), mx = Math.max(...ts), mn = Math.min(...ts); if (mx > 1.7 * mn) continue; const d = [[D(t[1], t[2]), 0], [D(t[0], t[2]), 1], [D(t[0], t[1]), 2]].sort((a, b) => b[0] - a[0]), canto = t[d[0][1]]; let [p, q] = t.filter(c => c !== canto); const a = D(canto, p), b = D(canto, q); if (a < 10 * mn || Math.max(a, b) > 1.7 * Math.min(a, b)) continue; const erro = Math.abs(d[0][0] / Math.hypot(a, b) - 1) + Math.abs(a - b) / (a + b) + (mx - mn) / mx; if (erro > .8) continue;
      if ((p.x - canto.x) * (q.y - canto.y) - (p.y - canto.y) * (q.x - canto.x) < 0) [p, q] = [q, p]; o.push({ a: canto, b: p, c: q, erro: erro - Math.min(9, canto.n + p.n + q.n) * .01 });       // a: canto, b: direita, c: embaixo
    } return o.sort((a, b) => a.erro - b.erro).slice(0, 12);
  }
  /* ---- perspectiva: 4 pontos do código -> 4 pontos da imagem ---- */
  function persp(P, Q) {
    const A = []; for (let i = 0; i < 4; i++) { const [x, y] = P[i], [u, v] = Q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
    for (let i = 0; i < 8; i++) { let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; if (Math.abs(A[i][i]) < 1e-9) return null; for (let j = 0; j < 8; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < 9; k++) A[j][k] -= f * A[i][k]; } }
    const h = A.map((l, i) => l[8] / l[i]); return (x, y) => { const z = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / z, (h[3] * x + h[4] * y + h[5]) / z]; };
  }
  function alinha(B, x, y, u, dx, dy, n) {   // quadradinho de alinhamento perto de onde deveria estar: devolve os melhores palpites
    const r = u * Math.min(9, 4 + n * .07), p = (a, b) => { a = a | 0; b = b | 0; return a < 0 || b < 0 || a >= B.w || b >= B.h ? 0 : B.m[b * B.w + a]; }, s = Math.max(1, u / 2.2), l = [];
    for (let v = -r; v <= r; v += s) for (let h = -r; h <= r; h += s) { const X = x + h, Y = y + v; if (!p(X, Y) || p(X + dx[0], Y + dx[1]) || p(X - dx[0], Y - dx[1]) || p(X + dy[0], Y + dy[1])) continue; let c = 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (p(X + i * dx[0] + j * dy[0], Y + i * dx[1] + j * dy[1]) === (Math.max(Math.abs(i), Math.abs(j)) === 1 ? 0 : 1)) c++; if (c > 20) l.push([c - 1.5 * Math.hypot(h, v) / r, X, Y]); }
    l.sort((a, b) => b[0] - a[0]); const o = []; for (const [, X, Y] of l) { if (o.length > 4) break; let sx = 0, sy = 0, c = 0; const e = Math.ceil(u * .8); for (let v = -e; v <= e; v++) for (let h = -e; h <= e; h++) if (p(X + h, Y + v)) { sx += h; sy += v; c++; } const q = [X + sx / c, Y + sy / c]; if (!o.some(z => Math.hypot(z[0] - q[0], z[1] - q[1]) < u)) o.push(q); } return o;
  }
  /* ---- contas do código: campo de 256 elementos e correção de erros ---- */
  const EX = new Uint8Array(512), LO = new Uint8Array(256); for (let i = 0, x = 1; i < 255; i++) { EX[i] = EX[i + 255] = x; LO[x] = i; x = x << 1 ^ (x & 128 ? 285 : 0); }
  const mul = (a, b) => a && b ? EX[LO[a] + LO[b]] : 0, val = (p, x) => { let r = 0; for (const c of p) r = mul(r, x) ^ c; return r; };
  function corrige(b, ne) {
    const S = []; let ok = true; for (let i = 0; i < ne; i++) { S.push(val(b, EX[i])); if (S[i]) ok = false; } if (ok) return b; let C = [1], P = [1], L = 0, m = 1, bb = 1;      // Berlekamp-Massey, menor grau primeiro
    for (let n = 0; n < ne; n++) { let d = S[n]; for (let i = 1; i <= L; i++) d ^= mul(C[i] || 0, S[n - i]); if (!d) { m++; continue; } const T = C.slice(), f = mul(d, EX[255 - LO[bb]]); for (let i = 0; i < P.length; i++) C[i + m] = (C[i + m] || 0) ^ mul(f, P[i]); for (let i = 0; i < C.length; i++) C[i] = C[i] || 0; if (2 * L <= n) { L = n + 1 - L; P = T; bb = d; m = 1; } else m++; }
    if (L > ne / 2) return null; const pos = [], N = b.length; for (let i = 0; i < N; i++) { const xi = EX[(255 - i) % 255]; let v = 0; for (let k = C.length - 1; k >= 0; k--) v = mul(v, xi) ^ C[k]; if (!v) pos.push(i); } if (pos.length !== L) return null;
    const om = []; for (let i = 0; i < ne; i++) { let v = 0; for (let j = 0; j <= i && j < C.length; j++) v ^= mul(C[j], S[i - j]); om.push(v); } const o = b.slice();
    for (const i of pos) { const xi = EX[(255 - i) % 255]; let nu = 0, de = 0; for (let k = om.length - 1; k >= 0; k--) nu = mul(nu, xi) ^ om[k]; for (let k = 1; k < C.length; k += 2) { let p = C[k]; for (let q = 0; q < k - 1; q++) p = mul(p, xi); de ^= p; } if (!de) return null; o[N - 1 - i] ^= mul(EX[i], mul(nu, EX[255 - LO[de]])); }
    for (let i = 0; i < ne; i++) if (val(o, EX[i])) return null; return o;
  }
  const NE = ['7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30', '10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28', '13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30', '17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30'].map(s => s.split(',').map(Number));
  const NB = ['1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25', '1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49', '1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68', '1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81'].map(s => s.split(',').map(Number));
  const posA = v => { if (v < 2) return []; const n = (v / 7 | 0) + 2, s = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, o = [6]; for (let i = 0, p = v * 4 + 10; i < n - 1; i++, p -= s) o.splice(1, 0, p); return o; };
  const FMT = (() => { const o = []; for (let d = 0; d < 32; d++) { let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; o.push((d << 10 | r) ^ 0x5412); } return o; })(), bits = x => { let n = 0; while (x) { n += x & 1; x >>= 1; } return n; };
  const MA = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  function decifra(M, n) {                   // quadriculado -> texto
    const v = (n - 17) / 4, g = (x, y) => M[y * n + x]; if (v < 1 || v > 40 || v % 1) return null; let f1 = 0, f2 = 0;
    for (let i = 0; i < 6; i++) f1 |= g(8, i) << i; f1 |= g(8, 7) << 6 | g(8, 8) << 7 | g(7, 8) << 8; for (let i = 9; i < 15; i++) f1 |= g(14 - i, 8) << i; for (let i = 0; i < 8; i++) f2 |= g(n - 1 - i, 8) << i; for (let i = 8; i < 15; i++) f2 |= g(8, n - 15 + i) << i;
    let fm = -1, md = 4; FMT.forEach((c, i) => { const d = Math.min(bits(c ^ f1), bits(c ^ f2)); if (d < md) { md = d; fm = i; } }); if (fm < 0) return null; const nivel = [1, 0, 3, 2][fm >> 3], mas = MA[fm & 7];
    const A = posA(v), u = A[A.length - 1], fun = (x, y) => (x < 9 && y < 9) || (x > n - 9 && y < 9) || (x < 9 && y > n - 9) || x === 6 || y === 6 || (v > 6 && ((x > n - 12 && y < 6) || (y > n - 12 && x < 6))) || A.some(a => Math.abs(x - a) < 3 && A.some(b => Math.abs(y - b) < 3 && !(a === 6 && b === 6) && !(a === 6 && b === u) && !(a === u && b === 6)));
    const cod = []; let b = 0, k = 0, sobe = true; for (let x = n - 1; x > 0; x -= 2) { if (x === 6) x = 5; for (let q = 0; q < n; q++) { const y = sobe ? n - 1 - q : q; for (let z = 0; z < 2; z++) { const X = x - z; if (fun(X, y)) continue; b = b << 1 | (g(X, y) ^ (mas(X, y) === 0 ? 1 : 0)); if (++k === 8) { cod.push(b); b = 0; k = 0; } } } sobe = !sobe; }
    const ne = NE[nivel][v - 1], nb = NB[nivel][v - 1], tot = cod.length, curto = nb - tot % nb, tam = tot / nb | 0, B = Array.from({ length: nb }, () => []); let p = 0; for (let i = 0; i < tam + 1 - ne; i++) for (let j = 0; j < nb; j++) if (i < tam - ne || j >= curto) B[j].push(cod[p++]); for (let i = 0; i < ne; i++) for (let j = 0; j < nb; j++) B[j].push(cod[p++]);
    const da = []; for (const q of B) { const c = corrige(q, ne); if (!c) return null; for (let i = 0; i < c.length - ne; i++) da.push(c[i]); } return mensagem(da, v);
  }
  function mensagem(d, v) {
    let p = 0; const L = d.length * 8, le = n => { let r = 0; for (let i = 0; i < n; i++, p++) r = r * 2 + (p < L ? d[p >> 3] >> 7 - (p & 7) & 1 : 0); return r; }, AL = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:', f = v < 10 ? 0 : v < 27 ? 1 : 2, by = [], T = [], fecha = () => { if (by.length) { const u = new Uint8Array(by); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { t = new TextDecoder('latin1').decode(u); } T.push(t); by.length = 0; } };
    while (p + 4 <= L) {
      const m = le(4); if (!m) break;
      if (m === 1) { fecha(); let n = le([10, 12, 14][f]), t = ''; for (; n > 2; n -= 3) t += String(le(10)).padStart(3, '0'); if (n === 2) t += String(le(7)).padStart(2, '0'); else if (n) t += le(4); T.push(t); }
      else if (m === 2) { fecha(); let n = le([9, 11, 13][f]), t = ''; for (; n > 1; n -= 2) { const q = le(11); t += AL[q / 45 | 0] + AL[q % 45]; } if (n) t += AL[le(6)]; T.push(t); }
      else if (m === 4) { const n = le(f ? 16 : 8); for (let i = 0; i < n && p < L; i++) by.push(le(8)); }
      else if (m === 7) { const a = le(8); if (a & 128) le(a & 64 ? 16 : 8); } else if (m === 8) { const n = le([8, 10, 12][f]); fecha(); T.push('?'.repeat(n)); p += 13 * n; } else if (m === 3) p += 16; else break;
    }
    fecha(); return T.join('');
  }
  function quartos(B, t, n) {                // palpites para o quarto canto: pelo alinhamento e por pequenos desvios
    const { a, b, c } = t, e = n - 7, dx = [(b.x - a.x) / e, (b.y - a.y) / e], dy = [(c.x - a.x) / e, (c.y - a.y) / e], q = [b.x + c.x - a.x, b.y + c.y - a.y], u = (Math.hypot(...dx) + Math.hypot(...dy)) / 2, o = [];
    if (n > 21) for (const m of alinha(B, q[0] - 3 * (dx[0] + dy[0]), q[1] - 3 * (dx[1] + dy[1]), u, dx, dy, n)) o.push([[n - 6.5, n - 6.5], m]);
    const k = n > 45 ? [0] : [0, -1, 1, -2, 2], l = []; for (const i of k) for (const j of k) l.push([Math.abs(i) + Math.abs(j), [q[0] + .8 * (i * dx[0] + j * dy[0]), q[1] + .8 * (i * dx[1] + j * dy[1])]]); l.sort((x, y) => x[0] - y[0]).forEach(x => o.push([[n - 3.5, n - 3.5], x[1]])); return o;
  }
  function amostra(B, t, n, [pq, q]) {
    const T = persp([[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5], pq], [[t.a.x, t.a.y], [t.b.x, t.b.y], [t.c.x, t.c.y], q]); if (!T) return null; const M = new Uint8Array(n * n), le = (x, y) => { const p = T(x, y), a = p[0] | 0, b = p[1] | 0; return a < 0 || b < 0 || a >= B.w || b >= B.h ? 0 : B.m[b * B.w + a]; };
    let ce = 0; for (let i = 8; i < n - 8; i++) { if (le(i + .5, 6.5) === (i & 1 ? 0 : 1)) ce++; if (le(6.5, i + .5) === (i & 1 ? 0 : 1)) ce++; } if (ce < 1.5 * (n - 16)) return null;      // as duas trilhas alternadas têm de bater
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) M[y * n + x] = le(x + .5, y + .5) + le(x + .3, y + .5) + le(x + .7, y + .5) + le(x + .5, y + .3) + le(x + .5, y + .7) > 2 ? 1 : 0; return M;
  }
  function qr(I) {
    const o = [], usado = [], B0 = pb(I);
    for (const inv of [0, 1]) {
      const B = inv ? { ...B0, m: B0.m.map(v => 1 - v) } : B0, C = cantos(B);
      for (const t of trios(C)) {
        if ([t.a, t.b, t.c].some(c => usado.some(q => D(q, c) < 3 * c.t))) continue; const an = Math.atan2(t.b.y - t.a.y, t.b.x - t.a.x), m = (t.a.t + t.b.t + t.c.t) / 3 * Math.cos(an - Math.round(an / (Math.PI / 2)) * Math.PI / 2), est = (D(t.a, t.b) + D(t.a, t.c)) / 2 / m + 7, n0 = Math.round((est - 17) / 4) * 4 + 17; let r = null;
        const du = Math.max(1, Math.ceil(n0 / 40)), ns = [n0]; for (let k = 1; k <= du + 1; k++) ns.push(n0 - 4 * k, n0 + 4 * k);
        for (const n of ns) { if (n < 21 || n > 177) continue; for (const z of quartos(B, t, n)) { const M = amostra(B, t, n, z); if (!M) continue; r = decifra(M, n); if (r === null) { const E = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) E[x * n + y] = M[y * n + x]; r = decifra(E, n); } if (r !== null) break; } if (r !== null) break; }
        if (r !== null) { usado.push(t.a, t.b, t.c); o.push({ tipo: 'qr', texto: r, x: Math.round((t.b.x + t.c.x) / 2), y: Math.round((t.b.y + t.c.y) / 2) }); }
      }
      if (o.length) break;
    }
    return o;
  }

  /* ---- código de barras: várias linhas de varredura, na horizontal e na vertical ---- */
  const E13 = '3211,2221,2122,1411,1132,1231,1114,1312,1213,3112'.split(',').map(s => s.split('').map(Number)), PAR = 'LLLLLL,LLGLGG,LLGGLG,LLGGGL,LGLLGG,LGGLLG,LGGGLL,LGLGLG,LGLGGL,LGGLGL'.split(','), ITF = '00110,10001,01001,11000,00101,10100,01100,00011,10010,01010'.split(',');
  const C128 = '212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/.{6}/g).map(s => s.split('').map(Number));
  const perto = (r, p, m) => { let s = 0, t = 0, e = 0; for (let i = 0; i < p.length; i++) { s += r[i]; t += p[i]; } if (!s) return 9; const u = s / t; for (let i = 0; i < p.length; i++) e = Math.max(e, Math.abs(r[i] / u - p[i])); return e < m ? e : 9; };
  function tenta(r) {                        // r: larguras alternadas, começando por barra
    const soma = d => { let s = 0; for (let i = d.length - 2, k = 3; i >= 0; i--, k = 4 - k) s += +d[i] * k; return (10 - s % 10) % 10 === +d[d.length - 1]; };
    for (let i = 0; i + 20 < r.length; i += 2) {
      const calmo = i === 0 ? 99 : r[i - 1], u3 = (r[i] + r[i + 1] + r[i + 2]) / 3;
      if (calmo > 5 * u3 && perto(r.slice(i, i + 3), [1, 1, 1], .55) < 9) {
        const dig = (k, vira) => { const q = r.slice(k, k + 4); let b = null, be = .75; if (q.length < 4) return null; E13.forEach((p, n) => { const a = perto(q, p, .75); if (a < be) { be = a; b = [n, 'L']; } const g = perto(q, p.slice().reverse(), .75); if (g < be) { be = g; b = [n, 'G']; } }); return b && (!vira || b[1] === 'L') ? b : null; };
        for (const n of [6, 4]) { let t = '', pa = '', ok = true; for (let k = 0; k < n && ok; k++) { const d = dig(i + 3 + 4 * k); if (!d) ok = false; else { t += d[0]; pa += d[1]; } } if (!ok) continue; const m = i + 3 + 4 * n; if (perto(r.slice(m, m + 5), [1, 1, 1, 1, 1], .6) > 8) continue; for (let k = 0; k < n && ok; k++) { const d = dig(m + 5 + 4 * k, true); if (!d) ok = false; else t += d[0]; } if (!ok || perto(r.slice(m + 5 + 4 * n, m + 8 + 4 * n), [1, 1, 1], .6) > 8) continue; if (n === 6) { const p = PAR.indexOf(pa); if (p < 0) continue; t = p + t; } else if (pa !== 'LLLL') continue; if (soma(t)) return { tipo: n === 6 ? 'ean13' : 'ean8', texto: t }; }
      }
      if (calmo > 5 * r[i] / 2 && perto(r.slice(i, i + 6), C128[104], .7) + perto(r.slice(i, i + 6), C128[103], .7) + perto(r.slice(i, i + 6), C128[105], .7) < 27) {
        const V = []; let k = i, fim = false; for (; k + 6 < r.length + 1; k += 6) { const q = r.slice(k, k + 6); if (V.length > 2 && perto(r.slice(k, k + 7), [2, 3, 3, 1, 1, 1, 2], .7) < 9) { fim = true; break; } let b = -1, be = .75; C128.forEach((p, n) => { const e = perto(q, p, .75); if (e < be) { be = e; b = n; } }); if (b < 0) break; V.push(b); }
        if (fim && V.length > 2 && V[0] > 102) { const ck = V.pop(); if (V.reduce((s, v, n) => s + v * (n || 1), 0) % 103 === ck) { let c = V[0], t = '', sh = 0; for (const v of V.slice(1)) { const m = sh || c; sh = 0; if (m === 105) { if (v < 100) { t += String(v).padStart(2, '0'); continue; } if (v === 100) c = 104; else if (v === 101) c = 103; continue; } if (v < 64 || (v < 96 && m === 104)) t += String.fromCharCode(v + 32); else if (v < 96) t += String.fromCharCode(v - 64); else if (v === 99) c = 105; else if (v === 98) sh = m === 104 ? 103 : 104; else if (v === 100 && m === 103) c = 104; else if (v === 101 && m === 104) c = 103; } if (t) return { tipo: 'code128', texto: t }; } }
      }
      if (calmo > 4 * u3 && r.length - i > 40 && perto(r.slice(i, i + 4), [1, 1, 1, 1], .6) < 9) {      // ITF: boleto
        let k = i + 4, t = ''; for (; k + 10 <= r.length; k += 10) { const a = [0, 2, 4, 6, 8].map(z => r[k + z]), b = [1, 3, 5, 7, 9].map(z => r[k + z]), l = v => { const mx = Math.max(...v), mn = Math.min(...v); if (mx < 1.6 * mn || mx > 4.5 * mn) return -1; return ITF.indexOf(v.map(z => z > (mx + mn) / 2 ? 1 : 0).join('')); }, x = l(a), y = l(b); if (x < 0 || y < 0) break; t += x + '' + y; } if (t.length === 44 || t.length === 14) { if (r[k] > 1.5 * r[k + 1] && (t.length === 44 || soma(t))) return { tipo: 'itf', texto: t }; }
      }
    }
    return null;
  }
  function barras(I) {
    const vt = new Map(), { w, h, g } = I;
    for (const eixo of [0, 1]) {
      const L = eixo ? h : w, A = eixo ? w : h; for (let n = 1; n < 40; n++) {
        const y = Math.floor(A * n / 40), l = new Float32Array(L); for (let x = 0; x < L; x++) { let s = 0, c = 0; for (let k = -1; k < 2; k++) { const q = y + k; if (q < 0 || q >= A) continue; s += eixo ? g[x * w + q] : g[q * w + x]; c++; } l[x] = s / c; }
        const jan = Math.max(12, L / 24 | 0); let r = [], v = 0, ini = 0; const mn = new Float32Array(Math.ceil(L / jan)), mx = new Float32Array(mn.length); for (let k = 0; k < mn.length; k++) { let a = 255, b = 0; for (let x = k * jan; x < Math.min(L, k * jan + jan); x++) { a = Math.min(a, l[x]); b = Math.max(b, l[x]); } mn[k] = a; mx[k] = b; }
        let ant = 0, tr = null; for (let x = 0; x < L; x++) { const k = x / jan | 0; let a = 255, b = 0; for (let q = Math.max(0, k - 1); q < Math.min(mn.length, k + 2); q++) { a = Math.min(a, mn[q]); b = Math.max(b, mx[q]); } const lim = b - a < 30 ? a - 1 : (a + b) / 2, p = l[x] < lim ? 1 : 0; if (x && p !== v) { const d0 = Math.abs(ant - lim), d1 = Math.abs(l[x] - lim), z = x - 1 + d0 / (d0 + d1 || 1) + .5; if (tr !== null) r.push(z - tr); else if (p) { ini = z; } if (tr === null && !p) { tr = null; } if (tr !== null || p) tr = z; v = p; } ant = l[x]; }
        void ini; for (const q of [r, r.length % 2 ? r.slice().reverse() : r.slice(0, -1).reverse()]) { const a = q.length > 20 && tenta(q); if (a) { const k = a.tipo + a.texto; vt.set(k, { ...a, n: (vt.get(k) || { n: 0 }).n + 1 }); } }
      }
    }
    return [...vt.values()].filter(a => a.n > 1 || a.tipo === 'code128').sort((a, b) => b.n - a.n).slice(0, 3).map(({ tipo, texto }) => ({ tipo, texto }));
  }
  R.LEQR = { qr, barras, pb, decifra, corrige, C128 };
})();
