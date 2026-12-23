// Contas pesadas do leitor, compiladas para WebAssembly:
// clang --target=wasm32 -O3 -msimd128 -ffast-math -fno-builtin -nostdlib -Wl,--no-entry -Wl,--export-dynamic -Wl,--initial-memory=1048576 -Wl,--max-memory=268435456 -o ../../app/vamia/visao-nucleo.wasm nucleo.c
#include <wasm_simd128.h>
#define E __attribute__((visibility("default")))
extern unsigned char __heap_base; static unsigned long topo = 0;
E void *pega(unsigned long n) { if (!topo) topo = (unsigned long)&__heap_base; topo = (topo + 15) & ~15ul; unsigned long p = topo; topo += n; long f = (long)topo - (long)__builtin_wasm_memory_size(0) * 65536; if (f > 0 && __builtin_wasm_memory_grow(0, (f + 65535) / 65536) == (unsigned long)-1) return 0; return (void *)p; }
E unsigned long marca(void) { if (!topo) topo = (unsigned long)&__heap_base; return topo; }
E void volta(unsigned long m) { topo = m; }
// o[T,n] = x[T,m] * W[m,n] + b[n]; pula entradas em zero
E void linear(const float *x, const float *W, const float *b, float *o, int T, int m, int n) {
  for (int t = 0; t < T; t++, x += m, o += n) {
    for (int j = 0; j < n; j++) o[j] = b[j];
    int id[4], k = 0;
    for (int i = 0; i <= m; i++) {
      if (i < m && x[i] == 0) continue;
      if (i < m) id[k++] = i;
      if (k == 4 || (i == m && k)) {
        const float *w[4]; v128_t v[4]; for (int q = 0; q < 4; q++) { int z = q < k ? id[q] : id[0]; w[q] = W + (long)z * n; v[q] = wasm_f32x4_splat(q < k ? x[z] : 0); }
        int j = 0; for (; j + 4 <= n; j += 4) { v128_t a = wasm_v128_load(o + j); for (int q = 0; q < 4; q++) a = wasm_f32x4_add(a, wasm_f32x4_mul(v[q], wasm_v128_load(w[q] + j))); wasm_v128_store(o + j, a); }
        for (; j < n; j++) for (int q = 0; q < k; q++) o[j] += x[id[q]] * w[q][j];
        k = 0;
      }
    }
  }
}
E void relu(float *x, int n) { for (int i = 0; i < n; i++) x[i] = x[i] > 0 ? x[i] : 0; }
// convolução 3x3 com borda 1. x[larg, alt, ce] -> o[larg/sx, alt/2, cs]; W[3*3*ce, cs] na ordem (coluna, linha, canal)
E void conv(const float *x, const float *W, const float *b, float *o, int larg, int alt, int ce, int cs, int sx, float *tmp) {
  int L = (larg + sx - 1) / sx, A = (alt + 1) / 2;
  for (int i = 0; i < L; i++) for (int j = 0; j < A; j++, o += cs) {
    float *p = tmp; for (int u = -1; u < 2; u++) for (int v = -1; v < 2; v++, p += ce) { int c = i * sx + u, l = j * 2 + v; if (c < 0 || c >= larg || l < 0 || l >= alt) for (int q = 0; q < ce; q++) p[q] = 0; else { const float *a = x + ((long)c * alt + l) * ce; for (int q = 0; q < ce; q++) p[q] = a[q]; } }
    linear(tmp, W, b, o, 1, 9 * ce, cs);
  }
}
E void canais(const float *x, const float *W, const float *b, float *o, int T, int d, int k) {
  int h = k / 2;
  for (int t = 0; t < T; t++) { float *p = o + (long)t * d; for (int j = 0; j < d; j++) p[j] = b[j];
    for (int q = 0; q < k; q++) { int u = t + q - h; if (u < 0 || u >= T) continue; const float *a = x + (long)u * d, *w = W + (long)q * d; for (int j = 0; j < d; j += 4) wasm_v128_store(p + j, wasm_f32x4_add(wasm_v128_load(p + j), wasm_f32x4_mul(wasm_v128_load(a + j), wasm_v128_load(w + j)))); } }
}
E void norma(float *x, const float *g, const float *b, int T, int d) {
  for (int t = 0; t < T; t++, x += d) { float m = 0, v = 0; for (int j = 0; j < d; j++) m += x[j]; m /= d; for (int j = 0; j < d; j++) v += (x[j] - m) * (x[j] - m); v = 1.f / __builtin_sqrtf(v / d + 1e-5f); for (int j = 0; j < d; j++) x[j] = (x[j] - m) * v * g[j] + b[j]; }
}
